(() => {
"use strict";
const KEY="fillix_v1",$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const arr=k=>{const v=jget(k,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x==="object"):[]};
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const main=$("#v");
if(!main)return;
const route=()=>location.hash.slice(1).split("/")[0]||"dashboard";
const CATS=["Aadhaar card","SSC marksheet","Intermediate marksheet","Income certificate","Caste certificate","Bank passbook","Photograph","Signature"];
const STATUSES=["Draft","Ready for review","Submitted","Under verification","Approved","Rejected"];
const STATES=["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh","Puducherry","Chandigarh"];

/* ── Preferences: theme, accent, text size, density, focus mode, animations ── */
const P=Object.assign({theme:"dark",fs:100,dense:false,accent:"#e5262d",focus:false,motion:true},jget("fillix_prefs",{}));
if(P.theme!=="light")P.theme="dark";
P.fs=Math.min(130,Math.max(90,+P.fs||100));
if(!/^#[0-9a-f]{6}$/i.test(P.accent))P.accent="#e5262d";
const LOG=arr("fillix_log"),HIST=arr("fillix_hist"),BM=arr("fillix_bm"),ERR=arr("fillix_err");
const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches||!P.motion;
function applyPrefs(){
  const r=document.documentElement;
  r.dataset.theme=P.theme;
  r.style.setProperty("--red",P.accent);
  r.style.setProperty("--red-dark",`color-mix(in srgb,${P.accent} 80%,#000)`);
  r.style.setProperty("--red2",`color-mix(in srgb,${P.accent} 65%,#fff)`);
  document.body.style.zoom=P.fs/100;
  r.classList.toggle("dense",P.dense);r.classList.toggle("focus",P.focus);r.classList.toggle("nomotion",!P.motion);
  const m=$('meta[name="theme-color"]');if(m)m.content=P.theme==="light"?"#faf7f7":"#0a0909";
}
const persist=()=>{applyPrefs();jset("fillix_prefs",P)};
applyPrefs();

/* ── Toasts, modal, confirm ── */
const tw=document.createElement("div");tw.className="toasts";tw.setAttribute("aria-live","polite");
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;tw.append(t);setTimeout(()=>t.remove(),3200)}
function modal(title,body){
  const d=document.createElement("dialog");d.className="dlg";
  d.innerHTML=`<div class="dw"><div class="row between"><h2 class="ct">${title}</h2><button class="btn g s" data-x>Close</button></div><div class="dbody">${body}</div></div>`;
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()});
  d.addEventListener("close",()=>d.remove());
  document.body.append(d);d.showModal();return d;
}
const ask=msg=>new Promise(res=>{
  const d=modal("Please confirm",`<p>${esc(msg)}</p><button class="btn" data-y>Continue</button>`);let ok=false;
  d.addEventListener("click",e=>{if(e.target.closest("[data-y]")){ok=true;d.close()}});
  d.addEventListener("close",()=>res(ok));
});

/* ── Activity feed: watches saves made by app.js ── */
const rawSet=Storage.prototype.setItem,rawRm=Storage.prototype.removeItem;
const data=()=>{const s=jget(KEY,{});return{p:s&&typeof s.p==="object"&&!Array.isArray(s.p)&&s.p||{},d:Array.isArray(s?.d)?s.d:[],a:Array.isArray(s?.a)?s.a:[]}};
const snap=()=>{const s=data();return{d:s.d.length,p:Object.keys(s.p).length,a:Object.fromEntries(s.a.map(a=>[a.id,a.st]))}};
let prev=snap(),lastProfile=0;
function note(m){LOG.unshift({t:Date.now(),m});LOG.length=Math.min(LOG.length,30);jset("fillix_log",LOG)}
function logDiff(){
  const n=snap(),ni=Object.keys(n.a),oi=Object.keys(prev.a);
  if(n.d>prev.d)note("Document added");else if(n.d<prev.d)note("Document removed");
  if(ni.length>oi.length)note("Application started");else if(ni.length<oi.length)note("Application deleted");
  ni.forEach(i=>{if(i in prev.a&&prev.a[i]!==n.a[i])note("Application marked "+n.a[i])});
  if(n.p!==prev.p&&Date.now()-lastProfile>60000){note("Profile updated");lastProfile=Date.now()}
  prev=n;
}
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(k===KEY)setTimeout(logDiff,0)};
Storage.prototype.removeItem=function(k){rawRm.call(this,k);if(k===KEY){prev=snap();note("All data cleared")}};

/* ── Export / import / print ── */
function dl(name,txt,type){const u=URL.createObjectURL(new Blob([txt],{type}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
const csvc=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
const exportJson=()=>{dl("fillix-data.json",JSON.stringify(data(),null,2),"application/json");toast("JSON exported")};
function exportCsv(){
  const s=data(),rows=[["Profile field","Value"],...Object.entries(s.p),[],["Document","Type","Date","KB"],...s.d.map(d=>[d.name,d.cat,d.date,d.kb]),[],["Application ID","Scholarship ID","Status"],...s.a.map(a=>[a.id,a.sid,a.st])];
  dl("fillix-data.csv",rows.map(r=>r.map(csvc).join(",")).join("\r\n"),"text/csv");toast("CSV exported");
}
async function importJson(f){
  if(!f)return;
  if(f.size>1e6){toast("File is too large");return}
  let j;try{j=JSON.parse(await f.text())}catch{toast("That is not valid JSON");return}
  if(!j||typeof j.p!=="object"||!j.p||Array.isArray(j.p)||!Array.isArray(j.d)||!Array.isArray(j.a)){toast("That is not a FILLIX export");return}
  if(await ask("This replaces all data saved in this browser. Continue?")){
    jset(KEY,{p:Object.fromEntries(Object.entries(j.p).map(([k,v])=>[k,String(v)])),d:j.d.filter(x=>x&&typeof x==="object"),a:j.a.filter(x=>x&&typeof x==="object")});
    location.reload();
  }
}

/* ── Clipboard ── */
function cp(t){
  const f=()=>{const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch{}a.remove();toast(ok?"Copied":"Copy failed")};
  navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast("Copied"),f):f();
}

/* ── Speech ── */
function speak(){
  const s=window.speechSynthesis;
  if(!s){toast("Read-aloud is not supported in this browser");return}
  if(s.speaking){s.cancel();return}
  const u=new SpeechSynthesisUtterance(main.innerText.slice(0,3000));u.lang="en-IN";s.speak(u);toast("Reading aloud. Run it again to stop.");
}

/* ── Tour / help ── */
function tour(){
  const T=[["Welcome to FILLIX","Fill your profile once, then reuse it for every scholarship application."],["Quick actions","Press Ctrl+K (Cmd+K on Mac) or tap the ⚡ button to jump to any page or run a command."],["Shortcuts","Press g, then d (Dashboard), p (Profile), f (Documents), c (Converter), s (Scholarships), e (Exams) or a (Applications). Press ? to see this again."],["Your data","Everything stays in this browser. Use Settings, then Export, to keep a backup."]];
  let i=0;jset("fillix_tour",1);
  const d=modal("",""),b=$(".dbody",d),h=$("h2",d);
  const draw=()=>{h.textContent=T[i][0];b.innerHTML=`<p>${esc(T[i][1])}</p><div class="row"><button class="btn g s" data-b${i?"":" disabled"}>Back</button><button class="btn s" data-n>${i<T.length-1?"Next":"Done"}</button><span class="small mute">${i+1} of ${T.length}</span></div>`};
  d.addEventListener("click",e=>{
    if(e.target.closest("[data-b]")){i--;draw()}
    else if(e.target.closest("[data-n]")){if(i<T.length-1){i++;draw()}else d.close()}
  });
  draw();
}

/* ── Notifications, settings ── */
function notes(){modal("Activity",LOG.length?LOG.map(l=>`<div class="li"><span>${esc(l.m)}</span><span class="small mute">${esc(new Date(l.t).toLocaleString("en-IN"))}</span></div>`).join(""):'<p class="mute">Nothing yet.</p>')}
function settings(){
  const nav=performance.getEntriesByType("navigation")[0];
  const d=modal("Settings &amp; data",`<div class="f">
<div><label for="s-th">Theme</label><select id="s-th"><option value="dark">Dark</option><option value="light">Light</option></select></div>
<div><label for="s-ac">Accent colour</label><input id="s-ac" type="color" value="${esc(P.accent)}"></div>
<div><label for="s-fs">Text size</label><input id="s-fs" type="range" min="90" max="130" step="5" value="${P.fs}"></div></div>
<p><label><input id="s-dn" type="checkbox"${P.dense?" checked":""}> Compact layout</label><label><input id="s-fc" type="checkbox"${P.focus?" checked":""}> Focus mode (hides the sidebar; Ctrl+K to leave)</label><label><input id="s-mo" type="checkbox"${P.motion?" checked":""}> Animations</label></p>
<div class="row"><button class="btn g s" data-fx="json">Export JSON</button><button class="btn g s" data-fx="csv">Export CSV</button><button class="btn g s" data-fx="print">Print / save as PDF</button></div>
<p><label for="s-im">Import a FILLIX JSON export</label><input id="s-im" type="file" accept=".json,application/json"></p>
<p class="small mute">Diagnostics: page load ${Math.round(nav?.loadEventEnd||0)} ms · ${ERR.length} error${ERR.length===1?"":"s"} logged ${ERR.length?'<button class="btn g s" data-fx="clearerr">Clear</button>':""}</p>`);
  $("#s-th",d).value=P.theme;
  d.addEventListener("input",e=>{
    const t=e.target;
    if(t.id==="s-th")P.theme=t.value==="light"?"light":"dark";
    else if(t.id==="s-ac"&&/^#[0-9a-f]{6}$/i.test(t.value))P.accent=t.value;
    else if(t.id==="s-fs")P.fs=+t.value;
    else if(t.id==="s-dn")P.dense=t.checked;
    else if(t.id==="s-fc")P.focus=t.checked;
    else if(t.id==="s-mo")P.motion=t.checked;
    else return;
    persist();
  });
  d.addEventListener("change",e=>{if(e.target.id==="s-im")importJson(e.target.files[0])});
}

/* ── Command palette (Ctrl/Cmd+K, FAB, voice input) ── */
function palette(){
  const all=[...$$("#nav a").map(a=>({l:"Go to "+a.textContent,r:()=>{location.hash=a.getAttribute("href")}})),
    {l:"Toggle light / dark theme",r:()=>{P.theme=P.theme==="dark"?"light":"dark";persist()}},
    {l:"Toggle focus mode",r:()=>{P.focus=!P.focus;persist()}},
    {l:"Settings and data",r:settings},{l:"Activity and notifications",r:notes},{l:"Tour and keyboard shortcuts",r:tour},
    {l:"Read this page aloud",r:speak},{l:"Print or save page as PDF",r:()=>print()},{l:"Export data as JSON",r:exportJson},{l:"Export data as CSV",r:exportCsv},
    ...HIST.slice(0,5).filter(h=>String(h.h).startsWith("#")).map(h=>({l:"Recent: "+h.t,r:()=>{location.hash=h.h}})),
    ...BM.map(b=>({l:"Saved: "+b.n,r:()=>{location.hash=b.kd==="s"?"#scholarships":"#exams"}}))];
  const d=modal("Quick actions",`<input id="fxq" type="search" placeholder="Type a command or page" autocomplete="off" aria-label="Search commands" aria-controls="fxl"><p><button class="btn g s" id="fxv" hidden>Speak</button></p><ul id="fxl" role="listbox" class="fxl"></ul>`);
  const q=$("#fxq",d),ul=$("#fxl",d);let sel=0,list=all;
  const draw=()=>{const v=q.value.trim().toLowerCase();list=all.filter(i=>i.l.toLowerCase().includes(v));sel=Math.min(sel,Math.max(0,list.length-1));ul.innerHTML=list.map((i,n)=>`<li role="option" data-i="${n}" aria-selected="${n===sel}">${esc(i.l)}</li>`).join("")||'<li class="mute">No match</li>'};
  const run=n=>{const i=list[n];if(i){d.close();setTimeout(i.r,0)}};
  q.addEventListener("input",()=>{sel=0;draw()});
  q.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"){sel=Math.min(sel+1,list.length-1);draw();e.preventDefault()}
    else if(e.key==="ArrowUp"){sel=Math.max(sel-1,0);draw();e.preventDefault()}
    else if(e.key==="Enter")run(sel);
  });
  ul.addEventListener("click",e=>{const li=e.target.closest("[data-i]");if(li)run(+li.dataset.i)});
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,vb=$("#fxv",d);
  if(SR){vb.hidden=false;vb.onclick=()=>{const r=new SR();r.lang="en-IN";r.onresult=e=>{q.value=e.results[0][0].transcript;sel=0;draw()};r.onerror=()=>toast("Voice input is unavailable");r.start()}}
  draw();q.focus();
}

/* ── Per-page enhancements (run after every render) ── */
let lastHash;
function track(){
  const k=location.hash||"#dashboard",h=$("h1",main);
  if(!h||k===lastHash)return;
  lastHash=k;if(k==="#dashboard")return;
  const i=HIST.findIndex(x=>x.h===k);if(i>-1)HIST.splice(i,1);
  HIST.unshift({h:k,t:h.textContent.trim()});HIST.length=Math.min(HIST.length,8);jset("fillix_hist",HIST);
}
function crumbs(){
  const [n,id]=location.hash.slice(1).split("/"),h=$("h1",main);
  if(!n||n==="dashboard"||!h||$(".crumb",main))return;
  const a=$$("#nav a").find(x=>x.getAttribute("href")==="#"+n);if(!a)return;
  const c=document.createElement("div");c.className="crumb small mute";c.setAttribute("role","navigation");c.setAttribute("aria-label","Breadcrumb");
  c.innerHTML=`<a class="link" href="#dashboard">Home</a> › `+(id?`<a class="link" href="#${esc(n)}">${esc(a.textContent)}</a> › <span aria-current="page">${esc(h.textContent)}</span>`:`<span aria-current="page">${esc(a.textContent)}</span>`);
  main.prepend(c);
}
function dash(){
  const anchor=$(".note",main);
  if(route()!=="dashboard"||$(".dx",main)||!anchor||!$(".stat",main))return;
  const s=data(),cnt=x=>s.a.filter(a=>a.st===x).length,mx=Math.max(1,...STATUSES.map(cnt));
  const miss=21-Object.values(s.p).filter(Boolean).length,pend=CATS.filter(c=>!s.d.some(d=>d.cat===c));
  const tip=miss>0?["#profile",`Fill ${miss} more profile field${miss>1?"s":""}.`]:pend.length?["#documents",`Upload your ${pend[0]}.`]:s.a.length?["#applications","Review your applications and update their status."]:["#scholarships","Start your first scholarship application."];
  const rows=(l,f)=>l.length?l.map(f).join(""):'<p class="small mute">Nothing yet.</p>';
  const el=document.createElement("div");el.className="dx";
  el.innerHTML=`<div class="card"><h2>Suggested next step</h2><a class="link" href="${tip[0]}">${esc(tip[1])}</a></div>
<div class="card"><h2>Applications by status</h2>${STATUSES.map(x=>`<div class="li"><span class="small" style="min-width:140px">${x}</span><div class="bar" aria-hidden="true" style="flex:1"><i style="width:${cnt(x)/mx*100}%"></i></div><b>${cnt(x)}</b></div>`).join("")}</div>
<div class="grid"><div class="card"><h2>Recently visited</h2>${rows(HIST.filter(h=>String(h.h).startsWith("#")).slice(0,5),h=>`<div class="li"><a class="link" href="${esc(h.h)}">${esc(h.t)}</a></div>`)}</div>
<div class="card"><h2>Saved items</h2>${rows(BM,b=>`<div class="li"><a class="link" href="${b.kd==="s"?"#scholarships":"#exams"}">${esc(b.n)}</a></div>`)}</div>
<div class="card"><h2>Recent activity</h2>${rows(LOG.slice(0,5),l=>`<div class="li"><span class="small">${esc(l.m)}</span></div>`)}</div></div>`;
  anchor.before(el);
}
let counted=new WeakSet();
function count(){
  $$(".stat b",main).forEach(b=>{
    if(counted.has(b))return;counted.add(b);
    const m=b.textContent.match(/\d+/);if(!m||reduced())return;
    const end=+m[0],pre=b.textContent.slice(0,m.index),post=b.textContent.slice(m.index+m[0].length),t0=performance.now();
    const step=t=>{const k=Math.min(1,(t-t0)/600);b.textContent=pre+Math.round(end*k)+post;if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  });
}
const paint=b=>{const on=BM.some(x=>x.n===b.dataset.n&&x.kd===b.dataset.kind);b.textContent=on?"★ Saved":"☆ Save";b.setAttribute("aria-pressed",on)};
function marks(){
  $$("#sl .card,#xs .card",main).forEach(c=>{
    if($(".bm",c))return;const t=$("h2.ct",c);if(!t)return;
    const b=document.createElement("button");b.className="btn g s bm";b.dataset.n=t.textContent;b.dataset.kind=c.closest("#sl")?"s":"e";
    paint(b);t.parentElement.append(b);
  });
}
function copyables(){
  if(route()!=="applications"||!location.hash.includes("/"))return;
  const h=$$("h2",main).find(x=>x.textContent.startsWith("Details from"));if(!h)return;
  const card=h.closest(".card");
  $$(".f > div",card).forEach(d=>{
    if(d.classList.contains("copyable"))return;
    const l=$("label",d);if(!l)return;
    const v=d.textContent.replace(l.textContent,"").trim();if(!v||v==="Missing")return;
    d.classList.add("copyable");d.dataset.v=v;d.tabIndex=0;d.setAttribute("role","button");d.title="Click to copy";
  });
  if(!$("[data-fx=copyall]",card)&&$(".copyable",card)){
    const b=document.createElement("button");b.className="btn s";b.dataset.fx="copyall";b.textContent="Copy all details";$("p:last-child",card).append(" ",b);
  }
}
function states(){const i=$("#f-state");if(i&&!i.hasAttribute("list"))i.setAttribute("list","fx-states")}
let raf=0;
const onMut=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;track();crumbs();dash();count();marks();copyables();states()})};

/* ── Floating UI: progress bar, back-to-top, quick-action button, offline banner ── */
const ui=document.createElement("div");
ui.innerHTML=`<div class="fx-prog" aria-hidden="true"><i></i></div><div class="offline" role="status" hidden>You are offline. Your data is saved on this device. Word, PowerPoint and Excel conversion needs a connection.</div><div class="fab"><button class="btn g" data-fx="top" aria-label="Back to top" hidden>↑</button><button class="btn" data-fx="palette" aria-label="Quick actions (Ctrl+K)" title="Quick actions (Ctrl+K)">⚡</button></div>
<datalist id="fx-states">${STATES.map(s=>`<option value="${s}">`).join("")}</datalist>`;
document.body.append(...ui.children,tw);
const prog=$(".fx-prog i"),topBtn=$("[data-fx=top]"),off=$(".offline");
function onScroll(){const e=document.documentElement,h=e.scrollHeight-innerHeight;prog.style.width=(h>0?Math.min(100,scrollY/h*100):0)+"%";topBtn.hidden=scrollY<400}
addEventListener("scroll",onScroll,{passive:true});
off.hidden=navigator.onLine;
addEventListener("offline",()=>{off.hidden=false});
addEventListener("online",()=>{off.hidden=true;toast("Back online")});

/* ── Error monitoring ── */
const logErr=m=>{ERR.unshift({t:Date.now(),m:String(m).slice(0,200)});ERR.length=Math.min(ERR.length,20);jset("fillix_err",ERR)};
addEventListener("error",e=>logErr(e.message));
addEventListener("unhandledrejection",e=>logErr(e.reason&&e.reason.message||e.reason));

/* ── Events ── */
document.addEventListener("click",e=>{
  const bm=e.target.closest(".bm");
  if(bm){
    const i=BM.findIndex(x=>x.n===bm.dataset.n&&x.kd===bm.dataset.kind);
    if(i>-1)BM.splice(i,1);else BM.push({n:bm.dataset.n,kd:bm.dataset.kind});
    jset("fillix_bm",BM);paint(bm);toast(i>-1?"Removed from saved":"Saved");return;
  }
  const c=e.target.closest(".copyable");if(c){cp(c.dataset.v);return}
  const fx=e.target.closest("[data-fx]");if(!fx)return;
  switch(fx.dataset.fx){
    case"palette":palette();break;
    case"top":scrollTo({top:0,behavior:reduced()?"auto":"smooth"});break;
    case"copyall":cp($$(".copyable",main).map(d=>$("label",d).textContent+": "+d.dataset.v).join("\n"));break;
    case"json":exportJson();break;
    case"csv":exportCsv();break;
    case"print":print();break;
    case"clearerr":ERR.length=0;jset("fillix_err",ERR);toast("Error log cleared");break;
  }
});
let gAt=0;
document.addEventListener("keydown",e=>{
  const t=e.target;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(!$(".dlg"))palette();return}
  if(e.key==="Enter"&&t.classList&&t.classList.contains("copyable")){cp(t.dataset.v);return}
  if(e.ctrlKey||e.metaKey||e.altKey||$(".dlg")||(t.closest&&t.closest("input,textarea,select,[contenteditable]")))return;
  if(e.key==="?"){tour();return}
  if(gAt&&Date.now()-gAt<1500){
    const m={d:"dashboard",p:"profile",f:"documents",c:"converter",s:"scholarships",e:"exams",a:"applications"}[e.key];
    gAt=0;if(m)location.hash=m;return;
  }
  if(e.key==="g")gAt=Date.now();
});
new MutationObserver(onMut).observe(main,{childList:true,subtree:true});
onMut();onScroll();
if(!jget("fillix_tour",0))setTimeout(tour,700);
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
