(() => {
"use strict";

/* ───────────── Data ───────────── */
const KEY = "fillix_v1";
const CATS = ["Aadhaar card","SSC marksheet","Intermediate marksheet","Income certificate","Caste certificate","Bank passbook","Photograph","Signature"];
const GROUPS = ["Personal","Family","Contact and address","Education","Bank account"];
const FIELDS = [
  {k:"name",l:"Full name",g:0,ac:"name"},
  {k:"dob",l:"Date of birth",g:0,t:"date",ac:"bday"},
  {k:"gender",l:"Gender",g:0,o:["Female","Male","Other"]},
  {k:"category",l:"Category",g:0,o:["General","OBC","SC","ST","EWS"]},
  {k:"father",l:"Father’s name",g:1},
  {k:"mother",l:"Mother’s name",g:1},
  {k:"income",l:"Annual family income (₹)",g:1,im:"numeric"},
  {k:"mobile",l:"Mobile number",g:2,t:"tel",ac:"tel-national",im:"numeric"},
  {k:"email",l:"Email",g:2,t:"email",ac:"email"},
  {k:"state",l:"State",g:2,ac:"address-level1"},
  {k:"district",l:"District",g:2,ac:"address-level2"},
  {k:"pin",l:"PIN code",g:2,ac:"postal-code",im:"numeric"},
  {k:"qual",l:"Current qualification",g:3,o:["Intermediate","Undergraduate","Postgraduate"]},
  {k:"college",l:"College name",g:3},
  {k:"course",l:"Course and branch",g:3},
  {k:"year",l:"Current year",g:3},
  {k:"pct",l:"Percentage or CGPA",g:3,im:"decimal"},
  {k:"accname",l:"Account holder name",g:4},
  {k:"bank",l:"Bank name",g:4},
  {k:"acc",l:"Account number",g:4,im:"numeric"},
  {k:"ifsc",l:"IFSC code",g:4,caps:true}
];
const NORM = {
  mobile: v => v.replace(/[\s-]/g,"").replace(/^\+91/,""),
  pin: v => v.replace(/\s/g,""),
  acc: v => v.replace(/[\s-]/g,""),
  income: v => v.replace(/[\s,]/g,""),
  ifsc: v => v.replace(/\s/g,"").toUpperCase()
};
const VAL = {
  mobile: v => /^[6-9]\d{9}$/.test(v) || "10 digits starting with 6–9",
  email: v => /^\S+@\S+\.\S+$/.test(v) || "Enter a valid email",
  pin: v => /^\d{6}$/.test(v) || "6 digits",
  income: v => /^\d+$/.test(v) || "Digits only",
  acc: v => /^\d{9,18}$/.test(v) || "9 to 18 digits",
  ifsc: v => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v) || "Like HDFC0001234",
  pct: v => (/^\d+(\.\d+)?$/.test(v) && +v >= 0 && +v <= 100) || "0 to 100"
};
const SCHOLARSHIPS = [
  {id:"s1",name:"Sample Merit Scholarship (UG)",provider:"Sample Provider A",level:"Undergraduate",limit:800000,type:"Government",docs:["Aadhaar card","Intermediate marksheet","Income certificate","Bank passbook"],blurb:"Based on academic performance"},
  {id:"s2",name:"Sample Post-Matric Support",provider:"Sample Provider B",level:"Undergraduate",limit:250000,type:"Government",docs:["Aadhaar card","Intermediate marksheet","Income certificate","Caste certificate","Bank passbook","Photograph"],blurb:"Income-limited, category-based"},
  {id:"s3",name:"Sample Intermediate Aid",provider:"Sample Provider C",level:"Intermediate",limit:300000,type:"Private",docs:["Aadhaar card","SSC marksheet","Income certificate","Bank passbook"],blurb:"For first-year intermediate students"},
  {id:"s4",name:"Sample PG Research Grant",provider:"Sample Provider D",level:"Postgraduate",limit:1000000,type:"Private",docs:["Aadhaar card","Intermediate marksheet","Bank passbook","Signature"],blurb:"Open to postgraduate students"}
];
const EXAM_FIELDS = ["Engineering","Medical","Management","Law","Architecture","Research & teaching","Study abroad","General"];
const EXAM_ROWS = [
["jee-main","JEE Main","Joint Entrance Examination (Main)","National Testing Agency",["Intermediate"],"Engineering","Usually for students who have passed or are appearing in Class 12 with Physics and Mathematics. Gives entry to NITs, IIITs and other centrally funded colleges, and lets you sit JEE Advanced.","https://jeemain.nta.nic.in"],
["jee-adv","JEE Advanced","Joint Entrance Examination (Advanced)","Organised by a different IIT each year",["Intermediate"],"Engineering","For top JEE Main rankers. This is the route into the IITs. Attempt limits apply.","https://jeeadv.ac.in"],
["tg-eapcet","TG EAPCET (formerly TS EAMCET)","Telangana Engineering, Agriculture and Pharmacy Common Entrance Test","JNTU Hyderabad for TGCHE",["Intermediate"],"Engineering","Telangana’s entrance for engineering, agriculture and pharmacy. Usually needs Intermediate or Class 12 with the right subjects and a minimum percentage.","https://eapcet.tgche.ac.in"],
["ap-eapcet","AP EAPCET (formerly AP EAMCET)","Andhra Pradesh Engineering, Agriculture and Pharmacy Common Entrance Test","Conducted for APSCHE",["Intermediate"],"Engineering","Andhra Pradesh’s entrance for engineering, agriculture and pharmacy. Usually needs Intermediate with the right subjects.","https://cets.apsche.ap.gov.in/EAPCET"],
["bitsat","BITSAT","BITS Admission Test","BITS Pilani",["Intermediate"],"Engineering","Entrance for the BITS Pilani campuses. Usually needs Class 12 with Physics, Chemistry and Mathematics and a minimum aggregate.","https://www.bitsadmission.com"],
["viteee","VITEEE","VIT Engineering Entrance Examination","VIT",["Intermediate"],"Engineering","Entrance for engineering at VIT. Usually needs Class 12 with Physics and Mathematics.","https://viteee.vit.ac.in"],
["neet-ug","NEET UG","National Eligibility cum Entrance Test (UG)","National Testing Agency",["Intermediate"],"Medical","One national entrance for MBBS, BDS and AYUSH courses. Usually needs Class 12 with Physics, Chemistry and Biology.","https://neet.nta.nic.in"],
["cuet-ug","CUET UG","Common University Entrance Test (UG)","National Testing Agency",["Intermediate"],"General","Common test for undergraduate admission to central and many other universities. Taken after Class 12.","https://cuet.nta.nic.in"],
["clat","CLAT","Common Law Admission Test","Consortium of National Law Universities",["Intermediate","Undergraduate"],"Law","For the five-year integrated law programmes at the National Law Universities after Class 12. There is also a postgraduate (LLM) version for law graduates.","https://consortiumofnlus.ac.in"],
["nata","NATA","National Aptitude Test in Architecture","Council of Architecture",["Intermediate"],"Architecture","Aptitude test for B.Arch admission. Usually needs Class 12 with Mathematics.","https://www.nata.in"],
["gate","GATE","Graduate Aptitude Test in Engineering","Organised by an IIT or IISc, rotating yearly",["Undergraduate","Postgraduate"],"Engineering","For M.Tech and PhD admission, and used by many public sector companies for hiring. Usually open to pre-final and final-year bachelor’s students and graduates in engineering, technology and science. The score stays valid for 3 years. The website address changes every year.","https://gate2027.iitm.ac.in"],
["cat","CAT","Common Admission Test","Indian Institutes of Management, rotating",["Undergraduate"],"Management","For MBA or PGDM admission at the IIMs and many other business schools. Usually needs a bachelor’s degree with minimum marks. Final-year students can apply.","https://iimcat.ac.in"],
["cuet-pg","CUET PG","Common University Entrance Test (PG)","National Testing Agency",["Undergraduate"],"General","Common test for postgraduate admission to central and participating universities. Taken after a bachelor’s degree.","https://cuet.nta.nic.in"],
["tg-icet","TG ICET","Telangana Integrated Common Entrance Test","Conducted for TGCHE",["Undergraduate"],"Management","Telangana’s entrance for MBA and MCA. Usually needs a bachelor’s degree. Final-year students may apply.","https://icet.tgche.ac.in"],
["tg-pgecet","TG PGECET","Telangana Post Graduate Engineering Common Entrance Test","Conducted for TGCHE",["Undergraduate"],"Engineering","Telangana’s entrance for M.Tech, M.Pharm and similar postgraduate courses. Usually needs a relevant bachelor’s degree.","https://pgecet.tgche.ac.in"],
["neet-pg","NEET PG","National Eligibility cum Entrance Test (PG)","National Board of Examinations",["Undergraduate"],"Medical","Entrance for MD, MS and postgraduate diploma courses. For MBBS graduates.","https://natboard.edu.in"],
["gre","GRE","Graduate Record Examinations","ETS",["Undergraduate","Postgraduate"],"Study abroad","Test for graduate study abroad, mainly in the US. Not tied to a degree year. Check the score your target university asks for.","https://www.ets.org/gre"],
["ugc-net","UGC NET","UGC National Eligibility Test","National Testing Agency",["Postgraduate"],"Research & teaching","For Assistant Professor eligibility, Junior Research Fellowship and PhD admission. Usually needs a master’s degree, or final-year master’s students.","https://ugcnet.nta.nic.in"],
["csir-net","CSIR UGC NET","Joint CSIR-UGC Test","National Testing Agency",["Postgraduate"],"Research & teaching","Junior Research Fellowship and lectureship in science subjects. Usually needs an M.Sc, BE/B.Tech or equivalent.","https://csirnet.nta.nic.in"]];
const EXAMS = EXAM_ROWS.map(([id,name,full,body,levels,field,info,url]) => ({id,name,full,body,levels,field,info,url}));
const STATUSES = ["Draft","Ready for review","Submitted","Under verification","Approved","Rejected"];
const STATUS_CLASS = {"Ready for review":"wait","Submitted":"wait","Under verification":"wait","Approved":"ok","Rejected":"no"};
const LEVELS = ["Intermediate","Undergraduate","Postgraduate"];
const NAV = [["dashboard","Dashboard"],["profile","Profile"],["documents","Documents"],["converter","Converter"],["scholarships","Scholarships"],["exams","Exams"],["applications","Applications"]];

/* ───────────── State ───────────── */
const blank = () => ({p:{}, d:[], a:[]});
function load(){
  try{
    const s = JSON.parse(localStorage.getItem(KEY));
    if(!s || typeof s !== "object") return blank();
    return {
      p: s.p && typeof s.p === "object" && !Array.isArray(s.p) ? s.p : {},
      d: Array.isArray(s.d) ? s.d : [],
      a: Array.isArray(s.a) ? s.a : []
    };
  }catch{ return blank(); }
}
let S = load();
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch{} };
const UI = {sch:{q:"",l:"",t:""}, ex:{q:"",l:undefined,f:""}};
let first = true, result = null;

/* ───────────── Helpers ───────────── */
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const inr = n => "₹" + n.toLocaleString("en-IN");
const kb = n => (n/1024).toFixed(n < 10240 ? 1 : 0);
const filled = () => FIELDS.filter(f => S.p[f.k]).length;
const profilePct = () => Math.round(filled() / FIELDS.length * 100);
const hasDoc = c => S.d.some(d => d.cat === c);
const findScholarship = id => SCHOLARSHIPS.find(s => s.id === id);
const findApp = id => S.a.find(a => a.id === id);
const bar = (pct, label) => `<div class="bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>`;
const options = (list, sel, all) => (all ? `<option value="">${all}</option>` : "") + list.map(o => `<option${o === sel ? " selected" : ""}>${esc(o)}</option>`).join("");
function route(){
  const [name, id = ""] = (location.hash || "#dashboard").slice(1).split("/");
  let rid = id;
  try{ rid = decodeURIComponent(id); }catch{}
  return {name: VIEWS[name] ? name : "dashboard", id: rid};
}

/* Two-tap confirm that works without confirm() dialogs (those are blocked in some sandboxes) */
const armed = new WeakMap();
function twoStep(btn, run){
  if(armed.has(btn)){ clearTimeout(armed.get(btn)); armed.delete(btn); run(); return; }
  const label = btn.textContent;
  btn.textContent = "Tap again to confirm";
  btn.classList.add("danger");
  armed.set(btn, setTimeout(() => { armed.delete(btn); btn.textContent = label; btn.classList.remove("danger"); }, 3500));
}

/* ───────────── Views ───────────── */
const fieldHtml = f => {
  const id = "f-" + f.k, v = S.p[f.k] || "", common = `id="${id}" data-k="${f.k}" aria-describedby="e-${f.k}"`;
  const control = f.o
    ? `<select ${common}><option value="">Select</option>${options(f.o, v)}</select>`
    : `<input ${common} type="${f.t || "text"}" value="${esc(v)}" autocomplete="${f.ac || "off"}"${f.im ? ` inputmode="${f.im}"` : ""}${f.caps ? ' autocapitalize="characters" spellcheck="false"' : ""}>`;
  return `<div><label for="${id}">${f.l}</label>${control}<div class="err" id="e-${f.k}" role="alert"></div></div>`;
};

const VIEWS = {
  dashboard: {
    title: "Dashboard",
    html(){
      const firstName = String(S.p.name || "").trim().split(/\s+/)[0];
      const up = CATS.filter(hasDoc).length, pct = profilePct();
      const n = st => S.a.filter(a => a.st === st).length;
      return `<h1>Welcome${firstName ? ` back, ${esc(firstName)}` : ""}</h1><p class="sub">By the Catalyst Crew</p>
<div class="grid">
  <div class="card stat"><b>${pct}%</b><span>Profile complete</span>${bar(pct, "Profile completion")}</div>
  <div class="card stat"><b>${up}/${CATS.length}</b><span>Document types uploaded</span>${bar(Math.round(up / CATS.length * 100), "Documents uploaded")}</div>
  <div class="card stat"><b>${S.a.length}</b><span>Applications (${n("Draft")} draft, ${n("Submitted")} submitted)</span></div>
</div>
<div class="card"><h2>Quick actions</h2><div class="row">
  <a class="btn" href="#profile">Complete profile</a>
  <a class="btn g" href="#documents">Upload documents</a>
  <a class="btn g" href="#scholarships">Explore scholarships</a>
  <a class="btn g" href="#exams">Browse exams</a>
  <a class="btn g" href="#applications">View applications</a>
</div></div>
<div class="note">Prototype: data is saved only in this browser, without encryption. The real version needs the FastAPI + PostgreSQL backend for accounts and secure file storage. On a shared computer, clear your data when you finish.</div>
<button class="btn g s" data-act="reset">Clear all saved data</button>`;
    }
  },

  profile: {
    title: "Profile",
    html(){
      return `<h1>Student profile</h1><p class="sub">Enter once. Every application reuses it.</p>`
        + GROUPS.map((g, i) => `<section class="card" aria-labelledby="g${i}"><h2 id="g${i}">${g}</h2><div class="f">${FIELDS.filter(f => f.g === i).map(fieldHtml).join("")}</div></section>`).join("")
        + `<p class="small mute">Saves as you type. Fields that fail the format check are not saved.</p>`;
    }
  },

  documents: {
    title: "Documents",
    html(){
      return `<h1>Documents</h1><p class="sub">PDF, JPG, PNG, Word, PowerPoint or Excel files up to 2 MB. This prototype stores the file details, not the file itself. Need a different type or size? Use the <a class="link" href="#converter">Converter</a>.</p>
<div class="card"><div class="row">
  <select id="dc" aria-label="Document type" style="max-width:240px">${options(CATS)}</select>
  <input id="df" type="file" aria-label="File" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.xls,.xlsx" style="max-width:280px">
  <button class="btn" data-act="add-doc">Add document</button>
</div><div class="err" id="de" role="alert"></div></div>
<div class="card"><h2>Library</h2>${S.d.length
  ? S.d.map(d => `<div class="li"><div>${esc(d.name)}<div class="small mute">${esc(d.cat)} · ${esc(d.date)} · ${esc(d.kb)} KB</div></div><button class="btn g s" data-act="del-doc" data-id="${esc(d.id)}">Delete</button></div>`).join("")
  : `<p class="mute">No documents yet. Choose a type and add your first file.</p>`}</div>
<div class="card"><h2>Checklist</h2>${CATS.map(c => `<div class="li"><span>${c}</span><span class="tag ${hasDoc(c) ? "ok" : "wait"}">${hasDoc(c) ? "Uploaded" : "Pending"}</span></div>`).join("")}</div>`;
    }
  },

  converter: {
    title: "Converter",
    html(){
      return `<h1>Converter</h1><p class="sub">Change an image’s file type and shrink it to a target size. It all runs in your browser. Nothing is uploaded.</p>
<div class="card"><div class="f">
  <div><label for="cf">Image (JPG, PNG or WebP)</label><input id="cf" type="file" accept="image/jpeg,image/png,image/webp"></div>
  <div><label for="co">Convert to</label><select id="co"><option>PDF</option><option>JPG</option><option>PNG</option><option value="DOCX">Word (.docx)</option><option value="PPTX">PowerPoint (.pptx)</option><option value="XLSX">Excel (.xlsx)</option></select></div>
  <div><label for="ct">Target size in KB (optional)</label><input id="ct" type="number" min="5" inputmode="numeric" placeholder="e.g. 120"></div>
</div>
<p style="margin:14px 0 0"><button class="btn" id="cg" data-act="convert">Convert</button></p>
<div class="err" id="cm" role="status" aria-live="polite"></div></div>
<div id="cr"></div>
<div class="note">To hit the target, JPG and PDF lower the quality first, then reduce the dimensions if that is not enough. PNG is lossless, so only the dimensions change. Always check the result is still readable. Word, PowerPoint and Excel files place the image on a page, slide or sheet. The text is not made editable. PDF input is not supported yet.</div>`;
    },
    mount(){ result = null; }
  },

  scholarships: {
    title: "Scholarships",
    html(){
      const u = UI.sch;
      return `<h1>Scholarships</h1><p class="sub">Search and filter, then start an application.</p>
<div class="note">These four are sample entries to show how the page works. They are not real schemes. Real data goes in the database.</div>
<div class="row filters" id="srow">
  <input id="q" type="search" aria-label="Search scholarships by name" placeholder="Search by name" autocomplete="off" value="${esc(u.q)}">
  <select id="fl" aria-label="Education level">${options(LEVELS, u.l, "All levels")}</select>
  <select id="ft" aria-label="Scholarship type">${options(["Government","Private"], u.t, "Government and private")}</select>
</div><div id="sl"></div>`;
    },
    mount: drawScholarships
  },

  exams: {
    title: "Exams",
    html(){
      const q = S.p.qual || "", lvl = UI.ex.l ?? q;
      return `<h1>Exams</h1><p class="sub">Pick your current level to see the entrance exams you can prepare for.</p>`
        + (q ? `<div class="note hit">Showing exams for the level in your profile: <b>${esc(q)}</b>. Change the level below to see others.</div>`
             : `<div class="note">Set your current qualification in your <a class="link" href="#profile">profile</a> and this page will match exams to you automatically. Showing all exams for now.</div>`)
        + `<div class="row filters" id="xrow">
  <input id="xq" type="search" aria-label="Search exams by name" placeholder="Search by name" autocomplete="off" value="${esc(UI.ex.q)}">
  <select id="xl" aria-label="Education level">${options(LEVELS, lvl, "All levels")}</select>
  <select id="xf" aria-label="Field">${options(EXAM_FIELDS, UI.ex.f, "All fields")}</select>
</div><div id="xs"></div>
<div class="note" style="margin-top:16px">Dates, fees and eligibility change every year. Confirm everything on the official website before you apply. This is a guide, not a full directory. If a link has moved, search the exam name.</div>`;
    },
    mount: drawExams
  },

  applications: {
    title: "Applications",
    html(id){
      if(id) return appView(id);
      const list = S.a.filter(a => findScholarship(a.sid));
      return `<h1>Applications</h1><p class="sub">Track every application and its status.</p>`
        + (list.length
          ? list.map(a => `<div class="card approw"><div><b>${esc(findScholarship(a.sid).name)}</b><div class="small mute">${esc(a.st)}</div></div><a class="btn g s" href="#applications/${esc(a.id)}">Open</a></div>`).join("")
          : `<div class="card"><p class="mute">No applications yet.</p><a class="btn" href="#scholarships">Explore scholarships</a></div>`);
    }
  }
};

function drawScholarships(){
  const raw = $("#q").value, q = raw.trim().toLowerCase(), l = $("#fl").value, t = $("#ft").value;
  UI.sch = {q:raw, l, t};
  const list = SCHOLARSHIPS.filter(s => (!q || s.name.toLowerCase().includes(q)) && (!l || s.level === l) && (!t || s.type === t));
  $("#sl").innerHTML = list.length
    ? `<p class="small mute" role="status">${list.length} scholarship${list.length > 1 ? "s" : ""} found</p>` + list.map(s => {
        const app = S.a.find(a => a.sid === s.id), have = s.docs.filter(hasDoc).length;
        return `<article class="card"><div class="row between"><div><h2 class="ct">${s.name}</h2><div class="small mute">${s.provider} · ${s.type} · ${s.level}</div></div>${app
          ? `<a class="btn g s" href="#applications/${esc(app.id)}">Open application</a>`
          : `<button class="btn s" data-act="start-app" data-id="${s.id}">Start application</button>`}</div>
<p class="small blurb">${s.blurb}. Income limit ${inr(s.limit)}.</p>
<div class="small mute">Needs: ${s.docs.join(", ")}</div>
<div class="small mute" style="margin-top:4px">Documents ready: ${have} of ${s.docs.length}</div></article>`;
      }).join("")
    : `<p class="mute">No scholarships match. Clear a filter.</p>`;
}

function drawExams(){
  const raw = $("#xq").value, q = raw.trim().toLowerCase(), l = $("#xl").value, f = $("#xf").value;
  UI.ex = {q:raw, l, f};
  const list = EXAMS.filter(e => (!q || `${e.name} ${e.full}`.toLowerCase().includes(q)) && (!l || e.levels.includes(l)) && (!f || e.field === f));
  $("#xs").innerHTML = list.length
    ? `<p class="small mute" role="status">${list.length} exam${list.length > 1 ? "s" : ""} found</p>` + list.map(e =>
        `<article class="card"><div class="row between"><div><h2 class="ct">${e.name}</h2><div class="small mute">${e.full} · ${e.body}</div></div><span class="tag">${e.field}</span></div>
<p class="small blurb">${e.info}</p>
<div class="row between"><span class="small mute">Suits: ${e.levels.join(", ")} students</span><a class="btn g s" target="_blank" rel="noopener noreferrer" href="${e.url}" aria-label="${e.name} official website (opens in a new tab)">Official website</a></div></article>`).join("")
    : `<p class="mute">No exams match. Clear a filter.</p>`;
}

function appView(id){
  const a = findApp(id), s = a && findScholarship(a.sid);
  if(!s) return `<a class="back" href="#applications">Back to applications</a><h1>Application not found</h1><p class="sub">It may have been deleted.</p>`;
  const inc = +S.p.income;
  const checks = [["Education level matches", S.p.qual ? S.p.qual === s.level : null], ["Income within limit", S.p.income ? inc <= s.limit : null]];
  return `<a class="back" href="#applications">Back to applications</a><h1>${s.name}</h1><p class="sub">${s.provider}</p>
<div class="card"><h2>Status</h2><select id="as" aria-label="Application status" style="max-width:240px">${options(STATUSES, a.st)}</select>
<p class="small mute">Marking Submitted only records your own progress. Submit on the official portal.</p></div>
<div class="card"><h2>Preliminary eligibility</h2>${checks.map(([label, ok]) => `<div class="li"><span>${label}</span><span class="tag ${ok === null ? "wait" : ok ? "ok" : "no"}">${ok === null ? "Fill profile" : ok ? "Met" : "Not met"}</span></div>`).join("")}
<p class="small mute" style="margin-bottom:0">A checklist only. It does not guarantee approval.</p></div>
<div class="card"><h2>Details from your profile</h2><div class="f">${FIELDS.map(f => { const v = S.p[f.k]; return `<div><label>${f.l}</label>${v ? esc(v) : '<span class="tag wait">Missing</span>'}</div>`; }).join("")}</div>
<p style="margin-bottom:0"><a class="btn g s" href="#profile">Edit profile</a></p></div>
<div class="card"><h2>Required documents</h2>${s.docs.map(c => `<div class="li"><span>${c}</span><span class="tag ${hasDoc(c) ? "ok" : "wait"}">${hasDoc(c) ? "Attached" : "Upload needed"}</span></div>`).join("")}</div>
<div class="row"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://scholarships.gov.in">Open National Scholarship Portal</a><button class="btn g" data-act="del-app" data-id="${esc(a.id)}">Delete application</button></div>`;
}

/* ───────────── Rendering and routing ───────────── */
const main = $("#v");
function renderNav(active){
  $("#nav").innerHTML = NAV.map(([id, label]) => `<a href="#${id}"${id === active ? ' aria-current="page"' : ""}>${label}</a>`).join("");
}
function render({keepScroll = false} = {}){
  const {name, id} = route(), view = VIEWS[name];
  renderNav(name);
  main.innerHTML = view.html(id);
  if(view.mount) view.mount();
  document.title = `${view.title} – FILLIX`;
  if(!keepScroll){
    window.scrollTo(0, 0);
    if(!first){ const h = $("h1", main); if(h){ h.tabIndex = -1; h.focus({preventScroll:true}); } }
  }
  first = false;
}

/* ───────────── Actions ───────────── */
function addDoc(){
  const f = $("#df").files[0], err = $("#de");
  err.textContent = "";
  if(!f){ err.textContent = "Choose a file first."; return; }
  if(!/\.(pdf|jpe?g|png|docx?|pptx?|xlsx?)$/i.test(f.name)){ err.textContent = "Only PDF, JPG, PNG, Word, PowerPoint or Excel files are allowed."; return; }
  if(f.size > 2097152){ err.textContent = "File is over 2 MB."; return; }
  S.d.push({id:uid("d"), name:f.name, cat:$("#dc").value, date:new Date().toLocaleDateString("en-IN"), kb:Math.max(1, Math.round(f.size / 1024))});
  save();
  render({keepScroll:true});
}

function onField(el, final){
  const k = el.dataset.k, v = (NORM[k] || (x => x.trim()))(el.value), res = v && VAL[k] ? VAL[k](v) : true, err = $("#e-" + k);
  if(res === true){
    if(v) S.p[k] = v; else delete S.p[k];
    if(k === "qual") UI.ex.l = undefined;
    save();
    el.classList.remove("bad"); el.removeAttribute("aria-invalid"); err.textContent = "";
  }else if(final){
    el.classList.add("bad"); el.setAttribute("aria-invalid", "true"); err.textContent = res;
  }
}

function setMsg(text, isErr){
  const m = $("#cm");
  m.textContent = text;
  m.className = isErr ? "err" : "small mute";
}

/* Image conversion */
const OFFICE_MIME = {DOCX:1, PPTX:1, XLSX:1};
let zipPromise = null;
function ensureZip(){
  if(window.JSZip) return Promise.resolve();
  zipPromise = zipPromise || new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
    s.onload = resolve;
    s.onerror = () => { zipPromise = null; reject(new Error("The Office library did not load. Check your connection and try again.")); };
    document.head.append(s);
  });
  return zipPromise;
}
const loadImg = file => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image")); };
  img.src = url;
});

async function mkPdf(jpg, w, h){
  const enc = new TextEncoder(), parts = [], off = [];
  let len = 0;
  const add = x => { const u = typeof x === "string" ? enc.encode(x) : x; parts.push(u); len += u.length; };
  const pw = Math.round(w * .75), ph = Math.round(h * .75);
  add("%PDF-1.4\n");
  off[1] = len; add("1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
  off[2] = len; add("2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n");
  off[3] = len; add(`3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`);
  off[4] = len; add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); add(jpg); add("\nendstream\nendobj\n");
  const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  off[5] = len; add(`5 0 obj\n<</Length ${cs.length}>>\nstream\n${cs}\nendstream\nendobj\n`);
  const xref = len;
  let x = "xref\n0 6\n0000000000 65535 f \n";
  for(let i = 1; i <= 5; i++) x += String(off[i]).padStart(10, "0") + " 00000 n \n";
  add(`${x}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, {type:"application/pdf"});
}

async function encode(img, out, max){
  const w = img.naturalWidth, h = img.naturalHeight, mime = out === "PNG" ? "image/png" : "image/jpeg";
  const limit = out === "PDF" ? Math.max(2000, max - 700) : max;
  let scale = Math.min(1, 4000 / Math.max(w, h)), last = null, lastCanvas = null;
  const draw = () => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
    const x = c.getContext("2d");
    if(out !== "PNG"){ x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
    x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  const toBlob = (c, q) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("Could not encode this image")), mime, q));
  for(let i = 0; i < 14; i++){
    const c = draw();
    let best = null;
    lastCanvas = c;
    if(out === "PNG"){
      const b = await toBlob(c); last = b;
      if(!max || b.size <= max) best = b;
    }else if(!max){
      best = await toBlob(c, .92);
    }else{
      const hi = await toBlob(c, .95); last = hi;
      if(hi.size <= limit) best = hi;
      else{
        const lo = await toBlob(c, .05); last = lo;
        if(lo.size <= limit){
          best = lo;
          let a = .05, b = .95;
          for(let j = 0; j < 7; j++){
            const mid = (a + b) / 2, bm = await toBlob(c, mid);
            if(bm.size <= limit){ best = bm; a = mid; } else b = mid;
          }
        }
      }
    }
    if(best){ last = best; break; }
    scale *= .85;
  }
  const blob = out === "PDF" ? await mkPdf(new Uint8Array(await last.arrayBuffer()), lastCanvas.width, lastCanvas.height) : last;
  return {blob, w:lastCanvas.width, h:lastCanvas.height};
}

let previewUrl = null;
async function convert(){
  const file = $("#cf").files[0], out = $("#co").value, tk = +$("#ct").value, box = $("#cr"), go = $("#cg");
  box.innerHTML = ""; result = null; setMsg("");
  if(previewUrl){ URL.revokeObjectURL(previewUrl); previewUrl = null; }
  if(!file){ setMsg("Choose an image first.", true); return; }
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){ setMsg("Only JPG, PNG and WebP images can be converted. PDF input is not supported yet.", true); return; }
  if(file.size > 30 * 1048576){ setMsg("This image is over 30 MB. Choose a smaller one.", true); return; }
  go.disabled = true; setMsg("Converting…");
  try{
    const img = await loadImg(file);
    const r = await encode(img, out, tk > 0 ? Math.max(2000, tk * 1024 - (OFFICE_MIME[out] ? 8000 : 0)) : 0);
    const preview = r.blob;
    if(OFFICE_MIME[out]){ await ensureZip(); r.blob = await OF[out](new Uint8Array(await preview.arrayBuffer()), r.w, r.h); }
    result = {blob:r.blob, name:file.name.replace(/\.[^.]+$/, "") + EXT[out]};
    const missed = tk > 0 && r.blob.size > tk * 1024;
    if(out !== "PDF") previewUrl = URL.createObjectURL(preview);
    box.innerHTML = `<div class="card"><h2>Result</h2>
<div class="li"><span>Original</span><span>${kb(file.size)} KB · ${esc(file.type.split("/")[1].toUpperCase())}</span></div>
<div class="li"><span>Converted</span><span><b>${kb(r.blob.size)} KB</b> · ${out} · ${r.w}×${r.h} px</span></div>
${missed ? `<p class="err">Could not reach ${tk} KB without shrinking the image further. This is the smallest result.</p>` : ""}
${previewUrl ? `<img class="preview" src="${previewUrl}" alt="Preview of the converted image">` : ""}
<div class="row" style="margin-top:12px"><button class="btn" data-act="download">Download</button>
<select id="cc" aria-label="Document type" style="max-width:200px">${options(CATS)}</select>
<button class="btn g" data-act="save-conv">Add to my documents</button></div>
<div class="small mute" id="ck" role="status" style="margin-top:8px"></div></div>`;
    setMsg("");
  }catch(e){ setMsg("Conversion failed: " + e.message, true); }
  go.disabled = false;
}

function download(){
  if(!result) return;
  const note = t => { const k = $("#ck"); if(k) k.textContent = t; };
  const url = URL.createObjectURL(result.blob), a = document.createElement("a");
  a.href = url; a.download = result.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  note("Download started.");
}

/* ───────────── Events ───────────── */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act], .logo, .skip");
  if(!el) return;
  if(el.classList.contains("logo")){
    /* Same hash means no hashchange, so refresh the home view ourselves */
    if(location.hash === "#dashboard" || location.hash === ""){ e.preventDefault(); render(); }
    return;
  }
  if(el.classList.contains("skip")){ e.preventDefault(); main.focus(); return; }
  const id = el.dataset.id;
  switch(el.dataset.act){
    case "add-doc": addDoc(); break;
    case "del-doc": twoStep(el, () => { S.d = S.d.filter(d => d.id !== id); save(); render({keepScroll:true}); }); break;
    case "start-app": {
      const existing = S.a.find(a => a.sid === id);
      if(existing){ location.hash = "applications/" + existing.id; break; }
      const app = {id:uid("a"), sid:id, st:"Draft"};
      S.a.push(app); save();
      location.hash = "applications/" + app.id;
      break;
    }
    case "del-app": twoStep(el, () => { S.a = S.a.filter(a => a.id !== id); save(); location.hash = "applications"; }); break;
    case "convert": convert(); break;
    case "download": download(); break;
    case "save-conv": {
      if(!result) break;
      const cat = $("#cc").value;
      S.d.push({id:uid("d"), name:result.name, cat, date:new Date().toLocaleDateString("en-IN"), kb:Math.max(1, Math.round(result.blob.size / 1024))});
      save();
      el.disabled = true;
      $("#ck").textContent = `Added to your documents as ${cat}.`;
      break;
    }
    case "reset": twoStep(el, () => { S = blank(); UI.sch = {q:"",l:"",t:""}; UI.ex = {q:"",l:undefined,f:""}; try{ localStorage.removeItem(KEY); }catch{} render({keepScroll:true}); }); break;
  }
});

document.addEventListener("input", e => {
  const el = e.target;
  if(el.dataset && el.dataset.k) onField(el, false);
  else if(el.closest("#srow")) drawScholarships();
  else if(el.closest("#xrow")) drawExams();
});
document.addEventListener("change", e => {
  const el = e.target;
  if(el.dataset && el.dataset.k) onField(el, true);
  else if(el.id === "as"){ const a = findApp(route().id); if(a){ a.st = el.value; save(); } }
});

window.addEventListener("hashchange", () => render());

/* ───────────── Office exporters (DOCX, PPTX, XLSX) ───────────── */
var R="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",RP="http://schemas.openxmlformats.org/package/2006/relationships",CT="http://schemas.openxmlformats.org/package/2006/content-types",H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
NA='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"',NR='xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',NP='xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"',
EXT={PDF:".pdf",JPG:".jpg",PNG:".png",DOCX:".docx",PPTX:".pptx",XLSX:".xlsx"},
MT={DOCX:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",PPTX:"application/vnd.openxmlformats-officedocument.presentationml.presentation",XLSX:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
function rl(l){return H+'<Relationships xmlns="'+RP+'">'+l.map(function(x,i){return'<Relationship Id="rId'+(i+1)+'" Type="'+R+x[0]+'" Target="'+x[1]+'"/>'}).join("")+"</Relationships>"}
function ty(o){return H+'<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/>'+o.map(function(x){return'<Override PartName="'+x[0]+'" ContentType="application/vnd.openxmlformats-officedocument.'+x[1]+'+xml"/>'}).join("")+"</Types>"}
function fit(w,h,mw,mh){var s=Math.min(mw/w,mh/h,9525);return[Math.round(w*s),Math.round(h*s)]}
function nz(){if(!window.JSZip)throw new Error("The Office library did not load. Check your connection and try again.");return new JSZip()}
async function fin(z,k){return new Blob([await z.generateAsync({type:"uint8array",compression:"DEFLATE"})],{type:MT[k]})}
var OF={
DOCX:async function(jb,w,h){var z=nz(),c=fit(w,h,6645910,9777730),x=c[0],y=c[1];
z.file("[Content_Types].xml",ty([["/word/document.xml","wordprocessingml.document.main"]]));
z.file("_rels/.rels",rl([["officeDocument","word/document.xml"]]));
z.file("word/_rels/document.xml.rels",rl([["image","media/img.jpg"]]));
z.file("word/media/img.jpg",jb);
z.file("word/document.xml",H+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '+NR+' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '+NA+' xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body><w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+x+'" cy="'+y+'"/><wp:docPr id="1" name="Image"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="img.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+x+'" cy="'+y+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>');
return fin(z,"DOCX")},
PPTX:async function(jb,w,h){var z=nz(),c=fit(w,h,12192000,6858000),x=c[0],y=c[1],ox=Math.round((12192000-x)/2),oy=Math.round((6858000-y)/2),
G='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>',
F='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>',L='<a:ln w="9525">'+F+'</a:ln>',E='<a:effectStyle><a:effectLst/></a:effectStyle>',
hx=["000000","FFFFFF","1F1F1F","EEEEEE","E5262D","FF5A5F","F5B942","7DDC9A","4A90E2","888888","0563C1","954F72"],
clr=["dk1","lt1","dk2","lt2","accent1","accent2","accent3","accent4","accent5","accent6","hlink","folHlink"].map(function(n,i){return'<a:'+n+'><a:srgbClr val="'+hx[i]+'"/></a:'+n+'>'}).join(""),
fo='<a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/>',
th=H+'<a:theme '+NA+' name="T"><a:themeElements><a:clrScheme name="C">'+clr+'</a:clrScheme><a:fontScheme name="F"><a:majorFont>'+fo+'</a:majorFont><a:minorFont>'+fo+'</a:minorFont></a:fontScheme><a:fmtScheme name="M"><a:fillStyleLst>'+F+F+F+'</a:fillStyleLst><a:lnStyleLst>'+L+L+L+'</a:lnStyleLst><a:effectStyleLst>'+E+E+E+'</a:effectStyleLst><a:bgFillStyleLst>'+F+F+F+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
z.file("[Content_Types].xml",ty([["/ppt/presentation.xml","presentationml.presentation.main"],["/ppt/slideMasters/slideMaster1.xml","presentationml.slideMaster"],["/ppt/slideLayouts/slideLayout1.xml","presentationml.slideLayout"],["/ppt/slides/slide1.xml","presentationml.slide"],["/ppt/theme/theme1.xml","theme"]]));
z.file("_rels/.rels",rl([["officeDocument","ppt/presentation.xml"]]));
z.file("ppt/presentation.xml",H+'<p:presentation '+NA+' '+NR+' '+NP+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>');
z.file("ppt/_rels/presentation.xml.rels",rl([["slideMaster","slideMasters/slideMaster1.xml"],["slide","slides/slide1.xml"],["theme","theme/theme1.xml"]]));
z.file("ppt/theme/theme1.xml",th);
z.file("ppt/slideMasters/slideMaster1.xml",H+'<p:sldMaster '+NA+' '+NR+' '+NP+'><p:cSld><p:spTree>'+G+'</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>');
z.file("ppt/slideMasters/_rels/slideMaster1.xml.rels",rl([["slideLayout","../slideLayouts/slideLayout1.xml"],["theme","../theme/theme1.xml"]]));
z.file("ppt/slideLayouts/slideLayout1.xml",H+'<p:sldLayout '+NA+' '+NR+' '+NP+' type="blank"><p:cSld name="Blank"><p:spTree>'+G+'</p:spTree></p:cSld></p:sldLayout>');
z.file("ppt/slideLayouts/_rels/slideLayout1.xml.rels",rl([["slideMaster","../slideMasters/slideMaster1.xml"]]));
z.file("ppt/slides/slide1.xml",H+'<p:sld '+NA+' '+NR+' '+NP+'><p:cSld><p:spTree>'+G+'<p:pic><p:nvPicPr><p:cNvPr id="2" name="Image"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="'+ox+'" y="'+oy+'"/><a:ext cx="'+x+'" cy="'+y+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld></p:sld>');
z.file("ppt/slides/_rels/slide1.xml.rels",rl([["slideLayout","../slideLayouts/slideLayout1.xml"],["image","../media/img.jpg"]]));
z.file("ppt/media/img.jpg",jb);
return fin(z,"PPTX")},
XLSX:async function(jb,w,h){var z=nz(),s=Math.min(1,900/w),x=Math.round(w*s*9525),y=Math.round(h*s*9525);
z.file("[Content_Types].xml",ty([["/xl/workbook.xml","spreadsheetml.sheet.main"],["/xl/worksheets/sheet1.xml","spreadsheetml.worksheet"],["/xl/drawings/drawing1.xml","drawing"]]));
z.file("_rels/.rels",rl([["officeDocument","xl/workbook.xml"]]));
z.file("xl/workbook.xml",H+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '+NR+'><sheets><sheet name="Image" sheetId="1" r:id="rId1"/></sheets></workbook>');
z.file("xl/_rels/workbook.xml.rels",rl([["worksheet","worksheets/sheet1.xml"]]));
z.file("xl/worksheets/sheet1.xml",H+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '+NR+'><sheetData/><drawing r:id="rId1"/></worksheet>');
z.file("xl/worksheets/_rels/sheet1.xml.rels",rl([["drawing","../drawings/drawing1.xml"]]));
z.file("xl/drawings/drawing1.xml",H+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" '+NA+' '+NR+'><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="'+x+'" cy="'+y+'"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Image"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+x+'" cy="'+y+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>');
z.file("xl/drawings/_rels/drawing1.xml.rels",rl([["image","../media/img.jpg"]]));
z.file("xl/media/img.jpg",jb);
return fin(z,"XLSX")}};

render();
})();
