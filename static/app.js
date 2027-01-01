const MODES=[["CP_FB","Front + Back"],["CP_SINGLE","Single Image (A4 Full Page)"],["CP_FULL","Full Page Front + Back"],["CP_OCR","Image to Text (OCR)"],["DL","Convert DL"],["RCAUTO","RC Auto Detect"],["RC","Convert RC"],["RC2","RC Side by Side"],["RC3","RC Single Page Type"],["RC4","RC Side by Side Type Two"],["ABHA","Convert ABHA"],["VOTER","Convert Voter"],["SENIOR","Senior Citizen Card"],["CGHS","CGHS Card"],["EHS","EHS Card"],["PMJAY","PM-JAY Card"],
["PDF_TEXT","PDF to Text"],["IMG_PDF","Image to PDF"],["PDF_DOC","PDF to Document"],
["PASSPORT","Passport Photo"],["RESIZE","Photo / Signature Resize"],["PDF_COMPRESS","PDF Compress"],
["PDF_MERGE","PDF Merge"],["PDF_SPLIT","PDF Split"],["PAN","Convert PAN"],["AADHAAR","Aadhaar PVC"],
["IMG_COMPRESS","Image Compress"],["PDF_PAGES","PDF Rotate / Delete Pages"],["PDF_CROP","PDF Crop"],["OCR_EDITOR","PDF OCR Editor"],["IMG_FORMAT","JPG / JPEG / PNG / WebP Converter"],["QR","Generate QR Code"],["AGE","Age Calculator (Free)"]];
const MODE_HINTS={DL:"DL PDF front/back JPG + side-by-side A4 PDF • 1 point / PDF",RCAUTO:"Any RC PDF upload cheyyi, type auto detect • 1 point / PDF",PDF_TEXT:"PDF text extract + scanned PDF OCR, any language • 1 point / PDF",
IMG_PDF:"Many images = 1 PDF • 1 point / image",PDF_DOC:"PDF same layout editable Word / JPEG / Excel / PDF • 1 point / PDF",
PASSPORT:"Full photo crop area drag + 6/8/12/16 copies sheet image / Remove Background PNG • PDF ledu • 1 point / photo",RESIZE:"Photo/Signature size + KB / Remove Background PNG • 1 point / image",
PDF_COMPRESS:"PDF size tagginchadam • 1 point / PDF",PDF_MERGE:"Many PDFs = 1 PDF, preview lo pages select/order/rotate • 1 point / merge",
PDF_SPLIT:"Pages separate, preview lo pages select/order/rotate • 1 point / PDF",PAN:"e-PAN PDF card image • 1 point / PDF",
AADHAAR:"e-Aadhaar PDF PVC front/back • 1 point / PDF",SENIOR:"Senior Citizen Card PDF front/back side-by-side • 1 point / PDF",CGHS:"CGHS Card PDF front/back side-by-side • 1 point / PDF",EHS:"EHS / Family Health Card PDF front/back side-by-side • 1 point / PDF",CP_FB:"Image to Print: card photo front+back auto crop, side-by-side print ready • 1 point",CP_SINGLE:"Image to Print: single image A4 full page print • 1 point",CP_FULL:"Image to Print: front+back side-by-side okka A4 page PDF, Portrait default / Landscape option • 1 point",CP_OCR:"Image to Print: photo nundi text, any direction, English + Telugu • 1 point",IMG_COMPRESS:"Image KB tagginchadam • 1 point / image",
PDF_PAGES:"PDF pages rotate / delete, preview lo select/order/rotate • 1 point / PDF",PDF_CROP:"PDF crop area preview lo drag chesi select • 1 point / PDF",OCR_EDITOR:"PDF original text click chesi ade font/style tho edit, PDF/JPEG/Word download • 1 point / file",IMG_FORMAT:"Image format JPG/JPEG/PNG/WebP / Remove Background PNG • 1 point / image",
QR:"Text / UPI QR PNG • 1 point",AGE:"DOB nundi age • FREE, points levu"};
MODE_HINTS.PMJAY="PM-JAY / Ayushman Card PDF front/back side-by-side • 1 point / PDF";
const IMAGE_MODES=new Set(["IMG_PDF","PASSPORT","RESIZE","IMG_COMPRESS","IMG_FORMAT"]);
const queues={};MODES.forEach(([m])=>queues[m]=[]);
let passportCropFile=null,passportCropUrl="",passportCropToken=0;const passportCropPos=new Map();
let me=null,pendingMode="DL",pendingReplace=true,busy=false;
const $=id=>document.getElementById(id);
const fileInput=$("f"),statusEl=$("s");

const CATEGORIES=[
{key:"imagetoprint",icon:"🖨️",name:"Image to Print",desc:"Front+Back / Single A4 / Full Page / Image to Text — separate cards",price:"1 Point",modes:["CP_FB","CP_SINGLE","CP_FULL","CP_OCR"]},
{key:"aadhaar",icon:"🆔",name:"Aadhaar",desc:"Aadhaar PVC Card",price:"1 Point",modes:["AADHAAR"]},
{key:"dl",icon:"🪪",name:"DL",desc:"Driving Licence",price:"1 Point",modes:["DL"]},
{key:"rc",icon:"🚗",name:"RC",desc:"Vehicle RC — Auto Detect + 4 types",price:"1 Point",modes:["RCAUTO","RC","RC2","RC3","RC4"]},
{key:"abha",icon:"🏥",name:"ABHA",desc:"ABHA Card",price:"1 Point",modes:["ABHA"]},
{key:"voter",icon:"🗳️",name:"Voter",desc:"Voter ID Card",price:"1 Point",modes:["VOTER"]},
{key:"pan",icon:"💳",name:"PAN",desc:"PAN Card",price:"1 Point",modes:["PAN"]},
{key:"senior",icon:"👴",name:"Senior Citizen",desc:"Senior Citizen Card",price:"1 Point",modes:["SENIOR"]},
{key:"cghs",icon:"🩺",name:"CGHS",desc:"CGHS Card",price:"1 Point",modes:["CGHS"]},
{key:"ehs",icon:"🏥",name:"EHS",desc:"EHS / Family Health Card",price:"1 Point",modes:["EHS"]},
{key:"pmjay",icon:"🏥",name:"PM-JAY",desc:"PM-JAY / Ayushman Card",price:"1 Point",modes:["PMJAY"]},
{key:"pdf",icon:"📄",name:"PDF Tools",desc:"Text / Compress / Merge / Split / Rotate / Crop",price:"1 Point",modes:["PDF_TEXT","IMG_PDF","PDF_DOC","PDF_COMPRESS","PDF_MERGE","PDF_SPLIT","PDF_PAGES","PDF_CROP","OCR_EDITOR"]},
{key:"photo",icon:"📸",name:"Photo Tools",desc:"Passport / Resize / Remove Background / Compress / Format",price:"1 Point",modes:["PASSPORT","RESIZE","IMG_COMPRESS","IMG_FORMAT"]},
{key:"qr",icon:"🔳",name:"QR Generator",desc:"Text / UPI QR Code",price:"1 Point",modes:["QR"]},
{key:"age",icon:"🎂",name:"Age Calculator",desc:"DOB nundi age",price:"FREE",modes:["AGE"]}];
const MODE_ICONS={DL:"🪪",RCAUTO:"🔍",RC:"🚗",RC2:"🚗",RC3:"🚙",RC4:"🚗",ABHA:"🏥",VOTER:"🗳️",PAN:"💳",AADHAAR:"🆔",SENIOR:"👴",CGHS:"🩺",EHS:"🏥",CP_FB:"🖨️",CP_SINGLE:"📄",CP_FULL:"📑",CP_OCR:"🔤",
PDF_TEXT:"🔤",IMG_PDF:"🖼️",PDF_DOC:"📝",PDF_COMPRESS:"🗜️",PDF_MERGE:"📚",PDF_SPLIT:"✂️",
PASSPORT:"📸",RESIZE:"📐",IMG_COMPRESS:"🖼️",PDF_PAGES:"🔄",PDF_CROP:"✂️",OCR_EDITOR:"✏️",IMG_FORMAT:"🔁",QR:"🔳",AGE:"🎂"};
const MODE_LABELS=Object.fromEntries(MODES);
// Image to Print separate cards (29 Dec 2026): prathi option ki own card,
// own upload / preview / convert / clear / top file list. Points matram
// mundu laga ne server mode "CARDPHOTO" tho 1 point charge avuthundi.
const CP_CARDS={
 CP_FB:{kind:"frontback",slots:[["fb-front","Front"],["fb-back","Back"]]},
 CP_SINGLE:{kind:"single",slots:[["single","Single"]]},
 CP_FULL:{kind:"fullpage",slots:[["full-front","Front"],["full-back","Back"]]},
 CP_OCR:{kind:"ocr",slots:[["ocr","Image"]]}};
function cpModeForSlot(slot){for(const m in CP_CARDS)
  if(CP_CARDS[m].slots.some(([x])=>x===slot))return m;return null;}
function cpSlotLabel(slot){const m=cpModeForSlot(slot);
  const f=m?CP_CARDS[m].slots.find(([x])=>x===slot):null;return f?f[1]:"Photo";}
MODE_ICONS.PMJAY="🏥";
function convertLabel(m){const l=MODE_LABELS[m];return l.startsWith("Convert ")?l:"Convert "+l.replace(/^Generate /,"");}
const OCR_LANG_OPTIONS=[
 ["eng+tel","English + Telugu (Default)"],
 ["hin+eng","Hindi / Marathi + English"],
 ["kan+eng","Kannada + English"],["tam+eng","Tamil + English"],
 ["mal+eng","Malayalam + English"],["ben+eng","Bengali + English"],
 ["pan+eng","Punjabi + English"],["guj+eng","Gujarati + English"],
 ["ori+eng","Odia + English"],["urd+eng","Urdu + English"],
 ["asm+eng","Assamese + English"],["nep+eng","Nepali + English"],
 ["sin+eng","Sinhala + English"],
 ["eng+tel+hin+kan+tam+mal+ben+pan+guj+ori+urd","All India Languages + English (slow first time)"],
 ["ara+eng","Arabic + English"],["rus+eng","Russian + English"],
 ["chi_sim+eng","Chinese (Simplified) + English"],["chi_tra+eng","Chinese (Traditional) + English"],
 ["jpn+eng","Japanese + English"],["kor+eng","Korean + English"],
 ["tha+eng","Thai + English"],
 ["eng+spa+fra+deu+por+ita","European (Spanish/French/German/Portuguese/Italian) + English"]];
function ocrLangSelect(id,inp){
  return `<label style="font-size:14px;font-weight:bold">OCR Language</label><select id="${id}" ${inp}>`+
   OCR_LANG_OPTIONS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")+`</select>`+
   `<div style="font-size:12px;margin:2px">Document language select cheyyi buddie — Hindi, Kannada, Tamil, Urdu, Arabic, Chinese, any language. First time aa language download avuthundi (internet kavali), tarvata cache nunchi vastundi.</div>`;
}
function svcCard(m){
 return `<div class="svc"><div class="icon">${MODE_ICONS[m]||"🛠️"}</div><h3>${MODE_LABELS[m]}</h3>`+
 `<div class="file-list" id="list-${m}"></div>`+
 ((m==="QR"||m==="AGE"||CP_CARDS[m])?"":`<button class="choose" onclick="pick('${m}',true)">Choose File</button>`+
 `<button class="add" onclick="pick('${m}',false)">Add File</button>`)+
 extraControls(m)+
 `<button class="convert" onclick="convertOne('${m}')">${convertLabel(m)}</button>`+
 `<button type="button" class="clear-btn" onclick="clearConverter('${m}')" title="Files, preview, output clear cheyyi">✕ Clear</button>`+
 `<div class="output-preview" id="preview-${m}" style="display:none;margin-top:10px"></div>`+
 (MODE_HINTS[m]?`<div class="small">${MODE_HINTS[m]}</div>`:"")+`</div>`;
}
function catCard(c){
 return `<div class="cat-card" onclick="openCategory('${c.key}')"><div class="icon">${c.icon}</div>`+
 `<h3>${c.name}</h3><div class="small">${c.desc}</div><span class="price">${c.price}</span></div>`;
}
// converters rendered once per category page (hidden) so file queues/inputs stay safe
$("converters").innerHTML=CATEGORIES.map(c=>
 `<div class="cat-page" id="catpage-${c.key}" style="display:none"><div class="grid${c.modes.length===1?" single":""}">`+
 c.modes.map(svcCard).join("")+"</div></div>").join("");
const catCardsHtml=CATEGORIES.map(catCard).join("");
if($("catGrid"))$("catGrid").innerHTML=catCardsHtml;
if($("catList"))$("catList").innerHTML=`<div class="cat-grid">${catCardsHtml}</div>`;
if($("sidebarCats"))$("sidebarCats").innerHTML=CATEGORIES.map(c=>
 `<button class="nav-btn" data-cat="${c.key}" onclick="openCategory('${c.key}')">${c.icon} ${c.name}</button>`).join("");
let currentCat=null;
function showCategories(btn){
  currentCat=null;showSection("services",btn);
  $("svcHead").innerHTML=`<div class="svc-head"><h2>🛠️ All Services</h2></div><div class="cat-title">Category select cheyandi</div>`;
  $("catList").style.display="block";
  document.querySelectorAll(".cat-page").forEach(x=>x.style.display="none");
  $("convertAllBtn").style.display="none";
  document.querySelectorAll("#sidebarCats .nav-btn").forEach(x=>x.classList.remove("active"));
}
function openCategory(key){
  const c=CATEGORIES.find(x=>x.key===key);if(!c)return;
  currentCat=key;showSection("services");
  $("svcHead").innerHTML=`<button class="back-btn" onclick="showCategories()">⬅ Back — All Services</button>`+
   `<div class="svc-head"><h2>${c.icon} ${c.name}</h2><span class="small" style="color:var(--muted)">${c.desc}</span></div>`;
  $("catList").style.display="none";
  document.querySelectorAll(".cat-page").forEach(x=>x.style.display=(x.id==="catpage-"+key)?"block":"none");
  $("convertAllBtn").style.display=(c.modes.length>1)?"block":"none";
  document.querySelectorAll("#sidebarCats .nav-btn").forEach(x=>x.classList.toggle("active",x.dataset.cat===key));
}
function showSection(name,btn){
  document.querySelectorAll(".section").forEach(x=>x.classList.toggle("active",x.id==="sec-"+name));
  document.querySelectorAll(".nav-btn[data-sec]").forEach(x=>x.classList.toggle("active",x.dataset.sec===name));
  syncAddPointsButtons(name==="addpoints");
  const sb=$("sidebar");if(sb)sb.classList.remove("open");
  window.scrollTo(0,0);
  if(name==="transactions"||name==="overview")loadMyTransactions();
  if(name==="admin"||name==="addpoints")refreshPaymentQr();
}
function txRows(list,limit){
  const head="<tr><th>Time</th><th>Type</th><th>Service</th><th>Points</th><th>Balance</th><th>Note</th></tr>";
  const rows=(list||[]).slice(0,limit||200).map(t=>`<tr><td>${new Date(t.created_at*1000).toLocaleString()}</td><td>${esc(t.kind)}</td><td>${esc(t.mode||"-")}</td><td style="color:${t.delta<0?"#d50000":"#00a651"};font-weight:bold">${t.delta>0?"+"+t.delta:t.delta}</td><td>${t.balance_after}</td><td>${esc(t.note||"")}</td></tr>`).join("");
  return head+(rows||'<tr><td colspan="6">No transactions yet</td></tr>');
}
async function loadMyTransactions(){
  try{const d=await api("/api/my/transactions");
    if($("myTxTable"))$("myTxTable").innerHTML=txRows(d.transactions);
    if($("myTxRecent"))$("myTxRecent").innerHTML=txRows(d.transactions,5);
    if($("statToday"))$("statToday").textContent=d.today_conversions??0;
    if($("statTotal"))$("statTotal").textContent=d.total_conversions??0;
  }catch(e){}
}

async function api(path,body){
  const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json"},
    body:body?JSON.stringify(body):undefined});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(data.error||("Error "+r.status)),{data,status:r.status});
  return data;
}
function showPoints(p){$("pts").textContent=p;if($("statPoints"))$("statPoints").textContent=p;
  $("low").style.display=(me&&me.role==="retailer"&&p<=10)?"block":"none";}
let loginInProgress=false;
const SESSION_FLAG="smartxerox_explicit_login";
function setSessionFlag(){try{sessionStorage.setItem(SESSION_FLAG,"1");}catch(e){}}
function hasSessionFlag(){try{return sessionStorage.getItem(SESSION_FLAG)==="1";}catch(e){return false;}}
function clearSessionFlag(){try{sessionStorage.removeItem(SESSION_FLAG);}catch(e){}}
async function login(explicit){
  if(explicit!==true||loginInProgress)return; // typing/autofill never logs in; only Login click or Enter
  loginInProgress=true;
  try{const d=await api("/api/login",{username:$("username").value.trim(),password:$("password").value});
    me=d.user;setSessionFlag();enterApp();
  }catch(e){$("loginError").textContent=e.message;}
  finally{loginInProgress=false;}
}
["username","password"].forEach(id=>{const el=$(id);if(el)el.addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();login(true);}
});});
async function logout(){clearSessionFlag();await api("/api/logout",{}).catch(()=>{});location.reload();}
function enterApp(){
  $("loginBox").style.display="none";$("appBox").style.display="block";
  $("who").textContent=me.name||me.username;if($("whoHero"))$("whoHero").textContent=me.name||me.username;if($("whoRole"))$("whoRole").textContent=(me.role==="admin"?"👑 ADMIN":"RETAILER");showPoints(me.points);
  loadMyTransactions();refreshPaymentQr();
  if(me.role==="admin"){$("adminBox").style.display="block";
    $("adminNavBtn").style.display="block";$("adminNavHead").style.display="block";loadAdmin();}
}
function togglePw(id,btn){
  const inp=$(id);if(!inp)return;
  const show=inp.type==="password";
  inp.type=show?"text":"password";
  if(btn){btn.textContent=show?"🙈 Hide":"👁 Show";
    btn.setAttribute("aria-label",(show?"Hide ":"Show ")+"password");}
  inp.focus();
}
function syncAddPointsButtons(open){
  document.querySelectorAll(".add-points-btn").forEach(btn=>{
    const nav=btn.classList.contains("nav-btn");
    btn.textContent=open?(nav?"✖ Close QR":"Close QR"):(nav?"➕ Add Points":"Add Points");
    btn.setAttribute("aria-expanded",open?"true":"false");
    if(nav)btn.classList.toggle("active",open);
  });
}
function refreshPaymentQr(){
  const url="/api/payment-qr?v="+Date.now();
  const img=$("paymentQrImg");if(img)img.src=url;
  const cur=$("adminQrCurrent");if(cur)cur.src=url;
}
function toggleQR(){
  const sec=$("sec-addpoints");
  const open=!!(sec&&sec.classList.contains("active"));
  if(!open)refreshPaymentQr(); // admin change chesina latest QR eh retailer ki kanipistundi
  showSection(open?"overview":"addpoints");
}
let adminQrDataUrl="";
function previewAdminQr(input){
  const f=input.files&&input.files[0];adminQrDataUrl="";
  const msg=$("adminQrMsg");
  if(!f)return;
  if(!/^image\/(png|jpeg|webp)$/.test(f.type)){msg.textContent="JPG, PNG leda WebP image matrame select cheyyandi";input.value="";return;}
  if(f.size>3*1024*1024){msg.textContent="QR image maximum 3 MB matrame";input.value="";return;}
  const r=new FileReader();
  r.onload=()=>{adminQrDataUrl=String(r.result||"");
    $("adminQrPreview").src=adminQrDataUrl;$("adminQrPreviewWrap").style.display="block";
    msg.textContent="Preview ready — QR Live Cheyyi click cheyyandi";};
  r.onerror=()=>{msg.textContent="Image read avvaledu, malli try cheyyandi";};
  r.readAsDataURL(f);
}
async function uploadAdminQr(){
  const msg=$("adminQrMsg");
  if(!adminQrDataUrl){msg.textContent="Mundu kotha QR image select cheyyandi";return;}
  try{await api("/api/admin/payment-qr",{image_data_url:adminQrDataUrl});
    adminQrDataUrl="";$("adminQrFile").value="";$("adminQrPreviewWrap").style.display="none";
    refreshPaymentQr();msg.textContent="✅ QR live ayindi — retailer Add Points lo ippudu ee QR eh kanipistundi";
  }catch(e){msg.textContent=e.message;}
}
async function resetAdminQr(){
  const msg=$("adminQrMsg");
  try{await api("/api/admin/payment-qr/reset",{});
    adminQrDataUrl="";$("adminQrFile").value="";$("adminQrPreviewWrap").style.display="none";
    refreshPaymentQr();msg.textContent="✅ Old default QR live ayindi";
  }catch(e){msg.textContent=e.message;}
}
async function changePassword(){
  try{await api("/api/change-password",{old_password:$("oldPw").value,new_password:$("newPw").value});
    $("pwMsg").textContent="Password changed";$("oldPw").value=$("newPw").value="";
  }catch(e){$("pwMsg").textContent=e.message;}
}
// ---- admin ----
async function loadAdmin(){
  const {retailers}=await api("/api/admin/retailers");
  $("retailerTable").innerHTML="<tr><th>Username</th><th>Name</th><th>Phone</th><th>Points</th><th>Active</th><th>Add Points</th><th>Actions</th></tr>"+
   retailers.map(r=>`<tr><td>${esc(r.username)}</td><td>${esc(r.name)}</td><td>${esc(r.phone)}</td><td><b>${r.points}</b></td><td>${r.active?"Yes":"No"}</td>
   <td><input id="add-${r.id}" type="number" style="width:80px;padding:6px"> <button onclick="addPoints(${r.id})">Add</button></td>
   <td><button onclick="toggleActive(${r.id},${r.active?0:1})">${r.active?"Disable":"Enable"}</button>
   <button onclick="resetPw(${r.id})">Reset Password</button></td></tr>`).join("");
  const {transactions}=await api("/api/admin/transactions");
  $("txTable").innerHTML="<tr><th>Time</th><th>User</th><th>Type</th><th>Mode</th><th>Points</th><th>Balance</th><th>Note</th></tr>"+
   transactions.map(t=>`<tr><td>${new Date(t.created_at*1000).toLocaleString()}</td><td>${esc(t.username)}</td><td>${esc(t.kind)}</td><td>${esc(t.mode)}</td><td>${t.delta}</td><td>${t.balance_after}</td><td>${esc(t.note)}</td></tr>`).join("");
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function createRetailer(){
  try{await api("/api/admin/retailers",{username:$("rUsername").value.trim(),password:$("rPassword").value,
    name:$("rName").value.trim(),phone:$("rPhone").value.trim(),points:parseInt($("rPoints").value||"0",10)});
    $("adminMsg").textContent="Retailer created";loadAdmin();
  }catch(e){$("adminMsg").textContent=e.message;}
}
async function addPoints(id){
  const n=parseInt($("add-"+id).value,10);
  if(!n){alert("Enter points");return;}
  try{await api(`/api/admin/retailers/${id}/points`,{points:n,note:"admin top-up"});loadAdmin();}
  catch(e){alert(e.message);}
}
async function toggleActive(id,active){
  try{await api(`/api/admin/retailers/${id}/active`,{active:!!active});loadAdmin();}catch(e){alert(e.message);}
}
async function resetPw(id){
  const p=prompt("New password for retailer (minimum 6 characters)");if(!p)return;
  try{await api(`/api/admin/retailers/${id}/password`,{password:p});alert("Password reset");}
  catch(e){alert(e.message);}
}
// ---- converter (same crops as the offline app) ----
let aadhaarPwAuto=""; // last auto-filled Aadhaar password (user can edit the field)
function aadhaarPwClean(s){return String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");} // Aadhaar password: CAPITAL letters + numbers only
function aadhaarPwFromName(name){return aadhaarPwClean(String(name||"").replace(/\.[^.]+$/,"").slice(0,8));}
function aadhaarPwInput(el){const pos=el.selectionStart==null?el.value.length:el.selectionStart;const before=aadhaarPwClean(el.value.slice(0,pos)).length;el.value=aadhaarPwClean(el.value);try{el.setSelectionRange(before,before);}catch(e){}}
function pick(mode,replace){pendingMode=mode;pendingReplace=replace;fileInput.value="";
  fileInput.accept=mode==="OCR_EDITOR"?"image/*,.pdf,application/pdf":IMAGE_MODES.has(mode)?"image/*":".pdf,application/pdf";fileInput.click();}
fileInput.addEventListener("change",()=>{
  const wantImage=IMAGE_MODES.has(pendingMode);
  const isImg=x=>x.type.startsWith("image/")||/\.(jpe?g|png|webp|bmp|gif)$/i.test(x.name);
  const isPdf=x=>/\.pdf$/i.test(x.name)||x.type==="application/pdf";
  const files=[...fileInput.files].filter(x=>pendingMode==="OCR_EDITOR"?(isImg(x)||isPdf(x)):wantImage?isImg(x):isPdf(x));
  if(pendingReplace&&pendingMode==="PASSPORT")passportCropPos.clear();
  if(pendingReplace)queues[pendingMode]=files;else queues[pendingMode].push(...files);
  if(pendingMode==="AADHAAR"&&files.length){ // auto password = file name first 8 letters, still editable
    aadhaarPwAuto=aadhaarPwFromName(files[0].name);
    const pwEl=$("opt-aadhaar-pw");if(pwEl)pwEl.value=aadhaarPwAuto;}
  fileInput.value="";renderLists();
  statusEl.textContent=files.length?pendingMode+": "+queues[pendingMode].length+" file(s) ready"
    :(wantImage?"No image selected":"No PDF selected");
});
function fileChip(label,name,onclick){
  return `<span class="file-chip"><span class="file-chip-name">${label?esc(label)+": ":""}${esc(name)}</span>`+
   `<button type="button" class="file-remove" onclick="${onclick}" title="Ee file remove cheyyi" aria-label="Remove ${esc(name)}">×</button></span>`;
}
function renderLists(){
  for(const [m] of MODES){
    const box=$("list-"+m);if(!box)continue;
    if(CP_CARDS[m]){
      // Ee card files matrame top list lo (× remove tho).
      let html="";
      try{for(const [slot,label] of CP_CARDS[m].slots){
        const st=(typeof cardPhoto!=="undefined")?cardPhoto[slot]:null;
        if(st&&st.file)html+=fileChip(label,st.file.name,`removeCardPhoto('${slot}')`);
      }}catch(e){}
      box.innerHTML=html;
    }else{
      box.innerHTML=queues[m].map((x,i)=>fileChip("",x.name,`removeFile('${m}',${i})`)).join("");
    }
  }
  try{syncPassportCropPreview();}catch(e){}
  try{syncPdfPreviews();}catch(e){}
  try{syncOcrEditPreview();}catch(e){}
}
function removeFile(mode,index){
  if(busy){statusEl.textContent="Conversion jarugutundi buddie, ayyaka remove cheyyi.";return;}
  if(!queues[mode]||index<0||index>=queues[mode].length)return;
  const removed=queues[mode].splice(index,1)[0];
  if(mode==="PASSPORT")passportCropPos.delete(removed);
  if(mode==="AADHAAR"){
    const pwEl=$("opt-aadhaar-pw");
    if(pwEl&&pwEl.value===aadhaarPwAuto){
      aadhaarPwAuto=queues[mode].length?aadhaarPwFromName(queues[mode][0].name):"";
      pwEl.value=aadhaarPwAuto;
    }
  }
  renderLists();
  statusEl.textContent=removed.name+" remove chesanu. "+queues[mode].length+" file(s) ready — remaining files process avuthayi.";
}
function removeCardPhoto(side){
  if(busy){statusEl.textContent="Conversion jarugutundi buddie, ayyaka remove cheyyi.";return;}
  const st=cardPhoto[side];if(!st)return;
  if(st.url)URL.revokeObjectURL(st.url);
  cardPhoto[side]=null;
  renderCardPhotoPreview(side);renderLists();
  statusEl.textContent=cpSlotLabel(side)+" photo remove chesanu buddie.";
}
function clearConverter(mode){
  if(typeof pdfPrevCloseFull==="function")pdfPrevCloseFull();
  if(typeof ocrEditCloseFull==="function")ocrEditCloseFull();
  if(busy){statusEl.textContent="Conversion jarugutundi buddie, ayyaka Clear cheyyi.";return;}
  if(queues[mode])queues[mode]=[];
  const box=$("preview-"+mode);
  if(box){box.innerHTML="";box.style.display="none";}
  try{if(previewUrls[mode]){URL.revokeObjectURL(previewUrls[mode]);delete previewUrls[mode];}}catch(e){}
  if(mode==="PDF_TEXT"){const t=$("opt-pdftext-text");if(t)t.value="";}
  if(mode==="OCR_EDITOR"){const t=$("opt-ocreditor-text");if(t)t.value="";ocrEdit.token++;ocrEdit.sig="";ocrEdit.file=null;ocrEdit.pages=[];ocrEdit.idx=0;ocrEdit.sel=-1;ocrEdit.selLine=-1;ocrEdit.ocrDone=false;const w=$("ocredit-wrap");if(w)w.innerHTML="";}
  if(mode==="AADHAAR"){aadhaarPwAuto="";const pwEl=$("opt-aadhaar-pw");if(pwEl)pwEl.value="";}
  if(mode==="PASSPORT")passportCropPos.clear();
  if(PDF_PREV_MODES.includes(mode)){const st=pdfPrevState(mode);st.sig="";st.items=[];st.crop={x:0.08,y:0.08,w:0.84,h:0.84};st.cropIdx=0;const w=$("pdfprev-"+mode);if(w)w.innerHTML="";}
  if(mode==="QR"){
    for(const id of ["opt-qr-text","opt-qr-name","opt-qr-amount"]){const el=$(id);if(el)el.value="";}
    const r=$("qrResult");if(r)r.innerHTML="";
  }
  if(mode==="AGE"){
    const d=$("opt-age-dob");if(d)d.value="";
    const r=$("ageResult");if(r)r.innerHTML="";
  }
  if(CP_CARDS[mode]){
    for(const [slot] of CP_CARDS[mode].slots){
      const st=cardPhoto[slot];
      if(st&&st.url)URL.revokeObjectURL(st.url);
      cardPhoto[slot]=null;renderCardPhotoPreview(slot);
    }
    if(mode==="CP_OCR"){const t=$("opt-cardphoto-ocr-text");if(t)t.value="";}
    if(mode==="CP_FULL"){const o=$("opt-cardphoto-full-orient");if(o)o.value="portrait";}
  }
  renderLists();
  statusEl.textContent=(MODE_LABELS[mode]||mode)+" clear chesanu buddie — files, preview, output anni clear.";
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NO_CHARGE_MSG=document.getElementById("pts")?" Points deduct avvaledu.":"";
let previewMode=null;const previewUrls={};
function showOutputPreview(blob,name){
  try{
    if(!previewMode||!blob||!/^image\//.test(blob.type||""))return;
    const box=$("preview-"+previewMode);if(!box)return;
    if(previewUrls[previewMode])URL.revokeObjectURL(previewUrls[previewMode]);
    const url=URL.createObjectURL(blob);previewUrls[previewMode]=url;
    box.style.display="block";
    box.innerHTML='<div style="font-weight:bold;margin-bottom:6px">Output Preview</div>'+
      '<img src="'+url+'" alt="Output preview" style="max-width:100%;max-height:420px;border-radius:10px;background:repeating-conic-gradient(#d9d9d9 0% 25%,#ffffff 0% 50%) 0 0/22px 22px">'+
      (name?'<div class="small">'+esc(name)+'</div>':"");
  }catch(e){/* preview is display-only; never break a conversion */}
}
function friendlyError(e){
  const msg=String((e&&e.message)||e||"Error");
  const name=String((e&&e.name)||"");
  if(/password/i.test(name)||/password/i.test(msg)&&/incorrect|wrong|no password|needed|required/i.test(msg))
    return "Password wrong buddie. Correct PDF password enter chesi malli try cheyyi."+NO_CHARGE_MSG;
  if(/InvalidPDF|MissingPDF|FormatError/i.test(name)||/invalid pdf|missing pdf|corrupt|not a pdf|pdf.*open avvaledu/i.test(msg))
    return "File corrupt / PDF open avvaledu buddie. Original PDF malli download chesi try cheyyi."+NO_CHARGE_MSG;
  if(/encrypted|encryption/i.test(msg))
    return "Ee PDF password-protected undi buddie. Password telisthe Aadhaar/PDF password option tho try cheyyi, lekapothe original PDF ivvandi."+NO_CHARGE_MSG;
  return msg;
}
async function downloadCanvas(canvas,name){
  const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",0.98));
  showOutputPreview(blob,name);
  const url=URL.createObjectURL(blob);const a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  await sleep(400);URL.revokeObjectURL(url);
}
async function renderPage(pdf,pageNo,desiredScale){
  const page=await pdf.getPage(pageNo);
  const base=page.getViewport({scale:1});
  const scale=Math.min(desiredScale,3400/base.width,4800/base.height);
  const vp=page.getViewport({scale});
  const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
  const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);
  await page.render({canvasContext:ctx,viewport:vp}).promise;
  return c;
}
function cropCanvas(c,x1,y1,x2,y2){
  x1=Math.max(0,Math.round(x1));y1=Math.max(0,Math.round(y1));
  x2=Math.min(c.width,Math.round(x2));y2=Math.min(c.height,Math.round(y2));
  const o=document.createElement("canvas");o.width=Math.max(1,x2-x1);o.height=Math.max(1,y2-y1);
  o.getContext("2d").drawImage(c,x1,y1,o.width,o.height,0,0,o.width,o.height);return o;
}
function trimWhite(c,pad){
  const ctx=c.getContext("2d"),w=c.width,h=c.height;
  const d=ctx.getImageData(0,0,w,h).data;
  let minX=w,minY=h,maxX=-1,maxY=-1;
  for(let y=0;y<h;y++){const row=y*w*4;for(let x=0;x<w;x++){const i=row+x*4;
    if(d[i]<245||d[i+1]<245||d[i+2]<245){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}}
  if(maxX<0)return c;
  return cropCanvas(c,minX-pad,minY-pad,maxX+1+pad,maxY+1+pad);
}
function transportBack(c){ // Transport RC back: trim white, crop empty bottom a little, enlarge to card
  const t=trimWhite(c,0);
  return cropCanvas(t,t.width*0.008,t.height*0.01,t.width*0.992,t.height*0.94);
}
function toCard(src){
  const out=document.createElement("canvas");out.width=1006;out.height=638;
  const ctx=out.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,1006,638);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(src,0,0,1006,638);return out;
}
async function chargeOne(mode){
  const d=await api("/api/convert/charge",{mode}); // server deducts exactly 1 point
  me.points=d.points;showPoints(d.points);
}
// ---- new converters: Image to Text, Image to PDF, PDF to Document ----
async function downloadBlob(blob,name){
  showOutputPreview(blob,name);
  const url=URL.createObjectURL(blob);const a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  await sleep(400);URL.revokeObjectURL(url);
}
const baseName=name=>name.replace(/\.[^.]+$/,"");
function loadImageFile(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);const img=new Image();
    img.onload=()=>resolve({img,url,width:img.naturalWidth,height:img.naturalHeight});
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error(file.name+": image open avvaledu / invalid image"));};
    img.src=url;
  });
}
function imageToCanvas(loaded,maxSide){
  const scale=Math.min(1,(maxSide||4000)/Math.max(loaded.width,loaded.height));
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(loaded.width*scale));c.height=Math.max(1,Math.round(loaded.height*scale));
  const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(loaded.img,0,0,c.width,c.height);return c;
}
let tesseractPromise=null;
function loadTesseract(){
  if(window.Tesseract)return Promise.resolve(window.Tesseract);
  if(!tesseractPromise)tesseractPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    s.onload=()=>window.Tesseract?resolve(window.Tesseract)
      :reject(new Error("OCR library load avvaledu. Internet check chesi malli try cheyyi. Points deduct avvaledu."));
    s.onerror=()=>{tesseractPromise=null;
      reject(new Error("OCR library load avvaledu. Internet check chesi malli try cheyyi. Points deduct avvaledu."));};
    document.head.appendChild(s);
  });
  return tesseractPromise;
}
function copyOcrText(){
  const t=$("ocrText");t.select();
  if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>statusEl.textContent="Text copied!");
  else{document.execCommand("copy");statusEl.textContent="Text copied!";}
}
// ---- OCR quality: document crop + any-direction + multi-pass clean (Image to Text & PDF OCR Editor) ----
function ocrDocumentCrop(src){
  try{
    const sw=Math.min(225,src.width),sh=Math.max(1,Math.round(src.height*sw/src.width));
    const c=document.createElement("canvas");c.width=sw;c.height=sh;
    const ctx=c.getContext("2d");ctx.drawImage(src,0,0,sw,sh);
    const d=ctx.getImageData(0,0,sw,sh).data;
    const rowF=new Float32Array(sh),colF=new Float32Array(sw);
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
      const i=(y*sw+x)*4,mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);
      if(mx>150&&mx-mn<70){rowF[y]++;colF[x]++;}
    }
    let y0=-1,y1=-1,x0=-1,x1=-1;
    for(let y=0;y<sh;y++)if(rowF[y]/sw>0.45){if(y0<0)y0=y;y1=y;}
    for(let x=0;x<sw;x++)if(colF[x]/sh>0.25){if(x0<0)x0=x;x1=x;}
    if(y0<0||x0<0||y1-y0<sh*0.2||x1-x0<sw*0.2)return src;
    const padX=src.width*0.015,padY=src.height*0.015;
    const cx0=Math.max(0,Math.floor(x0/sw*src.width-padX)),cy0=Math.max(0,Math.floor(y0/sh*src.height-padY));
    const cx1=Math.min(src.width,Math.ceil((x1+1)/sw*src.width+padX)),cy1=Math.min(src.height,Math.ceil((y1+1)/sh*src.height+padY));
    const cw=cx1-cx0,ch=cy1-cy0;
    if(cw<src.width*0.35||ch<src.height*0.35||cw*ch>src.width*src.height*0.98)return src;
    const out=document.createElement("canvas");out.width=cw;out.height=ch;
    out.getContext("2d").drawImage(src,cx0,cy0,cw,ch,0,0,cw,ch);
    return out;
  }catch(e){return src;}
}
function ocrPreprocessCanvas(srcIn,sharpen,maxLong,colorMode){
  const src=ocrDocumentCrop(srcIn);
  const cap=maxLong||3200;
  const longSide=Math.max(src.width,src.height);
  let scale=cap/longSide;
  if(scale>3)scale=3;
  const w=Math.max(1,Math.round(src.width*scale)),h=Math.max(1,Math.round(src.height*scale));
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(src,0,0,w,h);
  const img=ctx.getImageData(0,0,w,h),d=img.data;
  let gray=new Float32Array(w*h);
  const hist=new Uint32Array(256);
  for(let i=0,p=0;i<d.length;i+=4,p++){
    const g=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
    gray[p]=g;hist[Math.max(0,Math.min(255,Math.round(g)))]++;
  }
  const pct=q=>{let need=w*h*q,acc=0;for(let v=0;v<256;v++){acc+=hist[v];if(acc>=need)return v;}return 255;};
  const lo=pct(0.01),hi=Math.max(lo+10,pct(0.99)),gain=255/(hi-lo);
  if(colorMode){
    for(let i=0,p=0;i<d.length;i+=4,p++){
      let r=(d[i]-lo)*gain,g=(d[i+1]-lo)*gain,b=(d[i+2]-lo)*gain;
      const m=(r+g+b)/3;
      d[i]=Math.max(0,Math.min(255,m+(r-m)*1.15));
      d[i+1]=Math.max(0,Math.min(255,m+(g-m)*1.15));
      d[i+2]=Math.max(0,Math.min(255,m+(b-m)*1.15));
    }
    ctx.putImageData(img,0,0);
    return c;
  }
  for(let p=0;p<gray.length;p++)gray[p]=Math.max(0,Math.min(255,(gray[p]-lo)*gain));
  if(sharpen){
    const blur=new Float32Array(gray.length),tmp=new Float32Array(gray.length),r=2;
    for(let y=0;y<h;y++){let acc=0;const row=y*w;
      for(let x=-r;x<=r;x++)acc+=gray[row+Math.max(0,Math.min(w-1,x))];
      for(let x=0;x<w;x++){tmp[row+x]=acc/(2*r+1);
        acc+=gray[row+Math.min(w-1,x+r+1)]-gray[row+Math.max(0,x-r)];}}
    for(let x=0;x<w;x++){let acc=0;
      for(let y=-r;y<=r;y++)acc+=tmp[Math.max(0,Math.min(h-1,y))*w+x];
      for(let y=0;y<h;y++){blur[y*w+x]=acc/(2*r+1);
        acc+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x];}}
    for(let p=0;p<gray.length;p++)
      gray[p]=Math.max(0,Math.min(255,gray[p]+0.6*(gray[p]-blur[p])));
  }
  for(let p=0,i=0;p<gray.length;p++,i+=4){d[i]=d[i+1]=d[i+2]=gray[p];d[i+3]=255;}
  ctx.putImageData(img,0,0);
  return c;
}
function ocrCleanResult(data,strict){
  const alnumCount=t=>(t.match(/[\p{L}\p{N}\p{M}]/gu)||[]).length; // any language/script letters
  let score=0,kept=0,garbage=0,confSum=0;
  const minWord=strict?45:35,minLine=strict?55:45;
  const keepWord=wd=>{
    const t=(wd.text||"").trim();if(!t)return false;
    const al=alnumCount(t);
    if(al===0||wd.confidence<minWord||(wd.confidence<55&&al<=2)){garbage++;return false;}
    return true;
  };
  let lines=[];
  if(data.lines&&data.lines.length){
    lines=data.lines.map(line=>{
      const ws=(line.words||[]).filter(keepWord);
      if(!ws.length)return "";
      const avg=ws.reduce((s,x)=>s+x.confidence,0)/ws.length;
      const joined=ws.map(x=>x.text.trim()).join(" ");
      if(avg<minLine||alnumCount(joined)/Math.max(1,joined.length)<0.55){garbage+=ws.length;return "";}
      if(ws.length===1&&joined.length<=3&&avg<(strict?75:65)&&!/\d/.test(joined)){garbage++;return "";}
      ws.forEach(x=>{kept++;confSum+=x.confidence;
        if(x.confidence>=50)score+=x.confidence*(1+Math.log(Math.max(1,x.text.trim().length)));});
      return joined;
    }).filter(x=>x.trim());
  }
  if(!lines.length&&data.text){
    lines=data.text.split("\n").map(x=>x.trim()).filter(x=>x&&alnumCount(x)/x.length>=0.5);
    kept=lines.join(" ").split(/\s+/).filter(Boolean).length;
  }
  let text=lines.join("\n").replace(/\n{3,}/g,"\n\n").trim();
  if(!text&&data.text){
    const raw=data.text.split("\n").map(x=>x.trim()).filter(x=>alnumCount(x)>=3);
    if(raw.length){text=raw.join("\n");kept=raw.join(" ").split(/\s+/).filter(Boolean).length;}
  }
  const kw=["government","india","address","female","male","date","enrolment","enrollment","unique","identification","authority","aadhaar","vid","birth","issue","signature","valid","uidai"];
  const lower=text.toLowerCase(),kwHits=kw.filter(k=>lower.includes(k)).length;
  return {text,score:score-garbage*15+kwHits*250,meanConf:kept?confSum/kept:0,kept,garbage,kwHits};
}
// Any-language OCR: user language select chestadu, aa language pack
// first time download ayyi cache avuthundi. Anni languages okkasari load
// chesthe chala slow / accuracy tagguthundi, anduke group select.
function ocrSelectedLangs(id){const s=$(id);return (s&&s.value)||"eng+tel";}
const ocrWorkerPromises={};let ocrProgressLabel="";
function getOcrWorker(Tesseract,langs){
  if(!Tesseract.createWorker)return Promise.resolve(null);
  langs=langs||"eng+tel";
  if(!ocrWorkerPromises[langs])ocrWorkerPromises[langs]=Tesseract.createWorker(langs,1,{
    logger:m=>{if(m.status==="recognizing text"&&ocrProgressLabel)
      statusEl.textContent="OCR reading: "+ocrProgressLabel+" "+Math.round((m.progress||0)*100)+"%";}
  }).catch(e=>{delete ocrWorkerPromises[langs];throw e;});
  return ocrWorkerPromises[langs];
}
async function ocrRecognizePsm4(Tesseract,canvas,label,psm,langs){
  ocrProgressLabel=label;
  const worker=await getOcrWorker(Tesseract,langs);
  const image=canvas.toDataURL?canvas.toDataURL("image/jpeg",0.92):canvas;
  const strict=String(psm||"4")==="11";
  if(worker){
    await worker.setParameters({tessedit_pageseg_mode:String(psm||"4"),preserve_interword_spaces:"1",user_defined_dpi:"300"});
    const result=await worker.recognize(image);
    return ocrCleanResult(result.data||{},strict);
  }
  const result=await Tesseract.recognize(image,langs||"eng+tel",{
    tessedit_pageseg_mode:String(psm||"4"),preserve_interword_spaces:"1",user_defined_dpi:"300",
    logger:m=>{if(m.status==="recognizing text")
      statusEl.textContent="OCR reading: "+label+" "+Math.round((m.progress||0)*100)+"%";}
  });
  return ocrCleanResult(result.data||{},strict);
}
function ocrRotateCanvas(src,deg){
  if(!deg)return src;
  const c=document.createElement("canvas");
  const swap=deg===90||deg===270;
  c.width=swap?src.height:src.width;c.height=swap?src.width:src.height;
  const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);
  ctx.translate(c.width/2,c.height/2);ctx.rotate(deg*Math.PI/180);
  ctx.drawImage(src,-src.width/2,-src.height/2);
  return c;
}
async function ocrBestText(Tesseract,canvas,label,langs){
  // 1) Any-direction: quick PSM 11 pass per rotation (document-cropped, 1500px).
  //    Sideways photos score far higher at the correct rotation, so compare all
  //    unless upright is already unmistakably good.
  let best=null,bestDeg=0;
  const quick=async deg=>{
    const r=await ocrRecognizePsm4(Tesseract,
      ocrPreprocessCanvas(ocrRotateCanvas(canvas,deg),true,1500),
      label+(deg?" (rotate "+deg+")":""),"11",langs);
    if(!best||r.score>best.score){best=r;bestDeg=deg;}
    return r;
  };
  statusEl.textContent="OCR reading: "+label+" (direction check chestunna)...";
  const first=await quick(0);
  if(!(first.score>4500&&first.meanConf>=80&&first.kwHits>=1)){
    for(const deg of [90,270,180]){try{await quick(deg);}catch(e){/* next rotation */}}
  }
  // 2) Full-quality passes at the winning rotation; keep the cleanest result.
  const oriented=ocrRotateCanvas(canvas,bestDeg);
  const passes=[
    ()=>ocrRecognizePsm4(Tesseract,ocrPreprocessCanvas(oriented,true,3200),label,"4",langs)
  ];
  if(!best||best.meanConf<85||best.kept<15)
    passes.push(()=>ocrRecognizePsm4(Tesseract,ocrPreprocessCanvas(oriented,false,3200,true),label+" (colour)","4",langs));
  if(!best||best.kept<12)
    passes.push(()=>ocrRecognizePsm4(Tesseract,ocrPreprocessCanvas(oriented,true,3200),label,"11",langs));
  for(const fn of passes){
    try{
      const alt=await fn();
      if(alt.score>best.score)best=alt;
    }catch(e){/* keep quick result */}
  }
  return best?best.text:"";
}
async function pdfTextExtract(file){
  const data=await file.arrayBuffer();
  const pdf=await pdfjsLib.getDocument({data}).promise;
  const pages=[];let needOcr=false;
  for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i);
    const tc=await page.getTextContent();
    const text=pdfPageText(tc.items||[]);
    pages.push({pageNo:i,text});
    if(text.replace(/\s/g,"").length<10)needOcr=true;
  }
  let Tesseract=null;
  if(needOcr){
    statusEl.textContent="Scanned page undi buddie, OCR library loading... (first time internet kavali)";
    Tesseract=await loadTesseract(); // before charging
    for(const pg of pages){
      if(pg.text.replace(/\s/g,"").length>=10)continue;
      statusEl.textContent="Scanned PDF OCR: "+file.name+" page "+pg.pageNo+"/"+pdf.numPages+" ...";
      const canvas=await renderPage(pdf,pg.pageNo,2.6);
      pg.text=await ocrBestText(Tesseract,canvas,file.name+" page "+pg.pageNo,ocrSelectedLangs("opt-pdftext-lang"));
      pg.ocr=true;
    }
  }
  if(pdf.destroy)await pdf.destroy();
  return pages;
}
async function convertPdfToText(){
  const files=[...queues.PDF_TEXT];
  if(!files.length){statusEl.textContent="Choose File first for PDF to Text";return false;}
  for(const file of files){
    statusEl.textContent="PDF to Text: "+file.name+" ...";
    const pages=await pdfTextExtract(file);
    const text=pages.map(pg=>"--- Page "+pg.pageNo+" ---\n"+(pg.text||"")).join("\n\n").trim();
    if(!text.replace(/--- Page \d+ ---/g,"").trim())
      throw new Error(file.name+": PDF lo text kanipinchaledu. Clear PDF try cheyyi, OCR Language correct ga select cheyyi."+NO_CHARGE_MSG);
    await chargeOne("PDF_TEXT"); // 1 point / PDF, after text/OCR success
    const box=$("opt-pdftext-text");
    if(box)box.value=(box.value.trim()?box.value.trim()+"\n\n":"")+"--- "+file.name+" ---\n"+text;
    await downloadBlob(new Blob([text+"\n"],{type:"text/plain;charset=utf-8"}),baseName(file.name)+".txt");
    queues.PDF_TEXT=queues.PDF_TEXT.filter(x=>x!==file);renderLists();
    statusEl.textContent=file.name+": PDF to Text ready buddie — text edit chesi TXT download cheyachu.";
  }
  return true;
}
function downloadPdfText(){
  const box=$("opt-pdftext-text"),text=box?box.value.trim():"";
  if(!text){statusEl.textContent="Mundu PDF to Text convert cheyyi buddie.";return;}
  previewMode="PDF_TEXT";
  downloadBlob(new Blob([text+"\n"],{type:"text/plain;charset=utf-8"}),"pdf-text.txt");
}
// __PDF_BUILDER_START__
// Pure PDF builder (no DOM): pages = [{jpeg:Uint8Array,width,height}] image pixel size.
// One image per A4 page (landscape page for landscape images), fit inside margins, centred.
function buildImagesPdf(pages){
  const enc=new TextEncoder();const chunks=[];let length=0;const offsets=[];
  const push=data=>{const b=typeof data==="string"?enc.encode(data):data;chunks.push(b);length+=b.length;};
  const obj=(num,body)=>{offsets[num]=length;push(num+" 0 obj\n");push(body);push("\nendobj\n");};
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const pageNums=pages.map((_,i)=>3+i*3);
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids ["+pageNums.map(n=>n+" 0 R").join(" ")+"] /Count "+pages.length+" >>");
  pages.forEach((p,i)=>{
    const landscape=p.width>p.height;
    const pageW=p.pageW||(landscape?841.89:595.28),pageH=p.pageH||(landscape?595.28:841.89);
    const margin=(p.margin!==undefined?p.margin:36);
    const scale=Math.min((pageW-margin*2)/p.width,(pageH-margin*2)/p.height);
    const w=(p.width*scale).toFixed(2),h=(p.height*scale).toFixed(2);
    const x=((pageW-w)/2).toFixed(2),y=((pageH-h)/2).toFixed(2);
    const pageNum=pageNums[i],contentNum=pageNum+1,imageNum=pageNum+2;
    obj(pageNum,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pageW+" "+pageH+"] "+
      "/Resources << /XObject << /Im"+i+" "+imageNum+" 0 R >> >> /Contents "+contentNum+" 0 R >>");
    const content="q "+w+" 0 0 "+h+" "+x+" "+y+" cm /Im"+i+" Do Q";
    obj(contentNum,"<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream");
    offsets[imageNum]=length;
    push(imageNum+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+p.width+" /Height "+p.height+
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+p.jpeg.length+" >>\nstream\n");
    push(p.jpeg);push("\nendstream\nendobj\n");
  });
  const total=3+pages.length*3;const xrefAt=length;
  push("xref\n0 "+total+"\n0000000000 65535 f \n");
  for(let n=1;n<total;n++)push(String(offsets[n]).padStart(10,"0")+" 00000 n \n");
  push("trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+xrefAt+"\n%%EOF\n");
  const out=new Uint8Array(length);let at=0;
  for(const c of chunks){out.set(c,at);at+=c.length;}
  return out;
}
// __PDF_BUILDER_END__
async function convertImageToPdf(){
  const files=[...queues.IMG_PDF];
  if(!files.length){statusEl.textContent="Choose File first for Image to PDF";return false;}
  // validate + prepare every image first, so a bad image never eats points
  const pages=[];
  for(const file of files){
    statusEl.textContent="Preparing image: "+file.name+" ...";
    const loaded=await loadImageFile(file);
    try{
      const canvas=imageToCanvas(loaded,4000);
      const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",0.95));
      if(!blob)throw new Error(file.name+": image convert avvaledu");
      pages.push({jpeg:new Uint8Array(await blob.arrayBuffer()),width:canvas.width,height:canvas.height});
    }finally{URL.revokeObjectURL(loaded.url);}
  }
  // 1 point per image: check balance up-front so we never charge for a PDF we cannot finish
  if(me&&me.role!=="admin"&&me.points<files.length)
    throw Object.assign(new Error("Low points: "+files.length+" image(s) ki "+files.length+
      " points kavali, balance "+me.points+". Please add points by contacting Mr. Reddy Garu (77999 03222)"),{status:402});
  for(let i=0;i<files.length;i++)await chargeOne("IMG_PDF");
  const pdfBytes=buildImagesPdf(pages);
  const name=files.length===1?baseName(files[0].name)+".pdf":"images.pdf";
  await downloadBlob(new Blob([pdfBytes],{type:"application/pdf"}),name);
  queues.IMG_PDF=[];renderLists();
  return true;
}
function pdfPageText(items){
  let out="",lastY=null;
  for(const item of items){
    const y=item.transform?item.transform[5]:null;
    if(lastY!==null&&y!==null&&Math.abs(y-lastY)>2&&!out.endsWith("\n"))out+="\n";
    else if(out&&!out.endsWith("\n")&&!out.endsWith(" ")&&item.str&&!item.str.startsWith(" "))out+=" ";
    out+=item.str||"";
    if(item.hasEOL&&!out.endsWith("\n"))out+="\n";
    if(y!==null)lastY=y;
  }
  return out.replace(/[ \t]+\n/g,"\n").trim();
}
// __PDF_DOC_LAYOUT_START__
// PDF to Doc: image separate, text separate kadu buddie. Real .docx lo
// page background image + editable text boxes rendu ade page meeda
// anchored ga untayi — same layout integrated. JPEG/Excel/PDF kuda unnayi.
function pdfDocEscAttr(s){return esc(s).replace(/`/g,"&#96;");}
function pdfDocFontName(L){
  let f=String((L&&L.font)||"Arial").split(",")[0].replace(/['"]/g,"").trim();
  if(!f||/sans-serif/i.test(f))f="Arial";
  if(/^serif$/i.test(f))f="Times New Roman";
  if(/monospace/i.test(f))f="Courier New";
  return f;
}
function pdfDocColorHex(c){
  const m=String(c||"").match(/#([0-9a-fA-F]{6})/);
  return m?m[1].toUpperCase():"111111";
}
const PDFDOC_CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function pdfDocCrc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=PDFDOC_CRC_TABLE[(c^bytes[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function pdfDocZipStore(files){
  const enc=new TextEncoder(),chunks=[],central=[];let offset=0;
  const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>24)&255];
  for(const f of files){
    const name=enc.encode(f.name),crc=pdfDocCrc32(f.data),size=f.data.length;
    const local=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
      u32(crc),u32(size),u32(size),u16(name.length),u16(0)));
    chunks.push(local,name,f.data);
    central.push(new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
      u32(crc),u32(size),u32(size),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset))),name);
    offset+=local.length+name.length+size;
  }
  let centralSize=0;central.forEach(c=>centralSize+=c.length);
  const end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),
    u32(centralSize),u32(offset),u16(0)));
  const out=new Uint8Array(offset+centralSize+end.length);let p=0;
  for(const c of chunks.concat(central,[end])){out.set(c,p);p+=c.length;}
  return out;
}
function pdfDocDataUrlBytes(url){
  const b64=String(url||"").split(",")[1]||"",bin=atob(b64),out=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function pdfDocAnchorPic(relId,pg,id){
  const cx=Math.round(pg.widthPt*12700),cy=Math.round(pg.heightPt*12700);
  return `<w:r><mc:AlternateContent><mc:Choice Requires="wp"><w:drawing>`+
    `<wp:anchor simplePos="0" relativeHeight="${id}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1">`+
    `<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>`+
    `<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>`+
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>`+
    `<wp:docPr id="${id}" name="PageBackground${id}"/><wp:cNvGraphicFramePr/>`+
    `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">`+
    `<pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="page${id}.jpg"/><pic:cNvPicPr/></pic:nvPicPr>`+
    `<pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`+
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`+
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`+
    `</wp:anchor></w:drawing></mc:Choice><mc:Fallback><w:pict>`+
    `<v:shape id="bg${id}" type="#_x0000_t75" style="position:absolute;margin-left:0;margin-top:0;width:${pg.widthPt.toFixed(1)}pt;height:${pg.heightPt.toFixed(1)}pt;z-index:-1;mso-position-horizontal:absolute;mso-position-horizontal-relative:page;mso-position-vertical:absolute;mso-position-vertical-relative:page">`+
    `<v:imagedata r:id="${relId}" o:title=""/></v:shape></w:pict></mc:Fallback></mc:AlternateContent></w:r>`;
}
function pdfDocAnchorText(L,pg,id){
  const xPt=Math.max(0,L.x*pg.widthPt),yPt=Math.max(0,L.y*pg.heightPt);
  const size=Math.max(5,+(L.sizePt||12));
  const wPt=Math.max(10,L.w*pg.widthPt+size*0.6),hPt=Math.max(size*1.3,(L.h||0.02)*pg.heightPt+2);
  const cx=Math.round(wPt*12700),cy=Math.round(hPt*12700);
  const font=esc(pdfDocFontName(L)),color=pdfDocColorHex(L.color);
  const bold=(L.weight||(L.bold?700:400))>=600,rtl=L.dir==="rtl";
  const rPr=`<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/>`+
    (bold?"<w:b/><w:bCs/>":"")+(L.italic?"<w:i/><w:iCs/>":"")+
    `<w:color w:val="${color}"/><w:sz w:val="${Math.round(size*2)}"/><w:szCs w:val="${Math.round(size*2)}"/>`+
    (rtl?"<w:rtl/>":"")+"</w:rPr>";
  const para=`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${Math.round(size*20*1.05)}" w:lineRule="exact"/>`+
    (rtl?"<w:bidi/>":"")+"</w:pPr>"+`<w:r>${rPr}<w:t xml:space="preserve">${esc(L.text)}</w:t></w:r></w:p>`;
  return `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>`+
    `<wp:anchor simplePos="0" relativeHeight="${1000+id}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">`+
    `<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>${Math.round(xPt*12700)}</wp:posOffset></wp:positionH>`+
    `<wp:positionV relativeFrom="page"><wp:posOffset>${Math.round(yPt*12700)}</wp:posOffset></wp:positionV>`+
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>`+
    `<wp:docPr id="${1000+id}" name="TextBox${id}"/><wp:cNvGraphicFramePr/>`+
    `<a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">`+
    `<wps:wsp><wps:cNvSpPr><a:spLocks noChangeAspect="1"/></wps:cNvSpPr>`+
    `<wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`+
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></wps:spPr>`+
    `<wps:style><a:lnRef idx="0"><a:schemeClr val="accent1"/></a:lnRef><a:fillRef idx="0"><a:schemeClr val="accent1"/></a:fillRef>`+
    `<a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="dk1"/></a:fontRef></wps:style>`+
    `<wps:txbx><w:txbxContent>${para}</w:txbxContent></wps:txbx>`+
    `<wps:bodyPr rot="0" vert="horz" wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t" anchorCtr="0"><a:noAutofit/></wps:bodyPr>`+
    `</wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice>`+
    `<mc:Fallback><w:pict><v:shape id="tx${id}" type="#_x0000_t202" style="position:absolute;margin-left:${xPt.toFixed(1)}pt;margin-top:${yPt.toFixed(1)}pt;width:${wPt.toFixed(1)}pt;height:${hPt.toFixed(1)}pt;z-index:${1000+id};mso-position-horizontal:absolute;mso-position-horizontal-relative:page;mso-position-vertical:absolute;mso-position-vertical-relative:page" filled="f" stroked="f">`+
    `<v:textbox inset="0,0,0,0"><w:txbxContent>${para}</w:txbxContent></v:textbox></v:shape></w:pict></mc:Fallback>`+
    `</mc:AlternateContent></w:r>`;
}
function pdfDocWordDocx(pages,title){
  const enc=new TextEncoder(),media=[],rels=[];let shapeId=1;
  const body=pages.map((pg,pi)=>{
    let runs="";
    if(pg.bgDataUrl){
      const relId="rId"+(10+pi);
      media.push({name:"word/media/page"+(pi+1)+".jpg",data:pdfDocDataUrlBytes(pg.bgDataUrl)});
      rels.push(`<Relationship Id="${relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page${pi+1}.jpg"/>`);
      runs+=pdfDocAnchorPic(relId,pg,shapeId++);
    }
    for(const L of (pg.lines||[]))runs+=pdfDocAnchorText(L,pg,shapeId++);
    const brk=pi<pages.length-1?`<w:r><w:br w:type="page"/></w:r>`:"";
    return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>${runs}${brk}</w:p>`;
  }).join("");
  const first=pages[0]||{widthPt:595.28,heightPt:841.89};
  const sect=`<w:sectPr><w:pgSz w:w="${Math.round(first.widthPt*20)}" w:h="${Math.round(first.heightPt*20)}"/>`+
    `<w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>`+
    `<w:cols w:space="0"/><w:docGrid w:linePitch="20"/></w:sectPr>`;
  const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`+
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" `+
    `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" `+
    `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" `+
    `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" `+
    `xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" `+
    `xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" `+
    `xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" `+
    `xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" mc:Ignorable="wps wp">`+
    `<w:body>${body}${sect}</w:body></w:document>`;
  const contentTypes=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`+
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`+
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`+
    `<Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/>`+
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
  const rootRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`+
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`+
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
  const docRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`+
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`;
  return pdfDocZipStore([
    {name:"[Content_Types].xml",data:enc.encode(contentTypes)},
    {name:"_rels/.rels",data:enc.encode(rootRels)},
    {name:"word/document.xml",data:enc.encode(documentXml)},
    {name:"word/_rels/document.xml.rels",data:enc.encode(docRels)}
  ].concat(media));
}
function pdfDocExcelHtml(pages,title){
  const body=pages.map((pg,pi)=>{
    const rows=[];
    for(const L of (pg.lines||[]).slice().sort((a,b)=>(a.baseline-b.baseline)||(a.x-b.x))){
      let row=rows.find(r=>Math.abs(r.baseline-L.baseline)<=Math.max(0.006,(L.h||0.02)*0.55));
      if(!row){row={baseline:L.baseline,cells:[]};rows.push(row);}
      row.cells.push(L);
    }
    rows.sort((a,b)=>a.baseline-b.baseline);
    const colStarts=[];
    rows.forEach(r=>r.cells.forEach(L=>{
      if(!colStarts.some(x=>Math.abs(x-L.x)<0.035))colStarts.push(L.x);
    }));
    colStarts.sort((a,b)=>a-b);
    const trs=rows.map(r=>{
      const cells=new Array(Math.max(1,colStarts.length)).fill("");
      r.cells.slice().sort((a,b)=>a.x-b.x).forEach(L=>{
        let ci=0,bd=9;colStarts.forEach((x,i)=>{const d=Math.abs(x-L.x);if(d<bd){bd=d;ci=i;}});
        const size=Math.max(8,+(L.sizePt||11)).toFixed(1);
        cells[ci]+=(cells[ci]?" ":"")+`<span dir="${L.dir==="rtl"?"rtl":"ltr"}" style="font-family:${pdfDocEscAttr(L.font||"Arial")};font-size:${size}pt;font-weight:${L.weight||(L.bold?700:400)};font-style:${L.italic?"italic":"normal"};color:${pdfDocEscAttr(L.color||"#111111")}">${esc(L.text)}</span>`;
      });
      return "<tr>"+cells.map(c=>`<td style="vertical-align:top;white-space:nowrap;border:1px solid #cccccc;padding:3px 6px;">${c}</td>`).join("")+"</tr>";
    }).join("");
    return `<h2>Page ${pi+1}</h2><table style="border-collapse:collapse;">${trs||"<tr><td></td></tr>"}</table>`;
  }).join("<br>");
  return `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:x='urn:schemas-microsoft-com:office:excel'>`+
    `<head><meta charset='utf-8'><title>${esc(title||"PDF Excel")}</title></head><body>${body}</body></html>`;
}
// __PDF_DOC_LAYOUT_END__
async function pdfDocOcrLines(canvas,langs){
  const Tesseract=await loadTesseract();
  const worker=await getOcrWorker(Tesseract,langs);
  let best=null;
  for(const deg of[0,90,270,180]){
    const rotated=ocrRotateCanvas(canvas,deg);
    const prep=ocrEditScanCanvas(rotated);
    ocrProgressLabel="PDF to Doc scan"+(deg?" rotate "+deg:"");
    let data;
    if(worker){
      await worker.setParameters({tessedit_pageseg_mode:"4",preserve_interword_spaces:"1",user_defined_dpi:"300"});
      data=(await worker.recognize(prep.canvas.toDataURL("image/jpeg",0.92))).data||{};
    }else{
      data=(await Tesseract.recognize(prep.canvas.toDataURL("image/jpeg",0.92),langs,
        {tessedit_pageseg_mode:"4",preserve_interword_spaces:"1",user_defined_dpi:"300"})).data||{};
    }
    const clean=ocrCleanResult(data,false);
    const lines=ocrEditWordsToLines(data,deg,prep.scale,canvas.width,canvas.height);
    if(!best||clean.score>best.clean.score)best={clean,lines};
    if(deg===0&&clean.kept>=8&&clean.meanConf>=75&&lines.length>=2)break;
    if(best.lines.length&&best.clean.meanConf>=82)break;
  }
  const lines=best?best.lines:[];
  lines.forEach(ln=>ocrEditEstimateScanStyle(canvas,ln));
  return lines;
}
async function pdfDocParse(file,needText){
  const data=await file.arrayBuffer();
  const pdf=await pdfjsLib.getDocument({data}).promise;
  const pages=[];
  for(let i=1;i<=pdf.numPages;i++){
    statusEl.textContent="PDF to Doc layout read: "+file.name+" page "+i+"/"+pdf.numPages+" ...";
    const page=await pdf.getPage(i);
    const vp1=page.getViewport({scale:1});
    const canvas=await renderPage(pdf,i,2.2);
    let lines=[];
    if(needText){
      try{
        const tc=await page.getTextContent();
        const fontMap={};
        for(const fn of [...new Set((tc.items||[]).map(it=>it.fontName).filter(Boolean))]){
          try{const f=(page.commonObjs&&page.commonObjs.has(fn)&&page.commonObjs.get(fn))||(page.objs&&page.objs.has(fn)&&page.objs.get(fn));
            if(f)fontMap[fn]={name:f.name||"",loadedName:f.loadedName||"",fallbackName:f.fallbackName||"",bold:!!f.bold,italic:!!f.italic,black:!!f.black};
          }catch(e){}
        }
        const scale=canvas.width/vp1.width;
        const vp=page.getViewport({scale});
        lines=ocrEditGroupTextItems(tc.items||[],tc.styles||{},vp.transform,scale,canvas.width,canvas.height,fontMap);
        lines.forEach(ln=>ocrEditSampleLineColours(canvas,ln));
      }catch(e){lines=[];}
      if(!lines.length){
        statusEl.textContent="Scanned PDF page "+i+" OCR layout read chestunna buddie...";
        lines=await pdfDocOcrLines(canvas,ocrSelectedLangs("opt-pdfdoc-lang"));
      }
    }
    // Background: images/tables/lines/colours preserve, editable text
    // duplicate avvakunda text area matrame bg colour tho cover.
    const bg=document.createElement("canvas");bg.width=canvas.width;bg.height=canvas.height;
    const bx=bg.getContext("2d");bx.drawImage(canvas,0,0);
    for(const L of lines){
      bx.fillStyle=L.bg||"#ffffff";
      bx.fillRect(Math.max(0,L.x*bg.width-2),Math.max(0,L.y*bg.height-1),
        Math.min(bg.width,L.w*bg.width+4),Math.min(bg.height,L.h*bg.height+2));
    }
    pages.push({pageNo:i,widthPt:vp1.width,heightPt:vp1.height,canvas,bgDataUrl:bg.toDataURL("image/jpeg",0.92),lines});
  }
  if(pdf.destroy)await pdf.destroy();
  return pages;
}
async function convertPdfToDocument(){
  const files=[...queues.PDF_DOC];
  if(!files.length){statusEl.textContent="Choose File first for PDF to Document";return false;}
  const outSel=$("opt-pdfdoc-output");
  const output=(outSel&&outSel.value)||"word";
  const want={word:output==="word"||output==="all",jpeg:output==="jpeg"||output==="all",
    excel:output==="excel"||output==="all",pdf:output==="pdf"||output==="all"};
  for(const file of files){
    const pages=await pdfDocParse(file,want.word||want.excel);
    if((want.word||want.excel)&&!pages.some(pg=>pg.lines.length))
      throw new Error(file.name+": PDF lo editable text kanipinchaledu. OCR Language correct ga select chesi clear PDF try cheyyi."+NO_CHARGE_MSG);
    const base=baseName(file.name),downloads=[];
    if(want.word)downloads.push({blob:new Blob([pdfDocWordDocx(pages,base)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),name:base+"_layout.docx"});
    if(want.excel)downloads.push({blob:new Blob(["\ufeff"+pdfDocExcelHtml(pages,base)],{type:"application/vnd.ms-excel"}),name:base+"_layout.xls"});
    if(want.jpeg){
      for(const pg of pages){
        const blob=await canvasJpegBlob(pg.canvas,0.95);
        if(!blob)throw new Error(file.name+": JPEG generate avvaledu."+NO_CHARGE_MSG);
        downloads.push({blob,name:base+(pages.length>1?"_page"+pg.pageNo:"")+".jpg"});
      }
    }
    if(want.pdf){
      const pdfPages=[];
      for(const pg of pages){
        const blob=await canvasJpegBlob(pg.canvas,0.95);
        pdfPages.push({jpeg:new Uint8Array(await blob.arrayBuffer()),width:pg.canvas.width,height:pg.canvas.height,
          pageW:pg.widthPt,pageH:pg.heightPt,margin:0});
      }
      downloads.push({blob:new Blob([buildImagesPdf(pdfPages)],{type:"application/pdf"}),name:base+"_layout.pdf"});
    }
    await chargeOne("PDF_DOC"); // 1 point / PDF, outputs ready ayyaka matrame
    for(const d of downloads)await downloadBlob(d.blob,d.name);
    queues.PDF_DOC=queues.PDF_DOC.filter(x=>x!==file);renderLists();
    statusEl.textContent=file.name+": PDF to Doc ready buddie — same layout, editable text, tables/images preserve.";
  }
  return true;
}
// DL A4 PDF (29 Dec 2026): front left / back right side-by-side on one
// portrait A4 page, 86x54mm print size (1016x638 on A4 canvas), 2mm gap with cut border,
// same layout as Senior/CGHS/EHS/PM-JAY A4. Front/back JPGs alage untayi.
async function dlSideBySideA4Pdf(cards){
  const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
  const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
  const cw=1016,ch=638,gap=24 /* 86x54mm print, 2mm gap @A4 2480px */,cy=300;
  const shown=cards.slice(0,2);
  const cx=(2480-(shown.length>1?cw*2+gap:cw))/2;
  ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
  shown.forEach((card,i)=>ax.drawImage(card,cx+i*(cw+gap),cy,cw,ch));
  ax.strokeStyle="#999";ax.lineWidth=2;
  shown.forEach((card,i)=>ax.strokeRect(cx+i*(cw+gap),cy,cw,ch));
  const blob=await canvasJpegBlob(a4,0.95);
  if(!blob)throw new Error("DL A4 PDF generate avvaledu. Points deduct avvaledu.");
  return buildImagesPdf([{jpeg:new Uint8Array(await blob.arrayBuffer()),
    width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
}
async function convertMode(mode){
  previewMode=mode;
  if(mode==="PDF_TEXT")return convertPdfToText();
  if(mode==="IMG_PDF")return convertImageToPdf();
  if(mode==="PDF_DOC")return convertPdfToDocument();
  if(mode==="PASSPORT")return convertPassport();
  if(mode==="RESIZE")return convertResize();
  if(mode==="IMG_COMPRESS")return convertImgCompress();
  if(mode==="PDF_COMPRESS")return convertPdfCompress();
  if(mode==="PDF_MERGE")return convertPdfMerge();
  if(mode==="PDF_SPLIT")return convertPdfSplit();
  if(mode==="PDF_PAGES")return convertPdfPages();
  if(mode==="PDF_CROP")return convertPdfCrop();
  if(mode==="IMG_FORMAT")return convertImgFormat();
  if(mode==="OCR_EDITOR")return convertOcrEditor();
  if(mode==="PAN")return convertPan();
  if(mode==="AADHAAR")return convertAadhaar();
  if(mode==="SENIOR")return convertSenior();
  if(mode==="CGHS")return convertCghs();
  if(mode==="EHS")return convertEhs();
  if(mode==="PMJAY")return convertPmjay();
  if(CP_CARDS[mode])return convertCardPhoto(mode);
  if(mode==="RCAUTO")return convertRcAuto();
  if(mode==="QR")return convertQr();
  if(mode==="AGE")return calcAge();
  const files=[...queues[mode]];
  if(!files.length){statusEl.textContent="Choose File first for "+mode;return false;}
  for(const file of files){
    statusEl.textContent="Converting "+mode+": "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate PDF before charging
    let parts=[];
    if(mode==="DL"||mode==="RC"){
      const pages=Math.min(2,pdf.numPages);
      for(let i=1;i<=pages;i++){
        const c=await renderPage(pdf,i,6);
        parts.push((mode==="RC"&&i===2)?transportBack(c):trimWhite(c,0));
      }
    }else{
      const c=await renderPage(pdf,1,4);let coords;
      if(mode==="RC2")coords=[[0,0,c.width*0.215,c.height*0.19],[c.width*0.498,0,c.width*0.715,c.height*0.19]];
      else if(mode==="RC3")coords=[[c.width*0.115,c.height*0.091,c.width*0.876,c.height*0.452],[c.width*0.115,c.height*0.482,c.width*0.876,c.height*0.843]];
      else if(mode==="RC4")coords=[[c.width*0.065,c.height*0.079,c.width*0.477,c.height*0.263],[c.width*0.522,c.height*0.079,c.width*0.934,c.height*0.263]];
      else if(mode==="ABHA")coords=[[c.width*0.02,c.height*0.02,c.width*0.98,c.height*0.49],[c.width*0.02,c.height*0.51,c.width*0.98,c.height*0.98]];
      else coords=[[c.width*0.05,c.height*0.11,c.width*0.47,c.height*0.30],[c.width*0.545,c.height*0.11,c.width*0.965,c.height*0.30]];
      parts=coords.map(b=>cropCanvas(c,b[0],b[1],b[2],b[3]));
    }
    const cards=parts.map(toCard);
    // DL: front/back JPGs tho patu side-by-side A4 PDF kuda (generate before charging)
    const dlA4=(mode==="DL")?await dlSideBySideA4Pdf(cards):null;
    await chargeOne(mode); // 1 point per document, after successful generation
    const base=file.name.replace(/\.pdf$/i,"");
    for(let i=0;i<cards.length;i++)
      await downloadCanvas(cards[i],base+(i===0?"_front.jpg":"_back.jpg"));
    if(dlA4)await downloadBlob(new Blob([dlA4],{type:"application/pdf"}),base+"_DL_A4.pdf");
    if(pdf.destroy)await pdf.destroy();
    queues[mode]=queues[mode].filter(x=>x!==file);renderLists();
  }
  return true;
}
// ---- RC Auto Detect (28 Dec 2026): one upload, PDF type auto-detected ----
// Types: RC = Form 23 paper (front top / back bottom, 1 page) OR Transport
// (2 pages, front page 1 / back page 2); RC2 = landscape side-by-side;
// RC3 = single page front top / back bottom; RC4 = portrait side-by-side top.
const RC_AUTO_LABELS={RC:"RC",RC_TRANSPORT:"Transport RC",RC2:"RC Side by Side",
  RC3:"RC Single Page Type",RC4:"RC Side by Side Type Two"};
async function detectRcType(pdf){
  if(pdf.numPages>=2)return "RC_TRANSPORT";
  const page=await pdf.getPage(1);
  const vp=page.getViewport({scale:1});
  if(vp.width>vp.height)return "RC2"; // landscape A4, front left / back right
  let items=[];
  try{items=(await page.getTextContent()).items||[];}catch(e){}
  const norm=s=>String(s||"").toLowerCase().replace(/\s+/g," ");
  const allText=norm(items.map(i=>i.str).join(" "));
  if(items.length>=10){
    if(allText.includes("certificate of registration(form 23)")||
       (allText.includes("government of")&&!allText.includes("indian union")))
      return "RC"; // Form 23 paper RC
    for(const it of items){
      if(!/vehicle\s*class/i.test(it.str||"")||!it.transform)continue;
      const x=it.transform[4]/vp.width;
      const yTop=1-(it.transform[5]+(it.height||0))/vp.height;
      if(x>0.5&&yTop<0.35)return "RC4"; // back card right side, top band
      if(yTop>0.4)return "RC3"; // back card below front
    }
  }
  // Scanned / no-text fallback: ink layout of a small render
  const c=await renderPage(pdf,1,1.5);
  const ctx=c.getContext("2d");
  const d=ctx.getImageData(0,0,c.width,c.height).data;
  const inkIn=(x1,y1,x2,y2)=>{
    let ink=0,total=0;
    const xa=Math.round(c.width*x1),xb=Math.round(c.width*x2);
    const ya=Math.round(c.height*y1),yb=Math.round(c.height*y2);
    for(let y=ya;y<yb;y+=2)for(let x=xa;x<xb;x+=2){
      const i=(y*c.width+x)*4;total++;
      if(d[i]<210||d[i+1]<210||d[i+2]<210)ink++;
    }
    return total?ink/total:0;
  };
  let minX=c.width,maxX=-1;
  for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){
    const i=(y*c.width+x)*4;
    if(d[i]<210||d[i+1]<210||d[i+2]<210){if(x<minX)minX=x;if(x>maxX)maxX=x;}
  }
  const topRight=inkIn(0.52,0.05,0.94,0.28),bottom=inkIn(0.05,0.45,0.95,0.88);
  if(topRight>0.02&&bottom<0.005)return "RC4";
  if(bottom>0.02){
    const inkW=maxX>=0?(maxX-minX)/c.width:1,inkL=maxX>=0?minX/c.width:0;
    return (inkW<0.68&&inkL>0.15)?"RC":"RC3"; // Form 23 boxes are narrower
  }
  return null;
}
async function convertRcAuto(){
  previewMode="RCAUTO";
  const files=[...queues.RCAUTO];
  if(!files.length){statusEl.textContent="Choose File first for RC Auto Detect";return false;}
  let lastLabel="";
  for(const file of files){
    statusEl.textContent="RC type detect chestunnanu: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    const type=await detectRcType(pdf);
    if(!type){
      if(pdf.destroy)await pdf.destroy();
      throw new Error(file.name+": RC type detect avvaledu buddie. Kindha unna old RC converters lo okati try cheyyi. Points deduct avvaledu.");
    }
    lastLabel=RC_AUTO_LABELS[type];
    statusEl.textContent="Detected: "+lastLabel+" — converting "+file.name+" ...";
    let parts=[];
    if(type==="RC_TRANSPORT"){
      for(let i=1;i<=2;i++){
        const c=await renderPage(pdf,i,6);
        parts.push(i===2?transportBack(c):trimWhite(c,0));
      }
    }else if(type==="RC"){
      const c=await renderPage(pdf,1,6);
      parts=[[0.175,0.085,0.772,0.353],[0.175,0.392,0.772,0.597]]
        .map(b=>cropCanvas(c,c.width*b[0],c.height*b[1],c.width*b[2],c.height*b[3]));
    }else{
      const c=await renderPage(pdf,1,4);let coords;
      if(type==="RC2")coords=[[0,0,c.width*0.215,c.height*0.19],[c.width*0.498,0,c.width*0.715,c.height*0.19]];
      else if(type==="RC3")coords=[[c.width*0.115,c.height*0.091,c.width*0.876,c.height*0.452],[c.width*0.115,c.height*0.482,c.width*0.876,c.height*0.843]];
      else coords=[[c.width*0.065,c.height*0.079,c.width*0.477,c.height*0.263],[c.width*0.522,c.height*0.079,c.width*0.934,c.height*0.263]];
      parts=coords.map(b=>cropCanvas(c,b[0],b[1],b[2],b[3]));
    }
    const cards=parts.map(toCard); // generate fully BEFORE charging
    await chargeOne("RCAUTO"); // 1 point per PDF, only after successful generation
    const base=file.name.replace(/\.pdf$/i,"");
    for(let i=0;i<cards.length;i++)
      await downloadCanvas(cards[i],base+(i===0?"_front.jpg":"_back.jpg"));
    if(pdf.destroy)await pdf.destroy();
    queues.RCAUTO=queues.RCAUTO.filter(x=>x!==file);renderLists();
  }
  return "Done! Detected: "+lastLabel;
}
async function convertOne(mode){
  if(busy)return;busy=true;
  try{const ok=await convertMode(mode);if(ok)statusEl.textContent=(typeof ok==="string")?ok:"Done! "+mode;}
  catch(e){console.error(e);statusEl.textContent=friendlyError(e);if(e.status===402)alert(e.message);}
  busy=false;
}
async function convertAll(){
  if(busy)return;
  // Image to Print separate cards: ready unna cards anni convert avuthayi,
  // Front/Back okkate upload chesina incomplete card skip avuthundi.
  const cpReady=Object.keys(CP_CARDS).filter(m=>
    CP_CARDS[m].slots.every(([slot])=>cardPhoto[slot]));
  const cpIncomplete=Object.keys(CP_CARDS).filter(m=>
    !cpReady.includes(m)&&CP_CARDS[m].slots.some(([slot])=>cardPhoto[slot]));
  const hasQueue=MODES.some(([m])=>queues[m].length);
  if(!hasQueue&&!cpReady.length){
    const msg=cpIncomplete.length
      ?"Front + Back rendu upload cheyyi buddie, appude Convert All work avuthundi."
      :"Choose File first";
    statusEl.textContent=msg;alert(msg);return;
  }
  busy=true;
  try{
    for(const [m] of MODES){if(queues[m].length)await convertMode(m);}
    for(const m of cpReady)await convertMode(m);
    statusEl.textContent="Done! All conversions"+
      (cpIncomplete.length?" ("+cpIncomplete.map(m=>MODE_LABELS[m]).join(", ")+
        " incomplete — skip chesanu)":"");
  }catch(e){console.error(e);statusEl.textContent=friendlyError(e);
    if(e.status===402)alert(e.message);}
  busy=false;
}

// ---- ALL new converters (25 Dec 2026): Passport, Resize, PDF Compress/Merge/Split,
// PAN, Aadhaar PVC, Image Compress, QR Generator, Age Calculator (FREE) ----
function extraControls(m){
  const inp='style="width:90%;padding:9px;margin:4px;font-size:15px;border-radius:10px;border:1px solid #aaa"';
  const num='style="width:70px;padding:8px;margin:3px;font-size:15px;border-radius:10px;border:1px solid #aaa"';
  if(m==="PASSPORT")return `<div id="passport-crop-wrap"></div><select id="opt-passport-sheet" ${inp}><option value="4x6">4x6 sheet</option><option value="a4">A4 sheet</option><option value="single">Single passport photo</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Copies</label><select id="opt-passport-copies" ${inp}><option value="6">6 copies</option><option value="8" selected>8 copies</option><option value="12">12 copies</option><option value="16">16 copies</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Background</label><select id="opt-passport-bg" ${inp}><option value="original" selected>Original background</option><option value="#ffffff">White background</option><option value="#1e6fd9">Blue background</option><option value="#c8102e">Red background</option><option value="#d9d9d9">Light grey background</option><option value="transparent">Remove background — Transparent PNG (single photo)</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Brightness</label><select id="opt-passport-enhance" ${inp}><option value="original" selected>Original brightness</option><option value="auto">Auto brightness / contrast</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Name + Date Strip</label><select id="opt-passport-strip" ${inp}><option value="no" selected>No strip</option><option value="yes">Name + Date strip add cheyyi</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Cut Border</label><select id="opt-passport-border" ${inp}><option value="yes" selected>Cut border include</option><option value="no">No border</option></select>`+
    `<input id="opt-passport-name" placeholder="Name (strip kosam)" ${inp}><input id="opt-passport-date" type="date" ${inp}>`+
    `<div style="font-size:12px;margin:2px">Full photo upload cheyyi: passport size crop area fixed ga vastundi, drag chesi side / kinda / any direction move cheyyi — output aa crop eh 413×531 passport photo avuthundi. AI background change: person ni detect chesi background marchutundi. Anni options lo image matrame download avuthundi, PDF ledu. Remove background select chesthe single photo transparent PNG download avuthundi (sheet/copies/strip apply avvavu). First time internet kavali; internet lekapothe plain background auto remove avuthundi.</div>`;
  if(m==="RESIZE")return `<select id="opt-resize-preset" ${inp}><option value="passport">Passport 413x531, 50KB</option><option value="photo">Photo 200x230, 50KB</option><option value="signature">Signature 140x60, 20KB</option><option value="ssc_photo">SSC Photo 413x531, 50KB</option><option value="ssc_sign">SSC Signature 472x236, 20KB</option><option value="upsc_photo">UPSC Photo 350x350, 300KB</option><option value="bank_photo">Bank/IBPS Photo 200x230, 50KB</option><option value="bank_sign">Bank/IBPS Signature 140x60, 20KB</option><option value="custom">Custom size / KB</option></select><br>`+
    `<label style="font-size:14px;font-weight:bold">Background / Signature</label><select id="opt-resize-whiten" ${inp}><option value="no" selected>Original background</option><option value="yes">White background (signature)</option><option value="blue">Blue ball-pen sharp thin + Transparent PNG + White (signature)</option><option value="remove_sig">Remove background — Transparent PNG (signature, original colour)</option><option value="remove_photo">Remove background — Transparent PNG (photo / image)</option></select>`+
    `<input id="opt-resize-w" type="number" placeholder="Width" ${num}><input id="opt-resize-h" type="number" placeholder="Height" ${num}><input id="opt-resize-kb" type="number" placeholder="Max KB" ${num}>`;
  if(m==="PDF_COMPRESS")return `<select id="opt-pdfcompress-q" ${inp}><option value="medium">Medium size (best)</option><option value="high">High clarity</option><option value="small">Smallest size</option></select>`;
  if(m==="PDF_MERGE")return `<div id="pdfprev-PDF_MERGE"></div><div style="font-size:12px;margin:2px">Files add cheyyi: page preview vastundi, preview meeda click chesthe full page open avuthundi, andulo edit chesi Convert cheyyi. First time internet kavali.</div>`;
  if(m==="PDF_SPLIT")return `<div id="pdfprev-PDF_SPLIT"></div><select id="opt-pdfsplit-type" ${inp}><option value="pdf">Separate PDF per page</option><option value="jpg">JPG image per page</option></select>`;
  if(m==="AADHAAR")return `<span class="pw-wrap" style="width:90%;margin:4px auto"><input id="opt-aadhaar-pw" type="password" placeholder="PDF password (CAPS + numbers, e.g. ABCD1990)" autocapitalize="characters" autocomplete="off" oninput="aadhaarPwInput(this)" style="width:100%;text-transform:uppercase"><button type="button" class="pw-toggle" onclick="togglePw('opt-aadhaar-pw',this)">👁 Show</button></span><br>`+
    `<label style="font-size:14px;font-weight:bold">Show Phone No.</label><select id="opt-aadhaar-showphone" ${inp}><option value="yes" selected>Yes</option><option value="no">No</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Design Type</label><select id="opt-aadhaar-design" ${inp}><option value="new" selected>New Design</option><option value="old">Old Design</option></select>`+
    `<label style="font-size:14px;font-weight:bold">Card Quality</label><select id="opt-aadhaar-quality" ${inp}><option value="normal">Normal</option><option value="good" selected>Good (Recommended)</option><option value="high">High (HD)</option><option value="super">Super (Ultra HD)</option></select>`;
  if(m==="PDF_CROP")return `<div id="pdfprev-PDF_CROP"></div><div style="font-size:12px;margin:2px">PDF add cheyyi: page preview meeda click chesthe full page open avuthundi, andulo crop area drag/resize cheyyi. First time internet kavali.</div>`;
  if(m==="PDF_PAGES")return `<div id="pdfprev-PDF_PAGES"></div><select id="opt-pdfpages-action" ${inp}><option value="rotate90">Rotate 90°</option><option value="rotate180">Rotate 180°</option><option value="rotate270">Rotate 270°</option><option value="delete">Delete pages</option></select>`+
    `<input id="opt-pdfpages-pages" placeholder="Pages e.g. 1,3-5 (rotate ki blank = all pages)" ${inp}>`+
    `<div style="font-size:12px;margin:2px">Delete ki page numbers ivvandi. First time internet kavali.</div>`;
  if(m==="PDF_TEXT")return ocrLangSelect("opt-pdftext-lang",inp)+`<textarea id="opt-pdftext-text" rows="10" placeholder="PDF text ikkada vastundi. Scanned PDF ayithe OCR text vastundi. Edit chesi TXT download cheyyi." style="width:92%;margin:4px;font-size:15px;border-radius:10px;border:1px solid #aaa"></textarea><div><button type="button" class="choose" onclick="downloadPdfText()">Download TXT</button></div><div style="font-size:12px;margin:2px">PDF upload cheyyi buddie: text unna PDF direct text, scanned PDF OCR text — any language.</div>`;
  if(m==="PDF_DOC")return `<label style="font-size:14px;font-weight:bold">Output Format</label><select id="opt-pdfdoc-output" ${inp}><option value="word" selected>Editable Word (.docx) — same layout</option><option value="jpeg">JPEG image (page wise)</option><option value="excel">Excel (.xls) — table layout</option><option value="pdf">PDF — same layout</option><option value="all">All — Word + JPEG + Excel + PDF</option></select>`+ocrLangSelect("opt-pdfdoc-lang",inp)+`<div style="font-size:12px;margin:2px">PDF upload chesthe same layout tho editable Word vastundi buddie — text ade place/font/size/style lo edit cheyachu, tables/images/colours preserve avuthayi. Text extract matrame kadu. Scanned PDF ki OCR Language select cheyyi.</div>`;
  if(m==="OCR_EDITOR")return ocrLangSelect("opt-ocreditor-lang",inp)+`<div style="font-size:12px;margin:2px">PDF or image upload cheyyi: document preview vastundi. PDF loni original text line click chesi, scanned PDF / image ayithe Scan Text Edit (OCR) chesi line click chesi ade font/style/size/colour tho edit cheyyi — any language/script (Telugu, Hindi, Kannada, Tamil, Urdu, Arabic, Chinese, anni). Add Text, image, white cover, draw kuda unnayi. Convert OCR chesaka edited document PDF / JPEG / Word download cheyyi. OCR first time internet kavali.</div>`+
    `<div id="ocredit-wrap"></div>`+
    `<textarea id="opt-ocreditor-text" rows="10" placeholder="OCR text ikkada vastundi. Edit chesi download cheyyi." style="width:92%;margin:4px;font-size:15px;border-radius:10px;border:1px solid #aaa"></textarea>`+
    `<div><button type="button" class="choose" onclick="downloadOcrEditor('pdf')">Download PDF</button>`+
    `<button type="button" class="choose" onclick="downloadOcrEditor('jpeg')">Download JPEG</button>`+
    `<button type="button" class="choose" onclick="downloadOcrEditor('doc')">Download Word</button>`+
    `<button type="button" class="choose" onclick="downloadOcrEditor('txt')">Download TXT</button></div>`;
  if(m==="IMG_FORMAT")return `<select id="opt-imgformat-type" ${inp}><option value="jpg">Convert to JPG</option><option value="jpeg">Convert to JPEG</option><option value="png">Convert to PNG</option><option value="webp">Convert to WebP</option><option value="png_remove">Remove Background + PNG (Transparent)</option></select>`+
    `<div style="font-size:12px;margin:2px">Remove Background: photo/image background teesesi transparent PNG download avuthundi. Person photo ki AI first time internet kavali; plain background internet lekunda kuda remove avuthundi.</div>`;
  if(m==="IMG_COMPRESS")return `<input id="opt-imgcompress-kb" type="number" value="100" placeholder="Target KB" ${inp}>`;
  if(CP_CARDS[m]){
    const kind=CP_CARDS[m].kind;
    const ai=(kind==="ocr")?"":
      `<label style="font-size:14px;font-weight:bold">AI Detection / Enhance (Built-in Offline AI)</label>`+
      `<select id="opt-cardphoto-ai-${m}" ${inp}><option value="on" selected>AI On — Offline, internet avasaram ledu</option><option value="off">AI Off (Normal detection)</option></select>`;
    const orient=(kind!=="fullpage")?"":
      `<label style="font-size:14px;font-weight:bold">Page Orientation</label>`+
      `<select id="opt-cardphoto-full-orient" ${inp}><option value="portrait" selected>Portrait A4 (Default)</option><option value="landscape">Landscape A4</option></select>`;
    const uploads=CP_CARDS[m].slots.map(([slot,label],i)=>
      `<button type="button" class="${i?"add":"choose"}" onclick="pickCardPhoto('${slot}')">Upload ${kind==="ocr"?"Image for Text":kind==="single"?"Single Image":label+" Photo"}</button>`).join("");
    const previews=CP_CARDS[m].slots.map(([slot])=>`<div id="cardphoto-${slot}"></div>`).join("");
    const ocrBox=(kind!=="ocr")?"":ocrLangSelect("opt-cardphoto-ocr-lang",inp)+
      `<textarea id="opt-cardphoto-ocr-text" rows="10" placeholder="OCR text ikkada vastundi. Edit chesi download cheyyi." style="width:92%;margin:4px;font-size:15px;border-radius:10px;border:1px solid #aaa"></textarea>`+
      `<div><button type="button" class="choose" onclick="downloadOcrEditor('txt','opt-cardphoto-ocr-text')">Download TXT</button>`+
      `<button type="button" class="choose" onclick="downloadOcrEditor('doc','opt-cardphoto-ocr-text')">Download DOC</button>`+
      `<button type="button" class="choose" onclick="downloadOcrEditor('pdf','opt-cardphoto-ocr-text')">Download PDF</button></div>`;
    const help={
      frontback:"Any card photo front + back separate ga upload cheyyi: auto crop + align + print enhance. Full image preview lo corners / edges drag chesi adjust cheyachu, magnifier vastundi. Rotate Left/Right + fine angle kuda undi. Output PDF matrame: Front + Back side-by-side okka A4 PDF page lo. Separate images download avvavu.",
      single:"Single image A4 paper preview lo vastundi — image drag chesi move cheyyi, corners / sides drag chesi paper lo entha size kavalo set cheyyi. Portrait A4 preview, output exact ga A4 PDF matrame. Separate image download avvadu.",
      fullpage:"Front + Back side-by-side okka A4 page lone: Front left, Back right. Page Orientation default Portrait A4; kavali ante Landscape A4 select cheyyi. Upload cheyyagane direct full image preview vastundi — andulo corners / edges drag chesi crop cheyyi, separate Crop Corners step ledu. Output 1-page A4 PDF matrame, separate images levu.",
      ocr:"Photo upload cheyyi, any direction auto detect, Any language text edit chesi TXT/DOC/PDF download cheyachu (first time internet kavali)."
    }[kind];
    return ai+orient+`<div>${uploads}</div>`+previews+ocrBox+
      `<div style="font-size:12px;margin:2px">${help} AI built-in offline — internet lekunda work avuthundi.</div>`;
  }
  if(m==="QR")return `<input id="opt-qr-text" placeholder="Text / UPI ID / link" ${inp}><br><input id="opt-qr-name" placeholder="Name (UPI, optional)" ${inp}><br><input id="opt-qr-amount" type="number" placeholder="Amount Rs (optional)" ${inp}><div id="qrResult"></div>`;
  if(m==="AGE")return `<input id="opt-age-dob" type="date" ${inp}><div id="ageResult" style="font-weight:bold;margin:6px"></div>`;
  return "";
}
const fmtKB=b=>b>=1048576?(b/1048576).toFixed(2)+" MB":Math.max(1,Math.round(b/1024))+" KB";
async function canvasJpegBlob(c,q){return await new Promise(r=>c.toBlob(r,"image/jpeg",q));}
// Encode canvas as JPEG under targetKB: quality search first (clarity), then gentle downscale.
async function jpegUnderKB(canvas,targetKB){
  let c=canvas;
  for(let attempt=0;attempt<8;attempt++){
    let lo=0.35,hi=0.98,best=null;
    for(let i=0;i<9;i++){const q=(lo+hi)/2;const b=await canvasJpegBlob(c,q);
      if(b&&b.size<=targetKB*1024){best=b;lo=q;}else hi=q;}
    if(best)return{blob:best,canvas:c};
    const s=0.85,nc=document.createElement("canvas");
    nc.width=Math.max(20,Math.round(c.width*s));nc.height=Math.max(20,Math.round(c.height*s));
    const x=nc.getContext("2d");x.fillStyle="white";x.fillRect(0,0,nc.width,nc.height);
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(c,0,0,nc.width,nc.height);c=nc;
  }
  const b=await canvasJpegBlob(c,0.5);return{blob:b,canvas:c};
}
function centerCropRatio(loaded,ratio){ // ratio = width/height
  const src=imageToCanvas(loaded,3000);let w=src.width,h=src.height;
  if(w/h>ratio)w=Math.round(h*ratio);else h=Math.round(w/ratio);
  return cropCanvas(src,(src.width-w)/2,(src.height-h)/2,(src.width+w)/2,(src.height+h)/2);
}

// __PASSPORT_CROP_START__
// Passport fixed crop area (29 Dec 2026): full photo meeda passport ratio
// (35:45) crop area FIXED size lo vastundi; user drag chesi side / kinda /
// any direction move chestadu, output aa crop eh 413x531 avuthundi.
// Crop size resize ledu — area move matrame.
const PASSPORT_CROP_RATIO=35/45,PASSPORT_CROP_SCALE=0.76;
function passportCropRect(W,H,pos){
  const w=Math.min(W,H*PASSPORT_CROP_RATIO)*PASSPORT_CROP_SCALE,h=w/PASSPORT_CROP_RATIO;
  const maxX=Math.max(0,W-w),maxY=Math.max(0,H-h);
  let x=pos?pos.x*W:maxX/2;          // default: side centre
  let y=pos?pos.y*H:maxY*0.15;       // default: konchem paina (face side)
  x=Math.min(maxX,Math.max(0,x));y=Math.min(maxY,Math.max(0,y));
  return{x,y,w,h};
}
function passportCropDefaultPos(W,H){
  const r=passportCropRect(W,H,null);return{x:r.x/W,y:r.y/H};
}
function passportCropCanvas(loaded,file){
  const src=imageToCanvas(loaded,3000);
  const pos=file?passportCropPos.get(file):null;
  const r=passportCropRect(src.width,src.height,pos);
  return cropCanvas(src,r.x,r.y,r.x+r.w,r.y+r.h);
}
function syncPassportCropPreview(){
  const wrap=$("passport-crop-wrap");if(!wrap)return;
  const file=(queues.PASSPORT&&queues.PASSPORT[0])||null;
  if(!file){
    passportCropToken++;passportCropFile=null;
    if(passportCropUrl){URL.revokeObjectURL(passportCropUrl);passportCropUrl="";}
    wrap.innerHTML='<div style="border:2px dashed #c9a227;border-radius:12px;padding:12px;margin:6px 2px;font-size:13px">📸 Full photo upload cheyyi — ikkada fixed passport crop area vastundi. Area ni drag chesi side / kinda / any direction move cheyyi.</div>';
    return;
  }
  if(file===passportCropFile&&wrap.querySelector("#passport-crop-stage"))return;
  passportCropFile=file;const token=++passportCropToken;
  if(passportCropUrl)URL.revokeObjectURL(passportCropUrl);
  const url=URL.createObjectURL(file);passportCropUrl=url;
  const img=new Image();
  img.onload=()=>{if(token!==passportCropToken||passportCropFile!==file)return;
    if(!passportCropPos.has(file))
      passportCropPos.set(file,passportCropDefaultPos(img.naturalWidth,img.naturalHeight));
    renderPassportCropPreview(file,url,img);};
  img.onerror=()=>{if(token===passportCropToken)
    wrap.innerHTML='<div style="border:2px dashed #c9a227;border-radius:12px;padding:12px;margin:6px 2px;font-size:13px">Photo preview load avvaledu buddie.</div>';};
  img.src=url;
}
function renderPassportCropPreview(file,url,img){
  const wrap=$("passport-crop-wrap");if(!wrap)return;
  wrap.innerHTML=
   '<div style="font-weight:bold;margin:8px 2px 4px">Passport Crop Area — drag chesi move cheyyi 👆</div>'+
   '<div style="text-align:center"><div id="passport-crop-stage" tabindex="0" aria-label="Passport crop area, drag chesi move cheyyi" style="position:relative;display:inline-block;max-width:100%;line-height:0;border-radius:12px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:move;background:#222">'+
   '<img id="passport-crop-img" src="'+url+'" alt="Full photo" draggable="false" style="display:block;max-width:100%;max-height:520px;width:auto;height:auto;pointer-events:none">'+
   '<div id="passport-crop-box" style="position:absolute;border:3px solid #ffd700;border-radius:4px;box-shadow:0 0 0 9999px rgba(0,0,0,.48);box-sizing:border-box;pointer-events:none;background:linear-gradient(to right,transparent calc(33.33% - 1px),rgba(255,215,0,.55) 33.33%,transparent calc(33.33% + 1px)),linear-gradient(to right,transparent calc(66.66% - 1px),rgba(255,215,0,.55) 66.66%,transparent calc(66.66% + 1px)),linear-gradient(to bottom,transparent calc(33.33% - 1px),rgba(255,215,0,.55) 33.33%,transparent calc(33.33% + 1px)),linear-gradient(to bottom,transparent calc(66.66% - 1px),rgba(255,215,0,.55) 66.66%,transparent calc(66.66% + 1px))">'+
   '<span style="position:absolute;top:4px;left:4px;background:#ffd700;color:#000;font-size:11px;font-weight:bold;line-height:1.2;padding:2px 6px;border-radius:8px">✥ Passport 35×45</span></div></div></div>'+
   '<div style="display:flex;gap:10px;align-items:center;justify-content:center;margin:8px 2px">'+
   '<canvas id="passport-crop-thumb" width="126" height="162" style="width:84px;height:108px;border:2px solid #c9a227;border-radius:8px;background:#fff"></canvas>'+
   '<div style="font-size:13px;text-align:left">Crop Preview<br><b>413 × 531</b><br>Area move chesthe<br>preview maruthundi</div></div>';
  const stage=$("passport-crop-stage"),box=$("passport-crop-box"),thumb=$("passport-crop-thumb");
  const W=img.naturalWidth,H=img.naturalHeight;
  function update(){
    const pos=passportCropPos.get(file)||passportCropDefaultPos(W,H);
    const r=passportCropRect(W,H,pos);
    passportCropPos.set(file,{x:r.x/W,y:r.y/H});
    box.style.left=(r.x/W*100)+"%";box.style.top=(r.y/H*100)+"%";
    box.style.width=(r.w/W*100)+"%";box.style.height=(r.h/H*100)+"%";
    const tx=thumb.getContext("2d");
    tx.fillStyle="#fff";tx.fillRect(0,0,thumb.width,thumb.height);
    tx.imageSmoothingEnabled=true;tx.imageSmoothingQuality="high";
    tx.drawImage(img,r.x,r.y,r.w,r.h,0,0,thumb.width,thumb.height);
  }
  let drag=null;
  function frac(e){const b=stage.getBoundingClientRect();
    return{x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};}
  stage.addEventListener("pointerdown",e=>{
    if(busy)return;e.preventDefault();
    const p=frac(e),pos=passportCropPos.get(file)||passportCropDefaultPos(W,H);
    const r=passportCropRect(W,H,pos),wF=r.w/W,hF=r.h/H;
    let x=pos.x,y=pos.y;
    if(p.x<x||p.x>x+wF||p.y<y||p.y>y+hF){x=p.x-wF/2;y=p.y-hF/2;} // bayata tap chesthe area akkadiki vastundi
    passportCropPos.set(file,{x,y});update();
    stage.style.cursor="grabbing";
    const cp=passportCropPos.get(file);drag={dx:p.x-cp.x,dy:p.y-cp.y};
    try{stage.setPointerCapture(e.pointerId);}catch(err){}
  });
  stage.addEventListener("pointermove",e=>{
    if(!drag){const p=frac(e),pos=passportCropPos.get(file)||passportCropDefaultPos(W,H);
      const r=passportCropRect(W,H,pos);
      stage.style.cursor=(p.x>=pos.x&&p.x<=pos.x+r.w/W&&p.y>=pos.y&&p.y<=pos.y+r.h/H)?"pointer":"move";return;}
    if(busy)return;e.preventDefault();const p=frac(e);
    passportCropPos.set(file,{x:p.x-drag.dx,y:p.y-drag.dy});update();
    const cp=passportCropPos.get(file);drag={dx:p.x-cp.x,dy:p.y-cp.y};
  });
  const endDrag=()=>{drag=null;stage.style.cursor="pointer";};
  stage.addEventListener("pointerup",endDrag);
  stage.addEventListener("pointercancel",endDrag);
  stage.addEventListener("keydown",e=>{
    const step=e.shiftKey?0.05:0.01;let dx=0,dy=0;
    if(e.key==="ArrowLeft")dx=-step;else if(e.key==="ArrowRight")dx=step;
    else if(e.key==="ArrowUp")dy=-step;else if(e.key==="ArrowDown")dy=step;
    else return;
    e.preventDefault();if(busy)return;
    const pos=passportCropPos.get(file)||passportCropDefaultPos(W,H);
    passportCropPos.set(file,{x:pos.x+dx,y:pos.y+dy});update();
  });
  update();
}
// __PASSPORT_CROP_END__


// Passport background change (AI): MediaPipe Selfie Segmentation person mask,
// lazy-loaded from CDN on first background change (internet first use, like OCR).
// Flood-fill passportReplaceBg below is ONLY a fallback if the CDN/model fails,
// because flood-fill leaks into the person on bright outdoor photos.
let selfieSegPromise=null,selfieSegInstance=null,selfieSegQueue=Promise.resolve();
function loadSelfieSegmentation(){
  if(window.SelfieSegmentation)return Promise.resolve(window.SelfieSegmentation);
  if(!selfieSegPromise)selfieSegPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/selfie_segmentation.js";
    s.onload=()=>window.SelfieSegmentation?resolve(window.SelfieSegmentation)
      :reject(new Error("segmentation library missing"));
    s.onerror=()=>{selfieSegPromise=null;reject(new Error("segmentation library load failed"));};
    document.head.appendChild(s);
  });
  return selfieSegPromise;
}
// Pure composite (unit-testable): maskAlpha 0..255 per pixel (255 = person).
// Smoothstep feather + slight person-side bias protects face/hair/clothing
// edges; where mask is 0 the background is the EXACT chosen colour.
function passportCompositeMask(d,w,h,maskAlpha,hex){
  const tr=parseInt(hex.slice(1,3),16),tg=parseInt(hex.slice(3,5),16),tb=parseInt(hex.slice(5,7),16);
  for(let s=0;s<w*h;s++){
    let a=maskAlpha[s]/255;
    a=Math.min(1,Math.max(0,(a-0.28)/0.44)); // feather band 0.28..0.72
    a=a*a*(3-2*a); // smoothstep
    const p=s*4,ia=1-a;
    d[p]=Math.round(d[p]*a+tr*ia);
    d[p+1]=Math.round(d[p+1]*a+tg*ia);
    d[p+2]=Math.round(d[p+2]*a+tb*ia);
    d[p+3]=255;
  }
  return d;
}
async function passportSegmentMask(canvas){
  const SelfieSegmentation=await loadSelfieSegmentation();
  if(!selfieSegInstance){
    selfieSegInstance=new SelfieSegmentation({locateFile:file=>
      "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/"+file});
    selfieSegInstance.setOptions({modelSelection:0}); // general model, portrait-safe
  }
  const seg=selfieSegInstance;
  // Serialize: one shared instance, one onResults callback at a time.
  const run=()=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error("segmentation timeout")),30000);
    seg.onResults(results=>{
      clearTimeout(timer);
      try{
        if(!results||!results.segmentationMask)throw new Error("no segmentation mask");
        const w=canvas.width,h=canvas.height;
        const mc=document.createElement("canvas");mc.width=w;mc.height=h;
        const mx=mc.getContext("2d",{willReadFrequently:true});
        mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality="high";
        try{mx.filter="blur(2px)";}catch(e){} // feather mask edges
        mx.drawImage(results.segmentationMask,0,0,w,h);
        try{mx.filter="none";}catch(e){}
        const md=mx.getImageData(0,0,w,h).data;
        const alpha=new Uint8Array(w*h);let person=0;
        for(let s=0;s<w*h;s++){
          // Mask is drawn as white-with-alpha (alpha channel) in some builds
          // and white-on-black (luminance) in others; take the max so both work.
          const p=s*4;
          const lum=Math.max(md[p],md[p+1],md[p+2]);
          alpha[s]=md[p+3]<250?md[p+3]:lum;
          if(alpha[s]>128)person++;
        }
        const frac=person/(w*h);
        if(frac<0.04||frac>0.97)throw new Error("segmentation mask implausible");
        resolve(alpha);
      }catch(e){reject(e);}
    });
    seg.send({image:canvas}).catch(e=>{clearTimeout(timer);reject(e);});
  });
  const result=selfieSegQueue.then(run,run);
  selfieSegQueue=result.catch(()=>{});
  return result;
}
async function passportReplaceBgAI(canvas,hex){
  try{
    statusEl.textContent="Background change: AI person detect chestunna... (first time internet kavali)";
    const alpha=await passportSegmentMask(canvas);
    const x=canvas.getContext("2d",{willReadFrequently:true});
    const img=x.getImageData(0,0,canvas.width,canvas.height);
    passportCompositeMask(img.data,canvas.width,canvas.height,alpha,hex);
    x.putImageData(img,0,0);
    return "ai";
  }catch(e){
    // CDN/model unavailable (offline first use, old browser): plain-background
    // flood-fill fallback so the conversion still completes.
    passportReplaceBg(canvas,hex);
    return "fallback";
  }
}
// Remove background -> transparent PNG. Same AI person mask as passport
// background change, but alpha = person mask (feathered) instead of a
// solid colour, so the PNG background is fully transparent.
function transparentCompositeMask(d,w,h,maskAlpha){
  for(let s=0;s<w*h;s++){
    let a=maskAlpha[s]/255;
    a=Math.min(1,Math.max(0,(a-0.28)/0.44)); // same feather band as colour mode
    a=a*a*(3-2*a); // smoothstep
    d[s*4+3]=Math.round(a*255);
  }
  return d;
}
// Plain-background removal (offline fallback): edge-connected background
// pixels become fully transparent, person/object pixels stay opaque.
function removeBackgroundFlood(canvas){
  const w=canvas.width,h=canvas.height,x=canvas.getContext("2d",{willReadFrequently:true});
  const img=x.getImageData(0,0,w,h),d=img.data;
  const mask=passportBgMask(d,w,h);
  for(let s=0;s<w*h;s++)if(mask[s])d[s*4+3]=0;
  x.putImageData(img,0,0);return canvas;
}
async function removeBackgroundAI(canvas){
  try{
    statusEl.textContent="Remove background: AI person detect chestunna... (first time internet kavali)";
    const alpha=await passportSegmentMask(canvas);
    const x=canvas.getContext("2d",{willReadFrequently:true});
    const img=x.getImageData(0,0,canvas.width,canvas.height);
    transparentCompositeMask(img.data,canvas.width,canvas.height,alpha);
    x.putImageData(img,0,0);
    return "ai";
  }catch(e){
    // CDN/model unavailable or no person (signature/object/plain photo):
    // edge flood-fill removal still completes, fully offline.
    removeBackgroundFlood(canvas);
    return "fallback";
  }
}
// Passport background replace: flood-fill from image edges (plain backgrounds).
// Only edge-connected pixels close to the border colour are replaced, so the
// person in the centre is preserved. Original option never calls this.
function passportBgMask(d,w,h){
  // Reference background colour = MEDIAN of the TOP border strip only.
  // (Averaging all four corners failed on real photos: bottom corners are
  // usually white clothing/shoulders, which washed out a saturated blue
  // background so no flood-fill seed matched and nothing changed.)
  const rs=[],gs=[],bs=[];
  const topRows=Math.max(3,Math.round(h*0.02));
  for(let j=0;j<topRows;j++)for(let i=0;i<w;i+=2){const p=(j*w+i)*4;rs.push(d[p]);gs.push(d[p+1]);bs.push(d[p+2]);}
  const sideRows=Math.round(h*0.25);
  for(let j=0;j<sideRows;j+=2)for(const i of [0,1,w-2,w-1]){const p=(j*w+i)*4;rs.push(d[p]);gs.push(d[p+1]);bs.push(d[p+2]);}
  const median=a=>{a.sort((p,q)=>p-q);return a[Math.floor(a.length/2)];};
  const br=median(rs),bg=median(gs),bb=median(bs);
  const distBg=p=>{const dr=d[p]-br,dg=d[p+1]-bg,db=d[p+2]-bb;return Math.sqrt(dr*dr+dg*dg+db*db);};
  const mask=new Uint8Array(w*h),stack=[];
  // Protect lower-central clothing zone: white shirt on white background is
  // indistinguishable from background and must not be recoloured.
  const lightBg=Math.min(br,bg,bb)>170&&(Math.max(br,bg,bb)-Math.min(br,bg,bb))<45;
  const clothing=(px2,py2)=>lightBg&&py2>h*0.74&&px2>w*0.16&&px2<w*0.84;
  const seed=(sx,sy)=>{const s=sy*w+sx;if(!mask[s]&&!clothing(sx,sy)&&distBg(s*4)<130){mask[s]=1;stack.push(s);}};
  for(let i=0;i<w;i++){seed(i,0);seed(i,h-1);}
  for(let j=0;j<h;j++){seed(0,j);seed(w-1,j);}
  while(stack.length){
    const s=stack.pop(),sx=s%w,sy=(s-sx)/w,sp=s*4;
    const nb=[[sx+1,sy],[sx-1,sy],[sx,sy+1],[sx,sy-1]];
    for(const [nx,ny] of nb){
      if(nx<0||ny<0||nx>=w||ny>=h)continue;
      const q=ny*w+nx;if(mask[q]||clothing(nx,ny))continue;
      const qp=q*4,dr=d[qp]-d[sp],dg=d[qp+1]-d[sp+1],db=d[qp+2]-d[sp+2];
      // Grow through smooth/gradient background (moderate local step for JPEG
      // noise and studio-light falloff) that stays near the border colour.
      if(Math.sqrt(dr*dr+dg*dg+db*db)<42&&distBg(qp)<175){mask[q]=1;stack.push(q);}
    }
  }
  return mask;
}
function passportReplaceBg(canvas,hex){
  const w=canvas.width,h=canvas.height,x=canvas.getContext("2d");
  const img=x.getImageData(0,0,w,h),d=img.data;
  const tr=parseInt(hex.slice(1,3),16),tg=parseInt(hex.slice(3,5),16),tb=parseInt(hex.slice(5,7),16);
  const mask=passportBgMask(d,w,h);
  for(let s=0;s<w*h;s++){
    if(!mask[s])continue;
    const p=s*4,sx=s%w,sy=(s-sx)/w;
    // Light feather only on pixels touching the person, to avoid a colour halo.
    const edge=(sx+1<w&&!mask[s+1])||(sx>0&&!mask[s-1])||(sy+1<h&&!mask[s+w])||(sy>0&&!mask[s-w]);
    const a=edge?0.85:1;
    d[p]=Math.round(d[p]*(1-a)+tr*a);d[p+1]=Math.round(d[p+1]*(1-a)+tg*a);d[p+2]=Math.round(d[p+2]*(1-a)+tb*a);
  }
  x.putImageData(img,0,0);return canvas;
}
// __IMPROVEMENT_HELPERS_START__
// Pure helpers (unit-testable): page list, passport sheet layout, pixel enhance/whiten.
function parsePageList(text,total,allowBlankAll){
  const t=String(text||"").trim();
  if(!t){if(allowBlankAll)return Array.from({length:total},(_,i)=>i+1);
    throw new Error("Page numbers enter cheyyi buddie, e.g. 1,3-5."+NO_CHARGE_MSG);}
  const out=new Set();
  for(const part of t.split(",")){
    const p=part.trim();if(!p)continue;
    const m=p.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!m)throw new Error("Page number tappu undi buddie: "+p+". Example: 1,3-5."+NO_CHARGE_MSG);
    let a=parseInt(m[1],10),b=m[2]?parseInt(m[2],10):a;
    if(a>b)[a,b]=[b,a];
    if(a<1||b>total)throw new Error("Page number range tappu buddie. Ee PDF lo "+total+" pages unnai."+NO_CHARGE_MSG);
    for(let i=a;i<=b;i++)out.add(i);
  }
  if(!out.size)throw new Error("Page numbers enter cheyyi buddie, e.g. 1,3-5."+NO_CHARGE_MSG);
  return [...out].sort((x,y)=>x-y);
}
function passportLayout(sheet,copies){
  const W=sheet==="a4"?2480:1800,H=sheet==="a4"?3508:1200;
  const cols=copies<=6?3:4,rows=Math.ceil(copies/cols);
  const gap=sheet==="a4"?70:36;
  const cellW=(W-gap*(cols+1))/cols,cellH=(H-gap*(rows+1))/rows;
  const scale=Math.min(1,cellW/413,cellH/531); // never enlarge beyond passport size
  return{W,H,cols,rows,gap,photoW:Math.floor(413*scale),photoH:Math.floor(531*scale)};
}
function enhancePixels(d){
  let sum=0,n=0;
  for(let i=0;i<d.length;i+=16){sum+=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];n++;}
  const mean=n?sum/n:128;
  const bright=Math.max(-25,Math.min(35,(150-mean)*0.55)); // gentle, never blow out
  const contrast=1.08;
  for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)
    d[i+k]=Math.max(0,Math.min(255,Math.round((d[i+k]-128)*contrast+128+bright)));
  return d;
}
function signatureAlpha(d,w,h){
  // Signature white background: estimate the paper brightness locally
  // (photo shadow/gradient makes one global threshold fail: the dark side
  // stays grey and ruled lines get darker). Ink is much darker than the
  // local paper, ruled lines/paper texture are only slightly darker, so
  // map darkness relative to local paper: near paper = white, ink = kept.
  if(!w||!h)return new Float32Array(0);
  const n=w*h,lum=new Float32Array(n);
  for(let i=0,p=0;i<d.length;i+=4,p++)lum[p]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
  const block=Math.max(6,Math.min(28,Math.round(Math.min(w,h)/7.5)));
  const gw=Math.ceil(w/block),gh=Math.ceil(h/block);
  let grid=new Float32Array(gw*gh);
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
    const vals=[];
    for(let y=gy*block;y<Math.min(h,(gy+1)*block);y++)
      for(let x=gx*block;x<Math.min(w,(gx+1)*block);x++)vals.push(lum[y*w+x]);
    vals.sort((a,b)=>a-b);
    grid[gy*gw+gx]=vals[Math.min(vals.length-1,Math.floor(vals.length*0.95))];
  }
  const smooth=new Float32Array(gw*gh);
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
    let s=0,c=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const yy=gy+dy,xx=gx+dx;
      if(yy>=0&&yy<gh&&xx>=0&&xx<gw){s+=grid[yy*gw+xx];c++;}
    }
    smooth[gy*gw+gx]=s/c;
  }
  grid=smooth;
  const alpha=new Float32Array(n),WHITE_R=0.85,FULL_R=0.58;
  const gAt=(xx,yy)=>grid[Math.max(0,Math.min(gh-1,yy))*gw+Math.max(0,Math.min(gw-1,xx))];
  for(let y=0;y<h;y++){
    const fy=(y+0.5)/block-0.5,y0=Math.floor(fy),ty=fy-y0;
    for(let x=0;x<w;x++){
      const fx=(x+0.5)/block-0.5,x0=Math.floor(fx),tx=fx-x0;
      const bg=(gAt(x0,y0)*(1-tx)+gAt(x0+1,y0)*tx)*(1-ty)
              +(gAt(x0,y0+1)*(1-tx)+gAt(x0+1,y0+1)*tx)*ty;
      const ratio=lum[y*w+x]/Math.max(1,bg);
      let t=(WHITE_R-ratio)/(WHITE_R-FULL_R);
      t=t<0?0:t>1?1:t;
      alpha[y*w+x]=t*t*(3-2*t);
    }
  }
  // Faint ruled-line fragments / paper texture: low alpha with no strong
  // ink nearby is not part of the signature (ink edges sit next to ink).
  const rad=block>=18?3:2,integ=new Int32Array((w+1)*(h+1));
  for(let y=0;y<h;y++){
    let rowSum=0;
    for(let x=0;x<w;x++){
      rowSum+=alpha[y*w+x]>0.7?1:0;
      integ[(y+1)*(w+1)+x+1]=integ[y*(w+1)+x+1]+rowSum;
    }
  }
  const strongNear=(x,y)=>{
    const x0=Math.max(0,x-rad),x1=Math.min(w,x+rad+1),y0=Math.max(0,y-rad),y1=Math.min(h,y+rad+1);
    return integ[y1*(w+1)+x1]-integ[y0*(w+1)+x1]-integ[y1*(w+1)+x0]+integ[y0*(w+1)+x0]>0;
  };
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=alpha[y*w+x];
    if(a>0&&a<0.38&&!strongNear(x,y))alpha[y*w+x]=0;
  }
  // Strong ruled line, ANY colour (blue/black/brown/red): a near-continuous
  // run across >=55% of the width in one row is a ruled line even when it
  // is dark and solid; a signature flourish is far shorter. Shorter runs
  // (>=40%) go only when mostly not solid ink. Adjacent rows of such a
  // line go too; signature ink crossing the line is kept.
  const runs=new Int32Array(h),lineRow=new Uint8Array(h);
  for(let y=0;y<h;y++){
    let cur=0,best=0,mask=0,strong=0;
    for(let x=0;x<w;x++){
      const a=alpha[y*w+x];
      if(a>0.04){cur++;mask++;if(a>0.92)strong++;if(cur>best)best=cur;}else cur=0;
    }
    runs[y]=best;
    if(best>=0.55*w||(best>=0.40*w&&mask>0&&strong/mask<0.75))lineRow[y]=1;
  }
  for(let y=0;y<h;y++)if(lineRow[y])
    for(const yy of[y-1,y+1])if(yy>=0&&yy<h&&runs[yy]>=0.25*w)lineRow[yy]=2;
  const crossDy=Math.max(4,Math.round(0.018*h));
  const inkBeyond=(x,y)=>{
    for(let dx=-1;dx<=1;dx++){
      const xx=x+dx;if(xx<0||xx>=w)continue;
      if(y-crossDy>=0&&alpha[(y-crossDy)*w+xx]>0.7)return true;
      if(y+crossDy<h&&alpha[(y+crossDy)*w+xx]>0.7)return true;
    }
    return false;
  };
  for(let y=0;y<h;y++){
    if(!lineRow[y])continue;
    for(let x=0;x<w;x++){
      const a=alpha[y*w+x];
      if(a<=0.04)continue;
      const inkCross=a>0.92&&inkBeyond(x,y);
      if(!inkCross)alpha[y*w+x]=0;
    }
  }
  // Component cleanup: a ruled line that survived (wide + thin, or a
  // vertical margin line) and tiny specks far from the signature go;
  // the signature's own dot / separate strokes sit inside its bbox.
  {
    const seen=new Uint8Array(n),comps=[];
    for(let s=0;s<n;s++){
      if(seen[s]||alpha[s]<=0.08)continue;
      const stack=[s];seen[s]=1;let area=0,sx=0,sy=0;
      let x0=w,x1=0,y0=h,y1=0;const px=[];
      while(stack.length){
        const q=stack.pop(),qx=q%w,qy=(q/w)|0;
        area++;sx+=qx;sy+=qy;px.push(q);
        if(qx<x0)x0=qx;if(qx>x1)x1=qx;if(qy<y0)y0=qy;if(qy>y1)y1=qy;
        if(qx>0&&!seen[q-1]&&alpha[q-1]>0.08){seen[q-1]=1;stack.push(q-1);}
        if(qx<w-1&&!seen[q+1]&&alpha[q+1]>0.08){seen[q+1]=1;stack.push(q+1);}
        if(qy>0&&!seen[q-w]&&alpha[q-w]>0.08){seen[q-w]=1;stack.push(q-w);}
        if(qy<h-1&&!seen[q+w]&&alpha[q+w]>0.08){seen[q+w]=1;stack.push(q+w);}
      }
      comps.push({area,cx:sx/area,cy:sy/area,x0,x1,y0,y1,px});
    }
    const largeThr=Math.max(40,n*0.0004);
    const isLine=c=>{const bw=c.x1-c.x0+1,bh=c.y1-c.y0+1;
      return (bw>0.35*w&&bh<0.06*h&&bw/bh>12)||(bw>0.60*w&&bh<0.10*h)||
             (bh>0.35*h&&bw<0.06*w&&bh/bw>12)||(bh>0.60*h&&bw<0.10*w);};
    // A ruled-line fragment far above/below the main signature cluster
    // (thin, separated by a clear gap) is paper, not a flourish.
    let main=null;
    for(const c of comps)if(!isLine(c)&&(!main||c.area>main.area))main=c;
    const isFarLine=c=>main&&c!==main&&(c.y1-c.y0+1)<0.08*h&&
      (c.y0>main.y1+0.09*h||c.y1<main.y0-0.09*h);
    let bx0=w,bx1=0,by0=h,by1=0,hasLarge=false;
    for(const c of comps)if(c.area>=largeThr&&!isLine(c)&&!isFarLine(c)){
      hasLarge=true;
      if(c.x0<bx0)bx0=c.x0;if(c.x1>bx1)bx1=c.x1;
      if(c.y0<by0)by0=c.y0;if(c.y1>by1)by1=c.y1;
    }
    for(const c of comps){
      const farSpeck=hasLarge&&c.area<largeThr&&
        (c.cx<bx0-0.015*w||c.cx>bx1+0.015*w||c.cy<by0-0.05*h||c.cy>by1+0.05*h);
      if(isLine(c)||isFarLine(c)||farSpeck)for(const q of c.px)alpha[q]=0;
    }
  }
  return alpha;
}
function whitenPixels(d,w,h){
  const alpha=signatureAlpha(d,w,h);
  for(let i=0,p=0;i<d.length;i+=4,p++){
    const a=alpha[p]||0;
    if(a<=0){d[i]=d[i+1]=d[i+2]=255;}
    else for(let k=0;k<3;k++)
      d[i+k]=Math.round(255*(1-a)+Math.min(255,d[i+k]*0.82)*a);
    d[i+3]=255;
  }
  return d;
}
function blueSignaturePixels(d,w,h,transparent){
  // Ball-pen blue signature: same ink mask as the white-background mode
  // (ruled lines / paper removed, shape preserved, no redraw), but
  // strokes are THINNED, not bolded. A local-minimum (erosion-lite)
  // blend shaves the soft enlarged edge so strokes come out thinner
  // and natural like a ball pen, a steep smoothstep keeps the edge
  // sharp, and a 0.62*a*a floor stops genuinely thin solid strokes
  // (dot, fine joins) from fading away. Dark ball-pen blue.
  const alpha=signatureAlpha(d,w,h);
  const R=Math.max(1,Math.min(3,Math.round(Math.min(w,h)/240)));
  const mn=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let m=1;
    for(let dy=-R;dy<=R;dy++){
      const yy=y+dy;if(yy<0||yy>=h)continue;
      const dxm=Math.floor(Math.sqrt(R*R-dy*dy));
      for(let dx=-dxm;dx<=dxm;dx++){
        const xx=x+dx;if(xx<0||xx>=w)continue;
        const v=alpha[yy*w+xx];if(v<m)m=v;
      }
    }
    mn[y*w+x]=m;
  }
  for(let i=0,p=0;i<d.length;i+=4,p++){
    const a0=alpha[p]||0;
    const e=Math.max(0.35*a0+0.65*mn[p],0.62*a0*a0);
    let t=(e-0.12)/0.7;t=t<0?0:t>1?1:t;
    const a=t*t*(3-2*t);
    if(transparent){
      d[i]=0;d[i+1]=10;d[i+2]=175;d[i+3]=Math.round(a*255);
    }else{
      d[i]=Math.round(255*(1-a));
      d[i+1]=Math.round(255*(1-a)+10*a);
      d[i+2]=Math.round(255*(1-a)+175*a);
      d[i+3]=255;
    }
  }
  return d;
}
function signatureTransparentPixels(d,w,h){
  // Remove background (signature, original colour): same ink mask as
  // white/blue modes (paper + ruled lines removed, shape preserved),
  // ink colour alage untundi, background matram transparent avuthundi.
  const alpha=signatureAlpha(d,w,h);
  for(let i=0,p=0;i<d.length;i+=4,p++)d[i+3]=Math.round((alpha[p]||0)*255);
  return d;
}
function signatureBBox(canvas,transparent){
  // Ink bounding box of a processed signature canvas. Transparent mode:
  // alpha>28 is ink (faint line remnants excluded). White mode:
  // clearly-not-white is ink.
  const w=canvas.width,h=canvas.height;
  const d=canvas.getContext("2d").getImageData(0,0,w,h).data;
  let x0=w,x1=-1,y0=h,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const ink=transparent?d[i+3]>28:
      (0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]<230);
    if(ink){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  }
  return x1<0?null:{x0,y0,x1,y1};
}
function cropToSignature(canvas,transparent){
  // Auto-crop tight to the signature (small padding), so a signature
  // sitting small in the middle of a big photo fills the output.
  const b=signatureBBox(canvas,transparent);
  if(!b)return canvas;
  const padX=Math.max(4,Math.round((b.x1-b.x0+1)*0.02));
  const padY=Math.max(4,Math.round((b.y1-b.y0+1)*0.04));
  const sx=Math.max(0,b.x0-padX),sy=Math.max(0,b.y0-padY);
  const sw=Math.min(canvas.width,b.x1+padX+1)-sx;
  const sh=Math.min(canvas.height,b.y1+padY+1)-sy;
  const c=document.createElement("canvas");c.width=sw;c.height=sh;
  c.getContext("2d").drawImage(canvas,sx,sy,sw,sh,0,0,sw,sh);
  return c;
}
function fitSignatureCanvas(src,OW,OH,whiteBg){
  // Enlarge the cropped signature to fill the output (96% width /
  // 92% height, aspect preserved, centred, nothing cut).
  const c=document.createElement("canvas");c.width=OW;c.height=OH;
  const x=c.getContext("2d");
  if(whiteBg){x.fillStyle="white";x.fillRect(0,0,OW,OH);}
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  const sc=Math.min(OW*0.96/src.width,OH*0.92/src.height);
  const dw=Math.max(1,Math.round(src.width*sc));
  const dh=Math.max(1,Math.round(src.height*sc));
  x.drawImage(src,Math.round((OW-dw)/2),Math.round((OH-dh)/2),dw,dh);
  return c;
}
function signatureWorkCanvas(loaded){
  // Full photo on white at working size (max 1600px) for signature
  // modes; crop-to-signature happens after the ink mask is applied.
  // Small photos are enlarged first (mask/component cleanup needs
  // real stroke size); big photos are capped at 1600px.
  const sc=Math.min(1600/loaded.width,1600/loaded.height,
    Math.max(1,1120/loaded.width));
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(loaded.width*sc));
  c.height=Math.max(1,Math.round(loaded.height*sc));
  const x=c.getContext("2d");
  x.fillStyle="white";x.fillRect(0,0,c.width,c.height);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  x.drawImage(loaded.img,0,0,c.width,c.height);
  return c;
}
// __IMPROVEMENT_HELPERS_END__
function applyPixelFn(canvas,fn){
  const x=canvas.getContext("2d"),img=x.getImageData(0,0,canvas.width,canvas.height);
  fn(img.data,canvas.width,canvas.height);x.putImageData(img,0,0);return canvas;
}
function passportNameDateStrip(canvas,name,dateText){
  if(!name&&!dateText)return canvas;
  const x=canvas.getContext("2d"),W=canvas.width,H=canvas.height,stripH=dateText&&name?74:52;
  x.fillStyle="#ffffff";x.fillRect(0,H-stripH,W,stripH);
  x.fillStyle="#000000";x.textAlign="center";x.textBaseline="middle";
  let y=H-stripH/2;
  if(name&&dateText)y=H-stripH+24;else if(name)y=H-stripH/2;
  if(name){let size=30;x.font="bold "+size+"px Arial";
    while(x.measureText(name).width>W-16&&size>14){size-=2;x.font="bold "+size+"px Arial";}
    x.fillText(name,W/2,y);}
  if(dateText){x.font="bold 24px Arial";x.fillText(dateText,W/2,name?H-22:H-stripH/2);}
  return canvas;
}
function passportCutBorder(x,px,py,w,h){
  x.save();x.strokeStyle="#8a8a8a";x.lineWidth=2;
  x.strokeRect(px+1,py+1,w-2,h-2);x.restore();
}
async function convertPassport(){
  const files=[...queues.PASSPORT];
  if(!files.length){statusEl.textContent="Choose File first for Passport Photo";return false;}
  const sheet=$("opt-passport-sheet").value;
  const bgEl=$("opt-passport-bg");const passportBg=bgEl?bgEl.value:"original";
  const copiesEl=$("opt-passport-copies");const copies=copiesEl?parseInt(copiesEl.value,10)||8:8;
  const enhanceEl=$("opt-passport-enhance");const autoEnhance=enhanceEl&&enhanceEl.value==="auto";
  const stripEl=$("opt-passport-strip");const wantStrip=stripEl&&stripEl.value==="yes";
  const borderEl=$("opt-passport-border");const wantBorder=!borderEl||borderEl.value!=="no";
  const stripName=wantStrip?($("opt-passport-name").value||"").trim().toUpperCase():"";
  const stripDateRaw=wantStrip?($("opt-passport-date").value||""):"";
  const stripDate=stripDateRaw?stripDateRaw.split("-").reverse().join("/"):"";
  if(wantStrip&&!stripName&&!stripDate)throw new Error("Name / Date strip kosam name or date enter cheyyi buddie."+NO_CHARGE_MSG);
  for(const file of files){
    statusEl.textContent="Making passport photo: "+file.name+" ...";
    const loaded=await loadImageFile(file);
    try{
      const crop=passportCropCanvas(loaded,file);
      const one=document.createElement("canvas");one.width=413;one.height=531;
      const ox=one.getContext("2d");ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality="high";
      ox.drawImage(crop,0,0,413,531);
      let transBlob=null;
      if(passportBg==="transparent"){
        // Remove background: single 413x531 transparent PNG matrame;
        // sheet/copies/strip/border ee mode ki apply avvavu.
        if(autoEnhance)applyPixelFn(one,enhancePixels);
        await removeBackgroundAI(one);
        transBlob=await new Promise(r=>one.toBlob(r,"image/png"));
        if(!transBlob)throw new Error("Remove background avvaledu buddie."+NO_CHARGE_MSG);
      }else{
        if(passportBg&&passportBg!=="original")await passportReplaceBgAI(one,passportBg);
        if(autoEnhance)applyPixelFn(one,enhancePixels);
        if(wantStrip)passportNameDateStrip(one,stripName,stripDate);
      }
      await chargeOne("PASSPORT");
      const base=baseName(file.name);
      if(transBlob){
        await downloadBlob(transBlob,base+"_passport_transparent.png");
        statusEl.textContent=file.name+": Remove background done, transparent PNG ready";
      }
      else if(sheet==="single"){if(wantBorder)passportCutBorder(ox,0,0,413,531);await downloadCanvas(one,base+"_passport.jpg");}
      else{
        const sh=document.createElement("canvas");
        if(sheet==="a4"){sh.width=2480;sh.height=3508;}else{sh.width=1800;sh.height=1200;}
        const x=sh.getContext("2d");x.fillStyle="white";x.fillRect(0,0,sh.width,sh.height);
        x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
        if(copies===8){ // approved 8-copy layout, unchanged
          const cols=4,rows=2,gapX=(sh.width-cols*413)/(cols+1),gapY=sheet==="a4"?70:(sh.height-rows*531)/3;
          for(let r=0;r<rows;r++)for(let cI=0;cI<cols;cI++){
            const px=gapX+cI*(413+gapX),py=gapY+r*(531+gapY);
            x.drawImage(one,px,py);
            if(wantBorder)passportCutBorder(x,px,py,413,531);
          }
        }else{
          const L=passportLayout(sheet,copies);
          const gridW=L.cols*L.photoW+(L.cols-1)*L.gap,gridH=L.rows*L.photoH+(L.rows-1)*L.gap;
          const startX=(sh.width-gridW)/2,startY=(sh.height-gridH)/2;let placed=0;
          for(let r=0;r<L.rows&&placed<copies;r++)for(let cI=0;cI<L.cols&&placed<copies;cI++,placed++){
            const px=startX+cI*(L.photoW+L.gap),py=startY+r*(L.photoH+L.gap);
            x.drawImage(one,px,py,L.photoW,L.photoH);
            if(wantBorder)passportCutBorder(x,px,py,L.photoW,L.photoH);
          }
        }
        // Passport Photo: image matrame download, PDF ledu (29 Dec 2026).
        await downloadCanvas(sh,base+"_passport_"+copies+"copies.jpg");
      }
    }finally{URL.revokeObjectURL(loaded.url);}
    passportCropPos.delete(file);
    queues.PASSPORT=queues.PASSPORT.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertResize(){
  const files=[...queues.RESIZE];
  if(!files.length){statusEl.textContent="Choose File first for Photo / Signature Resize";return false;}
  const presets={passport:[413,531,50],photo:[200,230,50],signature:[140,60,20],ssc_photo:[413,531,50],ssc_sign:[472,236,20],upsc_photo:[350,350,300],bank_photo:[200,230,50],bank_sign:[140,60,20]};
  const p=$("opt-resize-preset").value;
  let W,H,KB;
  if(p==="custom"){W=parseInt($("opt-resize-w").value,10);H=parseInt($("opt-resize-h").value,10);KB=parseInt($("opt-resize-kb").value,10)||50;
    if(!W||!H)throw new Error("Custom Width, Height enter cheyyi buddie. Points deduct avvaledu.");}
  else[W,H,KB]=presets[p];
  for(const file of files){
    statusEl.textContent="Resizing: "+file.name+" ...";
    const loaded=await loadImageFile(file);
    try{
      const whitenEl=$("opt-resize-whiten");
      if(whitenEl&&whitenEl.value==="blue"){
        // Blue enhance: full signature fit (no centre crop, strokes cut
        // avvavu), enlarged output, transparent PNG + white JPG rendu.
        const OW=Math.min(1600,Math.max(W*4,1120)),OH=Math.round(OW*H/W);
        const makeBlue=transparent=>{
          const c=signatureWorkCanvas(loaded);
          applyPixelFn(c,(d,w,h)=>blueSignaturePixels(d,w,h,transparent));
          return fitSignatureCanvas(cropToSignature(c,transparent),OW,OH,!transparent);
        };
        const whiteBlob=await canvasJpegBlob(makeBlue(false),0.96);
        const transBlob=await new Promise(r=>makeBlue(true).toBlob(r,"image/png"));
        if(!whiteBlob||!transBlob)throw new Error("Signature blue enhance avvaledu buddie. Points deduct avvaledu.");
        await chargeOne("RESIZE");
        await downloadBlob(whiteBlob,baseName(file.name)+"_signature_blue_white.jpg");
        await downloadBlob(transBlob,baseName(file.name)+"_signature_blue_transparent.png");
        statusEl.textContent=file.name+": Blue signature "+OW+"x"+OH+" transparent PNG + white JPG ready";
      }else if(whitenEl&&whitenEl.value==="remove_sig"){
        // Remove background (signature original colour): full signature
        // fit, enlarged like blue mode, transparent PNG matrame.
        const OW=Math.min(1600,Math.max(W*4,1120)),OH=Math.round(OW*H/W);
        const work=signatureWorkCanvas(loaded);
        applyPixelFn(work,signatureTransparentPixels);
        const c=fitSignatureCanvas(cropToSignature(work,true),OW,OH,false);
        const blob=await new Promise(r=>c.toBlob(r,"image/png"));
        if(!blob)throw new Error("Remove background avvaledu buddie. Points deduct avvaledu.");
        await chargeOne("RESIZE");
        await downloadBlob(blob,baseName(file.name)+"_signature_transparent.png");
        statusEl.textContent=file.name+": Signature remove background "+OW+"x"+OH+" transparent PNG ready";
      }else if(whitenEl&&whitenEl.value==="remove_photo"){
        // Remove background (photo/image): preset size ki crop, AI person
        // mask (plain background ayithe offline flood), transparent PNG.
        const crop=centerCropRatio(loaded,W/H);
        const c=document.createElement("canvas");c.width=W;c.height=H;
        const x=c.getContext("2d");
        x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
        x.drawImage(crop,0,0,W,H);
        await removeBackgroundAI(c);
        const blob=await new Promise(r=>c.toBlob(r,"image/png"));
        if(!blob)throw new Error("Remove background avvaledu buddie. Points deduct avvaledu.");
        await chargeOne("RESIZE");
        await downloadBlob(blob,baseName(file.name)+"_remove_bg_"+W+"x"+H+".png");
        statusEl.textContent=file.name+": Remove background "+W+"x"+H+" transparent PNG ready";
      }else{
      let c;
      if(whitenEl&&whitenEl.value==="yes"){
        const work=signatureWorkCanvas(loaded);
        applyPixelFn(work,whitenPixels);
        c=fitSignatureCanvas(cropToSignature(work,false),W,H,true);
      }else{
        const crop=centerCropRatio(loaded,W/H);
        c=document.createElement("canvas");c.width=W;c.height=H;
        const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,W,H);
        x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(crop,0,0,W,H);
      }
      const{blob}=await jpegUnderKB(c,KB);
      await chargeOne("RESIZE");
      await downloadBlob(blob,baseName(file.name)+"_"+W+"x"+H+".jpg");
      statusEl.textContent=file.name+": "+W+"x"+H+", "+fmtKB(blob.size)+" ready";
      }
    }finally{URL.revokeObjectURL(loaded.url);}
    queues.RESIZE=queues.RESIZE.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertImgCompress(){
  const files=[...queues.IMG_COMPRESS];
  if(!files.length){statusEl.textContent="Choose File first for Image Compress";return false;}
  const KB=Math.max(10,parseInt($("opt-imgcompress-kb").value,10)||100);
  for(const file of files){
    statusEl.textContent="Compressing image: "+file.name+" ...";
    const loaded=await loadImageFile(file);
    try{
      const c=imageToCanvas(loaded,4000);
      const{blob}=await jpegUnderKB(c,KB);
      await chargeOne("IMG_COMPRESS");
      await downloadBlob(blob,baseName(file.name)+"_compressed.jpg");
      statusEl.textContent=file.name+": "+fmtKB(file.size)+" -> "+fmtKB(blob.size);
    }finally{URL.revokeObjectURL(loaded.url);}
    queues.IMG_COMPRESS=queues.IMG_COMPRESS.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function renderPdfPagesJpeg(file,scale,q,password){
  const data=await file.arrayBuffer();
  const pdf=await pdfjsLib.getDocument(password?{data,password}:{data}).promise;
  const pages=[];
  for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i);const vp=page.getViewport({scale:1});
    const c=await renderPage(pdf,i,scale);
    const blob=await canvasJpegBlob(c,q);
    pages.push({jpeg:new Uint8Array(await blob.arrayBuffer()),width:c.width,height:c.height,
      pageW:vp.width,pageH:vp.height,margin:0});
  }
  if(pdf.destroy)await pdf.destroy();
  return pages;
}
async function convertPdfCompress(){
  const files=[...queues.PDF_COMPRESS];
  if(!files.length){statusEl.textContent="Choose File first for PDF Compress";return false;}
  const conf={high:[2.6,0.86],medium:[2.0,0.76],small:[1.4,0.6]}[$("opt-pdfcompress-q").value]||[2.0,0.76];
  for(const file of files){
    statusEl.textContent="Compressing PDF: "+file.name+" ...";
    const pages=await renderPdfPagesJpeg(file,conf[0],conf[1]);
    const out=buildImagesPdf(pages);
    if(out.length>=file.size){
      statusEl.textContent=file.name+": already small size ("+fmtKB(file.size)+"). 'Smallest size' try cheyyi. Points deduct avvaledu.";
      queues.PDF_COMPRESS=queues.PDF_COMPRESS.filter(x=>x!==file);renderLists();continue;
    }
    await chargeOne("PDF_COMPRESS");
    await downloadBlob(new Blob([out],{type:"application/pdf"}),baseName(file.name)+"_compressed.pdf");
    statusEl.textContent=file.name+": "+fmtKB(file.size)+" -> "+fmtKB(out.length)+" Done!";
    queues.PDF_COMPRESS=queues.PDF_COMPRESS.filter(x=>x!==file);renderLists();
  }
  return true;
}
let pdfLibPromise=null;
function loadPdfLib(){
  if(window.PDFLib)return Promise.resolve(window.PDFLib);
  if(!pdfLibPromise)pdfLibPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
    s.onload=()=>window.PDFLib?resolve(window.PDFLib):reject(new Error("PDF library load avvaledu. Internet check cheyyi. Points deduct avvaledu."));
    s.onerror=()=>{pdfLibPromise=null;reject(new Error("PDF library load avvaledu. Internet check cheyyi. Points deduct avvaledu."));};
    document.head.appendChild(s);
  });
  return pdfLibPromise;
}

// ---- PDF page preview: Merge / Split / Rotate-Delete / Crop ----
// Preview lone options: page select, order up/down, rotate, crop area.
const PDF_PREV_MODES=["PDF_MERGE","PDF_SPLIT","PDF_PAGES","PDF_CROP"];
const pdfPrev={};let pdfPrevToken=0;
function pdfPrevSig(files){return files.map(f=>f.name+"|"+f.size+"|"+(f.lastModified||0)).join(";;");}
function pdfPrevState(mode){
  if(!pdfPrev[mode])pdfPrev[mode]={sig:"",items:[],crop:{x:0.08,y:0.08,w:0.84,h:0.84},cropIdx:0,loading:false};
  return pdfPrev[mode];
}
function syncPdfPreviews(){for(const m of PDF_PREV_MODES){try{syncPdfPreview(m);}catch(e){}}}
function syncPdfPreview(mode){
  const wrap=$("pdfprev-"+mode);if(!wrap)return;
  const files=queues[mode]||[];const st=pdfPrevState(mode);const sig=pdfPrevSig(files);
  if(!files.length){st.sig="";st.items=[];wrap.innerHTML="";return;}
  if(st.sig===sig&&st.items.length){renderPdfPreview(mode);return;}
  st.sig=sig;st.items=[];st.cropIdx=0;st.loading=true;
  const token=++pdfPrevToken;st.token=token;
  wrap.innerHTML='<div style="font-weight:bold;margin:8px 2px 4px">📄 Page Preview loading...</div>';
  (async()=>{
    const items=[];
    for(let fi=0;fi<files.length;fi++){
      const file=files[fi];
      const data=new Uint8Array(await file.arrayBuffer());
      const pdf=await pdfjsLib.getDocument({data}).promise;
      for(let p=1;p<=pdf.numPages;p++){
        if(items.length>=120)break;
        const page=await pdf.getPage(p);
        const vp0=page.getViewport({scale:1});
        const scale=Math.min(0.45,220/Math.max(vp0.width,vp0.height));
        const vp=page.getViewport({scale});
        const c=document.createElement("canvas");c.width=Math.max(1,Math.round(vp.width));c.height=Math.max(1,Math.round(vp.height));
        const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,c.width,c.height);
        await page.render({canvasContext:x,viewport:vp}).promise;
        items.push({file,fileIdx:fi,page:p,thumb:c.toDataURL("image/jpeg",0.72),selected:true,rot:0});
        if(st.token!==token)return;
      }
      try{await pdf.destroy();}catch(e){}
    }
    if(st.token!==token||pdfPrevSig(queues[mode]||[])!==sig)return;
    st.items=items;st.loading=false;renderPdfPreview(mode);
  })().catch(e=>{if(st.token===token){st.loading=false;wrap.innerHTML='<div style="font-size:13px;margin:6px">Preview load avvaledu buddie — file password/corrupt check cheyyi. Convert try cheyachu.</div>';}});
}
function pdfPrevEsc(s){return String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));}
function renderPdfPreview(mode){
  const wrap=$("pdfprev-"+mode);if(!wrap)return;
  const st=pdfPrevState(mode);if(!st.items.length)return;
  const sel=st.items.filter(i=>i.selected).length;
  const btn=(label,fn)=>`<button type="button" class="choose" style="padding:5px 9px;font-size:13px" onclick="${fn}">${label}</button>`;
  let html='<div style="font-weight:bold;margin:8px 2px 4px">📄 Page Preview — preview meeda click chesthe full page open avuthundi, andulo edit cheyyi</div>'+
   '<div style="font-size:13px;margin:2px">'+sel+" / "+st.items.length+" pages selected"+
   (mode==="PDF_MERGE"?" • ↑↓ order marchi, ⟳ rotate cheyyi":mode==="PDF_SPLIT"?" • kavalsina pages select cheyyi, ↑↓ order, ⟳ rotate":
    mode==="PDF_PAGES"?" • pages select chesi ⟳ rotate / delete cheyyi, ↑↓ order marchachu":
    " • pages select chesi, kindha pedda preview lo crop area drag/resize cheyyi")+"</div>"+
   '<div>'+btn("Select All",`pdfPrevSelectAll('${mode}',true)`)+btn("Select None",`pdfPrevSelectAll('${mode}',false)`)+"</div>"+
   '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0">';
  st.items.forEach((it,i)=>{
    html+=`<div style="width:104px;border:2px solid ${it.selected?"#d4af37":"#888"};border-radius:10px;padding:5px;opacity:${it.selected?1:0.45}">`+
     `<div style="height:118px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;border-radius:6px;cursor:pointer" onclick="pdfPrevOpenFull('${mode}',${i})" title="Full page edit ki click cheyyi">`+
     `<img src="${it.thumb}" style="max-width:96px;max-height:114px;transform:rotate(${it.rot}deg)" alt="page ${it.page}"></div>`+
     `<div style="font-size:11px;font-weight:bold;text-align:center;margin-top:3px">⛶ Full Page Edit</div><label style="font-size:12px;font-weight:bold;display:block;margin:4px 0;word-break:break-all"><input type="checkbox" ${it.selected?"checked":""} onchange="pdfPrevToggle('${mode}',${i},this.checked)"> ${pdfPrevEsc(it.file.name)}<br>Page ${it.page}${it.rot?" • "+it.rot+"°":""}</label>`+
     `<div>${btn("↑",`pdfPrevMove('${mode}',${i},-1)`)}${btn("↓",`pdfPrevMove('${mode}',${i},1)`)}${btn("⟳",`pdfPrevRotate('${mode}',${i})`)}</div></div>`;
  });
  html+="</div>";
  if(mode==="PDF_CROP"){
    const it=st.items[Math.min(st.cropIdx,st.items.length-1)]||st.items[0];const cr=st.crop;
    html+='<div style="font-weight:bold;margin:6px 2px">✂ Crop Area — box drag chesi move cheyyi, corner drag chesi size marchi</div>'+
     `<div style="font-size:13px">Crop page: ${pdfPrevEsc(it.file.name)} Page ${it.page} • ee crop selected pages anni ki apply avuthundi</div>`+
     `<div id="pdfcrop-stage" style="position:relative;width:min(92%,430px);margin:8px auto;background:#fff;border:1px solid #888;border-radius:8px;overflow:hidden;touch-action:none">`+
     `<img src="${it.thumb}" draggable="false" style="width:100%;display:block;transform:rotate(${it.rot}deg)">`+
     `<div id="pdfcrop-box" style="position:absolute;left:${cr.x*100}%;top:${cr.y*100}%;width:${cr.w*100}%;height:${cr.h*100}%;border:3px solid #d4af37;box-shadow:0 0 0 999px rgba(0,0,0,.38);box-sizing:border-box;cursor:move">`+
     `<div id="pdfcrop-handle" style="position:absolute;right:-13px;bottom:-13px;width:26px;height:26px;border-radius:50%;background:#d4af37;border:2px solid #000;cursor:pointer"></div></div></div>`+
     '<div>'+btn("Crop Reset",`pdfPrevCropReset('${mode}')`)+"</div>";
  }
  wrap.innerHTML=html;
  if(mode==="PDF_CROP")bindPdfCropDrag(mode);
}
function bindPdfCropDrag(mode,suffix){
  suffix=suffix||"";
  const stage=$("pdfcrop-stage"+suffix),box=$("pdfcrop-box"+suffix),handle=$("pdfcrop-handle"+suffix);
  if(!stage||!box)return;const st=pdfPrevState(mode);let drag=null;
  const frac=e=>{const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
  const clamp=v=>Math.max(0,Math.min(1,v));
  const update=()=>{const cr=st.crop;cr.w=Math.max(0.05,Math.min(cr.w,1-cr.x));cr.h=Math.max(0.05,Math.min(cr.h,1-cr.y));
    cr.x=Math.max(0,Math.min(cr.x,1-cr.w));cr.y=Math.max(0,Math.min(cr.y,1-cr.h));
    box.style.left=cr.x*100+"%";box.style.top=cr.y*100+"%";box.style.width=cr.w*100+"%";box.style.height=cr.h*100+"%";
    for(const sfx of ["","-full"]){const b2=$("pdfcrop-box"+sfx);if(b2&&b2!==box){b2.style.left=cr.x*100+"%";b2.style.top=cr.y*100+"%";b2.style.width=cr.w*100+"%";b2.style.height=cr.h*100+"%";}}};
  box.addEventListener("pointerdown",e=>{e.preventDefault();const p=frac(e);
    drag={type:e.target===handle?"resize":"move",sx:p.x,sy:p.y,crop:{...st.crop}};
    if(handle)handle.classList.add("dragging-handle");
    box.style.cursor="grabbing";
    try{box.setPointerCapture(e.pointerId);}catch(err){}});
  box.addEventListener("pointermove",e=>{if(!drag)return;const p=frac(e),dx=p.x-drag.sx,dy=p.y-drag.sy;
    if(drag.type==="move"){st.crop.x=drag.crop.x+dx;st.crop.y=drag.crop.y+dy;}
    else{st.crop.w=drag.crop.w+dx;st.crop.h=drag.crop.h+dy;}
    update();});
  const end=()=>{drag=null;box.style.cursor="move";
    if(handle)handle.classList.remove("dragging-handle");};
  box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
  stage.addEventListener("pointerdown",e=>{if(e.target===box||e.target===handle)return;
    const p=frac(e);st.crop.x=clamp(p.x-st.crop.w/2);st.crop.y=clamp(p.y-st.crop.h/2);update();});
}
function pdfPrevToggle(mode,i,on){const st=pdfPrevState(mode);if(st.items[i])st.items[i].selected=!!on;renderPdfPreview(mode);}
function pdfPrevSelectAll(mode,on){pdfPrevState(mode).items.forEach(i=>i.selected=!!on);renderPdfPreview(mode);}
function pdfPrevMove(mode,i,d){const st=pdfPrevState(mode),j=i+d;
  if(j<0||j>=st.items.length)return;[st.items[i],st.items[j]]=[st.items[j],st.items[i]];
  if(st.cropIdx===i)st.cropIdx=j;else if(st.cropIdx===j)st.cropIdx=i;renderPdfPreview(mode);}
function pdfPrevRotate(mode,i){const st=pdfPrevState(mode);if(st.items[i])st.items[i].rot=(st.items[i].rot+90)%360;renderPdfPreview(mode);}
function pdfPrevPick(mode,i){pdfPrevState(mode).cropIdx=i;if(mode==="PDF_CROP")renderPdfPreview(mode);}
function pdfPrevCropReset(mode){pdfPrevState(mode).crop={x:0.08,y:0.08,w:0.84,h:0.84};renderPdfPreview(mode);}

function pdfPrevRotateDir(mode,i,d){const st=pdfPrevState(mode);if(st.items[i])st.items[i].rot=((st.items[i].rot+d)%360+360)%360;renderPdfPreview(mode);pdfPrevRenderFull();}
function pdfPrevDeletePage(mode,i){
  const st=pdfPrevState(mode);
  if(st.items.length<=1){statusEl.textContent="Anni pages delete cheyyalemu buddie, kammanisam 1 page undali.";return;}
  st.items.splice(i,1);
  if(st.cropIdx>=st.items.length)st.cropIdx=st.items.length-1;
  if(pdfFull.idx>=st.items.length)pdfFull.idx=st.items.length-1;
  renderPdfPreview(mode);pdfPrevRenderFull();
  statusEl.textContent="Page delete chesanu buddie — output lo ee page radu.";
}
// ---- PDF preview full-page edit: thumbnail click -> full page, edit ikkade ----
// Same state (pdfPrev items/crop) eh edit avuthundi, anduke thumbnail preview
// ki and final conversion ki changes automatic ga reflect avuthayi.
const pdfFull={mode:null,idx:0};
function pdfFullTheme(){
  const light=document.documentElement.getAttribute("data-theme")==="light";
  return light?{bg:"rgba(23,32,51,.72)",panel:"#ffffff",text:"#172033",muted:"#475569",border:"#93c5fd"}
              :{bg:"rgba(0,0,0,.82)",panel:"#1a1a1a",text:"#fff8e6",muted:"#e8d9a8",border:"#c9a227"};
}
function pdfPrevOpenFull(mode,i){
  const st=pdfPrevState(mode);if(!st.items[i])return;
  pdfFull.mode=mode;pdfFull.idx=i;st.cropIdx=i;
  let ov=$("pdf-full-overlay");
  if(!ov){ov=document.createElement("div");ov.id="pdf-full-overlay";document.body.appendChild(ov);
    ov.addEventListener("click",e=>{if(e.target===ov)pdfPrevCloseFull();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")pdfPrevCloseFull();});}
  ov.style.cssText="position:fixed;inset:0;z-index:9999;overflow:auto;padding:10px;box-sizing:border-box;background:"+pdfFullTheme().bg;
  ov.style.display="block";document.body.style.overflow="hidden";
  pdfPrevRenderFull();pdfPrevLoadFullImage(mode,i);
}
function pdfPrevCloseFull(){
  const ov=$("pdf-full-overlay");if(ov)ov.style.display="none";
  document.body.style.overflow="";
  if(pdfFull.mode)renderPdfPreview(pdfFull.mode);
  pdfFull.mode=null;
}
async function pdfPrevLoadFullImage(mode,i){
  const st=pdfPrevState(mode),it=st.items[i];if(!it||it.full)return;
  try{
    const data=new Uint8Array(await it.file.arrayBuffer());
    const pdf=await pdfjsLib.getDocument({data}).promise;
    const page=await pdf.getPage(it.page);
    const vp0=page.getViewport({scale:1});
    const scale=Math.min(2.2,1100/Math.max(vp0.width,vp0.height));
    const vp=page.getViewport({scale});
    const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
    const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:x,viewport:vp}).promise;
    try{await pdf.destroy();}catch(e){}
    it.full=c.toDataURL("image/jpeg",0.88);
    if(pdfFull.mode===mode&&pdfFull.idx===i)pdfPrevRenderFull();
  }catch(e){/* thumb eh full page lo kanipistundi, edit pani chestundi */}
}
function pdfPrevFullNav(d){
  const st=pdfPrevState(pdfFull.mode);const j=pdfFull.idx+d;
  if(j<0||j>=st.items.length)return;
  pdfFull.idx=j;st.cropIdx=j;pdfPrevRenderFull();pdfPrevLoadFullImage(pdfFull.mode,j);
}
function pdfPrevFullToggle(on){
  const st=pdfPrevState(pdfFull.mode),it=st.items[pdfFull.idx];
  if(it)it.selected=!!on;renderPdfPreview(pdfFull.mode);pdfPrevRenderFull();
}
function pdfPrevFullMove(d){
  pdfPrevMove(pdfFull.mode,pdfFull.idx,d);
  const st=pdfPrevState(pdfFull.mode),j=pdfFull.idx+d;
  if(j>=0&&j<st.items.length)pdfFull.idx=j;
  pdfPrevRenderFull();
}
function pdfPrevRenderFull(){
  const ov=$("pdf-full-overlay");if(!ov||!pdfFull.mode)return;
  const mode=pdfFull.mode,st=pdfPrevState(mode),it=st.items[pdfFull.idx];
  if(!it){pdfPrevCloseFull();return;}
  const t=pdfFullTheme();
  const btn=(label,fn,active)=>`<button type="button" class="choose" style="padding:9px 13px;font-size:15px;min-height:44px;${active?"outline:3px solid #d4af37;":""}" onclick="${fn}">${label}</button>`;
  const src=it.full||it.thumb;
  let stage;
  if(mode==="PDF_CROP"){
    const cr=st.crop;
    stage=`<div id="pdfcrop-stage-full" style="position:relative;width:min(96vw,760px);margin:8px auto;background:#fff;border:2px solid ${t.border};border-radius:10px;overflow:hidden;touch-action:none">`+
     `<img src="${src}" draggable="false" style="width:100%;display:block;transform:rotate(${it.rot}deg)">`+
     `<div id="pdfcrop-box-full" style="position:absolute;left:${cr.x*100}%;top:${cr.y*100}%;width:${cr.w*100}%;height:${cr.h*100}%;border:3px solid #d4af37;box-shadow:0 0 0 999px rgba(0,0,0,.38);box-sizing:border-box;cursor:move">`+
     `<div id="pdfcrop-handle-full" style="position:absolute;right:-15px;bottom:-15px;width:30px;height:30px;border-radius:50%;background:#d4af37;border:2px solid #000;cursor:pointer"></div></div></div>`+
     `<div style="text-align:center">${btn("Crop Reset",`pdfPrevCropReset('${mode}');pdfPrevRenderFull()`)}</div>`;
  }else{
    stage=`<div style="text-align:center;overflow:auto;padding:14px 4px"><img src="${src}" alt="Page ${it.page}" style="max-width:min(96vw,760px);max-height:calc(100vh - 250px);background:#fff;border:2px solid ${t.border};border-radius:10px;transform:rotate(${it.rot}deg)"></div>`;
  }
  ov.innerHTML=`<div style="max-width:840px;margin:0 auto;background:${t.panel};color:${t.text};border:2px solid ${t.border};border-radius:16px;padding:12px;box-sizing:border-box">`+
   `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">`+
   `<div style="font-weight:900;font-size:18px">⛶ Full Page Edit — ${pdfPrevEsc(it.file.name)}<br><span style="font-size:14px;color:${t.muted}">Page ${it.page} • ${pdfFull.idx+1} / ${st.items.length}${it.rot?" • "+it.rot+"°":""} • ${it.selected?"Selected ✓":"Not selected"}</span></div>`+
   btn("✕ Close","pdfPrevCloseFull()")+"</div>"+
   `<div style="font-size:13px;color:${t.muted};margin:6px 2px">Ikkada chesina edit thumbnail preview ki, final output ki kuda alage vastundi buddie.</div>`+
   `<div style="text-align:center">`+
   btn("◀ Prev","pdfPrevFullNav(-1)")+btn("Next ▶","pdfPrevFullNav(1)")+
   btn("⟲ Rotate Left",`pdfPrevRotateDir('${mode}',${pdfFull.idx},-90)`)+
   btn("⟳ Rotate Right",`pdfPrevRotateDir('${mode}',${pdfFull.idx},90)`)+
   `<label style="font-size:15px;font-weight:bold;display:inline-block;padding:8px"><input type="checkbox" ${it.selected?"checked":""} onchange="pdfPrevFullToggle(this.checked)" style="width:20px;height:20px;vertical-align:middle"> Select ee page</label>`+
   btn("↑ Order",`pdfPrevFullMove(-1)`)+btn("↓ Order",`pdfPrevFullMove(1)`)+
   (mode==="PDF_PAGES"?btn("🗑 Delete ee page",`pdfPrevDeletePage('${mode}',${pdfFull.idx})`):"")+
   `</div>`+stage+
   `<div style="text-align:center">${btn("✕ Close — thumbnails ki vellu","pdfPrevCloseFull()")}</div></div>`;
  if(mode==="PDF_CROP")bindPdfCropDrag(mode,"-full");
}
// ---- PDF OCR Editor full-page edit: editor wrap eh modal loki move avuthundi ----
// Same editor state/tools, anduke original-text/scan-text/add/draw anni pani chestayi.
let ocrFullHome=null;
function ocrEditOpenFull(){
  const wrap=$("ocredit-wrap");if(!wrap||!ocrEdit.pages.length)return;
  let ov=$("ocr-full-overlay");
  if(!ov){ov=document.createElement("div");ov.id="ocr-full-overlay";document.body.appendChild(ov);
    ov.addEventListener("click",e=>{if(e.target===ov)ocrEditCloseFull();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")ocrEditCloseFull();});}
  const t=pdfFullTheme();
  ov.style.cssText="position:fixed;inset:0;z-index:9999;overflow:auto;padding:10px;box-sizing:border-box;background:"+t.bg;
  ov.innerHTML=`<div style="max-width:900px;margin:0 auto;background:${t.panel};color:${t.text};border:2px solid ${t.border};border-radius:16px;padding:12px;box-sizing:border-box">`+
   `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">`+
   `<div style="font-weight:900;font-size:18px">⛶ Full Page Edit — PDF OCR Editor</div>`+
   `<button type="button" class="choose" style="padding:9px 13px;font-size:15px;min-height:44px" onclick="ocrEditCloseFull()">✕ Close</button></div>`+
   `<div id="ocr-full-slot"></div>`+
   `<div style="text-align:center"><button type="button" class="choose" style="padding:9px 13px;font-size:15px;min-height:44px" onclick="ocrEditCloseFull()">✕ Close — preview ki vellu</button></div></div>`;
  ocrFullHome={parent:wrap.parentNode,next:wrap.nextSibling};
  $("ocr-full-slot").appendChild(wrap);
  ov.style.display="block";document.body.style.overflow="hidden";
  const c=$("ocredit-canvas");if(c)c.style.maxWidth="min(96vw,820px)";
}
function ocrEditCloseFull(){
  const ov=$("ocr-full-overlay");if(!ov||ov.style.display==="none")return;
  const wrap=$("ocredit-wrap");
  if(wrap&&ocrFullHome&&ocrFullHome.parent){
    if(ocrFullHome.next&&ocrFullHome.next.parentNode===ocrFullHome.parent)ocrFullHome.parent.insertBefore(wrap,ocrFullHome.next);
    else ocrFullHome.parent.appendChild(wrap);
    const c=$("ocredit-canvas");if(c)c.style.maxWidth="560px";
  }
  ocrFullHome=null;ov.style.display="none";document.body.style.overflow="";
}

function pdfPrevSelected(mode,files){
  const st=pdfPrevState(mode);
  if(st.sig!==pdfPrevSig(files)||!st.items.length)return null;
  return st.items.filter(i=>i.selected);
}
function pdfCropBoxFor(pageW,pageH,rot,crop){
  const r=((rot%360)+360)%360;
  const inv=(dx,dy)=>r===90?[dy,dx]:r===180?[1-dx,dy]:r===270?[1-dy,1-dx]:[dx,1-dy];
  const a=inv(crop.x,crop.y),b=inv(crop.x+crop.w,crop.y+crop.h);
  const x=Math.min(a[0],b[0])*pageW,y=Math.min(a[1],b[1])*pageH;
  return{x,y,width:Math.abs(b[0]-a[0])*pageW,height:Math.abs(b[1]-a[1])*pageH};
}
async function pdfPrevCopyOrdered(lib,items,applyCrop){
  const out=await lib.PDFDocument.create();const cache=new Map();
  for(const it of items){
    if(!cache.has(it.file))cache.set(it.file,await lib.PDFDocument.load(await it.file.arrayBuffer(),{ignoreEncryption:true}));
    const src=cache.get(it.file);
    const[copied]=await out.copyPages(src,[it.page-1]);out.addPage(copied);
    const orig=copied.getRotation().angle||0,total=((orig+(it.rot||0))%360+360)%360;
    if(applyCrop){
      const size=copied.getSize();const box=pdfCropBoxFor(size.width,size.height,total,applyCrop);
      copied.setCropBox(box.x,box.y,box.width,box.height);
      copied.setMediaBox(box.x,box.y,box.width,box.height);
    }
    copied.setRotation(lib.degrees(total));
  }
  return out;
}
async function convertPdfMerge(){
  const files=[...queues.PDF_MERGE];
  if(files.length<2){statusEl.textContent="Merge ki kammanisam 2 PDF files Choose/Add cheyyi";return false;}
  const selected=pdfPrevSelected("PDF_MERGE",files);
  if(selected&&!selected.length)throw new Error("Preview lo kammanisam 1 page select cheyyi buddie."+NO_CHARGE_MSG);
  statusEl.textContent="Merging "+files.length+" PDFs ...";
  const lib=await loadPdfLib(); // before charging
  let out;
  if(selected){out=await pdfPrevCopyOrdered(lib,selected,null);}
  else{
    out=await lib.PDFDocument.create();
    for(const file of files){
      const src=await lib.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true});
      const copied=await out.copyPages(src,src.getPageIndices());
      copied.forEach(pg=>out.addPage(pg));
    }
  }
  const bytes=await out.save();
  await chargeOne("PDF_MERGE"); // 1 point per merge
  await downloadBlob(new Blob([bytes],{type:"application/pdf"}),"merged.pdf");
  queues.PDF_MERGE=[];renderLists();
  return true;
}
async function convertPdfSplit(){
  const files=[...queues.PDF_SPLIT];
  if(!files.length){statusEl.textContent="Choose File first for PDF Split";return false;}
  const type=$("opt-pdfsplit-type").value;
  const selected=pdfPrevSelected("PDF_SPLIT",files);
  if(selected&&!selected.length)throw new Error("Preview lo kammanisam 1 page select cheyyi buddie."+NO_CHARGE_MSG);
  const lib=type==="pdf"?await loadPdfLib():null;
  // Build every output first (preview order), charge per source PDF after.
  const outs=[];const chargeFiles=new Set();
  if(selected){
    let n=0;
    for(const it of selected){
      n++;statusEl.textContent="Splitting PDF page "+it.page+" ...";
      const base=baseName(it.file.name);chargeFiles.add(it.file);
      if(type==="jpg"){
        const data=new Uint8Array(await it.file.arrayBuffer());
        const pdf=await pdfjsLib.getDocument({data}).promise;
        const page=await pdf.getPage(it.page);
        const vp=page.getViewport({scale:3});
        let c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
        const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,c.width,c.height);
        await page.render({canvasContext:x,viewport:vp}).promise;
        try{await pdf.destroy();}catch(e){}
        if(it.rot){const r=document.createElement("canvas");
          const swap=it.rot%180!==0;r.width=swap?c.height:c.width;r.height=swap?c.width:c.height;
          const rx=r.getContext("2d");rx.fillStyle="white";rx.fillRect(0,0,r.width,r.height);
          rx.translate(r.width/2,r.height/2);rx.rotate(it.rot*Math.PI/180);rx.drawImage(c,-c.width/2,-c.height/2);c=r;}
        const blob=await new Promise(res=>c.toBlob(res,"image/jpeg",0.95));
        outs.push({blob,name:base+"_page"+it.page+".jpg"});
      }else{
        const one=await pdfPrevCopyOrdered(lib,[it],null);
        outs.push({blob:new Blob([await one.save()],{type:"application/pdf"}),name:base+"_page"+it.page+".pdf"});
      }
    }
  }else{
    for(const file of files){
      statusEl.textContent="Splitting PDF: "+file.name+" ...";
      const base=baseName(file.name);chargeFiles.add(file);
      if(type==="jpg"){
        const pages=await renderPdfPagesJpeg(file,3,0.95);
        pages.forEach((p,i)=>outs.push({blob:new Blob([p.jpeg],{type:"image/jpeg"}),name:base+"_page"+(i+1)+".jpg"}));
      }else{
        const src=await lib.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true});
        for(let i=0;i<src.getPageCount();i++){
          const one=await lib.PDFDocument.create();
          const[copied]=await one.copyPages(src,[i]);one.addPage(copied);
          outs.push({blob:new Blob([await one.save()],{type:"application/pdf"}),name:base+"_page"+(i+1)+".pdf"});
        }
      }
    }
  }
  for(const f of chargeFiles)await chargeOne("PDF_SPLIT"); // 1 point per PDF
  for(const o of outs)await downloadBlob(o.blob,o.name);
  queues.PDF_SPLIT=[];renderLists();
  return true;
}
async function convertPdfPages(){
  const files=[...queues.PDF_PAGES];
  if(!files.length){statusEl.textContent="Choose File first for PDF Rotate / Delete Pages";return false;}
  const action=$("opt-pdfpages-action").value;
  const pagesText=$("opt-pdfpages-pages").value;
  const lib=await loadPdfLib(); // before charging: CDN fail = no charge
  const st=pdfPrevState("PDF_PAGES");
  const hasPreview=st.sig===pdfPrevSig(files)&&st.items.length>0;
  for(const file of files){
    statusEl.textContent="PDF pages update chestunna: "+file.name+" ...";
    let out;
    if(hasPreview){
      const mine=st.items.filter(i=>i.file===file);
      if(action==="delete"){
        const keep=mine.filter(i=>!i.selected);
        if(!keep.length)throw new Error("Anni pages delete cheyyalemu buddie. Kammanisam 1 page undali."+NO_CHARGE_MSG);
        if(keep.length===mine.length)throw new Error("Preview lo delete cheyyalsina pages select cheyyi buddie."+NO_CHARGE_MSG);
        out=await pdfPrevCopyOrdered(lib,keep,null);
      }else{
        const angle=action==="rotate180"?180:action==="rotate270"?270:90;
        const anyRot=mine.some(i=>i.rot);
        const items=mine.map(i=>({...i,rot:anyRot?i.rot:(i.selected?angle:0)}));
        out=await pdfPrevCopyOrdered(lib,items,null);
      }
    }else{
      let src;
      try{src=await lib.PDFDocument.load(await file.arrayBuffer());}
      catch(e){throw new Error(file.name+": "+friendlyError(e));}
      const total=src.getPageCount();
      const pages=parsePageList(pagesText,total,action!=="delete");
      if(action==="delete"&&pages.length>=total)
        throw new Error("Anni pages delete cheyyalemu buddie. Kammanisam 1 page undali."+NO_CHARGE_MSG);
      if(action==="delete"){
        [...pages].sort((a,b)=>b-a).forEach(p=>src.removePage(p-1));
      }else{
        const angle=action==="rotate180"?180:action==="rotate270"?270:90;
        pages.forEach(p=>{const pg=src.getPage(p-1);
          pg.setRotation(lib.degrees(((pg.getRotation().angle||0)+angle)%360));});
      }
      out=src;
    }
    const bytes=await out.save(); // output ready before charging
    await chargeOne("PDF_PAGES"); // 1 point / PDF
    await downloadBlob(new Blob([bytes],{type:"application/pdf"}),
      baseName(file.name)+(action==="delete"?"_pages-deleted.pdf":"_rotated.pdf"));
    queues.PDF_PAGES=queues.PDF_PAGES.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertPdfCrop(){
  const files=[...queues.PDF_CROP];
  if(!files.length){statusEl.textContent="Choose File first for PDF Crop";return false;}
  const lib=await loadPdfLib(); // before charging
  const st=pdfPrevState("PDF_CROP");
  const selected=pdfPrevSelected("PDF_CROP",files);
  if(selected&&!selected.length)throw new Error("Preview lo kammanisam 1 page select cheyyi buddie."+NO_CHARGE_MSG);
  for(const file of files){
    statusEl.textContent="PDF crop chestunna: "+file.name+" ...";
    let items=selected?selected.filter(i=>i.file===file):null;
    if(!items||!items.length){
      const src=await lib.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true});
      items=src.getPageIndices().map(i=>({file,page:i+1,selected:true,rot:0}));
    }
    const out=await pdfPrevCopyOrdered(lib,items,st.crop);
    const bytes=await out.save(); // output ready before charging
    await chargeOne("PDF_CROP"); // 1 point / PDF
    await downloadBlob(new Blob([bytes],{type:"application/pdf"}),baseName(file.name)+"_cropped.pdf");
    queues.PDF_CROP=queues.PDF_CROP.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertImgFormat(){
  const files=[...queues.IMG_FORMAT];
  if(!files.length){statusEl.textContent="Choose File first for JPG / JPEG / PNG / WebP Converter";return false;}
  const type=$("opt-imgformat-type").value;
  const removeBg=type==="png_remove";
  const mime=(type==="png"||removeBg)?"image/png":type==="webp"?"image/webp":"image/jpeg";
  for(const file of files){
    statusEl.textContent="Format marchutunna: "+file.name+" ...";
    const loaded=await loadImageFile(file); // validate before charging
    try{
      const scale=Math.min(1,4000/Math.max(loaded.width,loaded.height));
      const c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(loaded.width*scale));c.height=Math.max(1,Math.round(loaded.height*scale));
      const x=c.getContext("2d");
      if(type==="jpg"||type==="jpeg"){x.fillStyle="white";x.fillRect(0,0,c.width,c.height);}
      x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
      x.drawImage(loaded.img,0,0,c.width,c.height);
      if(removeBg)await removeBackgroundAI(c);
      const blob=await new Promise(r=>c.toBlob(r,mime,0.95));
      if(!blob||blob.type!==mime)
        throw new Error(file.name+": ee browser lo PNG support ledu buddie. JPG/JPEG try cheyyi."+NO_CHARGE_MSG);
      await chargeOne("IMG_FORMAT"); // 1 point / image, after output ready
      await downloadBlob(blob,baseName(file.name)+(removeBg?"_transparent.png":"."+type));
      statusEl.textContent=file.name+": "+(removeBg?"Remove background transparent PNG":type.toUpperCase())+" ready, "+fmtKB(blob.size);
    }finally{URL.revokeObjectURL(loaded.url);}
    queues.IMG_FORMAT=queues.IMG_FORMAT.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function ocrCanvasText(Tesseract,canvas,label){
  return ocrBestText(Tesseract,canvas,label,ocrSelectedLangs("opt-ocreditor-lang"));
}
// ---- PDF OCR Editor: uploaded document preview + edit anything ----
// Preview lone: text add/edit/move/resize, image add/move/resize,
// white cover (old text/image hide), pen draw, undo, delete.
// Convert OCR tarvata edited pages PDF / JPEG / Word download avuthayi.
const ocrEdit={sig:"",file:null,pages:[],idx:0,sel:-1,selLine:-1,tool:"edittext",token:0,loading:false,ocrDone:false,locked:false};
function ocrEditPage(){return ocrEdit.pages[ocrEdit.idx]||null;}
function ocrEditSig(f){return f?f.name+"|"+f.size+"|"+(f.lastModified||0):"";}
function syncOcrEditPreview(){
  const wrap=$("ocredit-wrap");if(!wrap)return;
  if(ocrEdit.locked)return;
  const files=queues.OCR_EDITOR||[];
  if(!files.length){
    if(ocrEdit.pages.length){renderOcrEdit();return;} // OCR ayyaka edit/download kosam preview untundi
    ocrEdit.sig="";ocrEdit.file=null;wrap.innerHTML="";return;
  }
  const file=files[0],sig=ocrEditSig(file);
  if(ocrEdit.sig===sig&&ocrEdit.pages.length){renderOcrEdit();return;}
  ocrEdit.sig=sig;ocrEdit.file=file;ocrEdit.pages=[];ocrEdit.idx=0;ocrEdit.sel=-1;ocrEdit.selLine=-1;ocrEdit.tool="edittext";ocrEdit.ocrDone=false;ocrEdit.loading=true;
  const token=++ocrEdit.token;
  wrap.innerHTML='<div style="font-weight:bold;margin:8px 2px">📄 Document Preview loading...</div>';
  (async()=>{
    const pages=[];
    if(/\.pdf$/i.test(file.name)||file.type==="application/pdf"){
      const data=await file.arrayBuffer();
      const pdf=await pdfjsLib.getDocument({data}).promise;
      for(let i=1;i<=Math.min(pdf.numPages,60);i++){
        const page=await pdf.getPage(i);
        const baseVp=page.getViewport({scale:1});
        const scale=Math.min(2.2,3400/baseVp.width,4800/baseVp.height);
        const vp=page.getViewport({scale});
        const base=document.createElement("canvas");
        base.width=Math.round(vp.width);base.height=Math.round(vp.height);
        const bx=base.getContext("2d");bx.fillStyle="white";bx.fillRect(0,0,base.width,base.height);
        await page.render({canvasContext:bx,viewport:vp}).promise;
        let lines=[];
        try{const tc=await page.getTextContent();
          const fontMap={};
          for(const fn of [...new Set((tc.items||[]).map(it=>it.fontName).filter(Boolean))]){
            try{const f=(page.commonObjs&&page.commonObjs.has(fn)&&page.commonObjs.get(fn))||(page.objs&&page.objs.has(fn)&&page.objs.get(fn));
              if(f)fontMap[fn]={name:f.name||"",loadedName:f.loadedName||"",fallbackName:f.fallbackName||"",bold:!!f.bold,italic:!!f.italic,black:!!f.black};
            }catch(e){}
          }
          lines=ocrEditGroupTextItems(tc.items||[],tc.styles||{},vp.transform,scale,base.width,base.height,fontMap);
          lines.forEach(ln=>ocrEditSampleLineColours(base,ln));
        }catch(e){lines=[];}
        pages.push({base,objects:[],undo:[],lines});
      }
      if(pdf.destroy)await pdf.destroy();
    }else{
      const loaded=await loadImageFile(file);
      try{pages.push({base:imageToCanvas(loaded,2400),objects:[],undo:[],lines:[]});}
      finally{URL.revokeObjectURL(loaded.url);}
    }
    if(ocrEdit.token!==token)return;
    ocrEdit.pages=pages;ocrEdit.loading=false;renderOcrEdit();
  })().catch(e=>{
    if(ocrEdit.token!==token)return;
    ocrEdit.loading=false;ocrEdit.sig="";
    wrap.innerHTML='<div style="font-size:13px;margin:6px">Preview load avvaledu buddie — file password/corrupt check cheyyi. Convert try cheyachu.</div>';
  });
}

// ---- Original PDF text edit: line detect + same font/style redraw ----
// Text unna PDF lo prathi line ni click chesi edit cheyachu. Original
// font family (serif/sans/mono), bold/italic, size, colour, position
// preserve chestundi. Scanned PDF/image lo text layer ledu kabatti
// original font tho direct edit avvadu (OCR + Add Text use cheyyali).

// Any language/script: text lo unna script batti correct font stack +
// direction (Urdu/Arabic/Hebrew RTL). Device lo unna system fonts eh
// vaduthundi, anduke font shape device batti chinna difference undachu.
const OCR_SCRIPT_FONTS=[
 [/[\u0900-\u097F]/,"'Nirmala UI','Mangal','Noto Sans Devanagari'"],
 [/[\u0980-\u09FF]/,"'Nirmala UI','Vrinda','Noto Sans Bengali'"],
 [/[\u0A00-\u0A7F]/,"'Raavi','Noto Sans Gurmukhi'"],
 [/[\u0A80-\u0AFF]/,"'Shruti','Noto Sans Gujarati'"],
 [/[\u0B00-\u0B7F]/,"'Kalinga','Noto Sans Oriya'"],
 [/[\u0B80-\u0BFF]/,"'Latha','Noto Sans Tamil'"],
 [/[\u0C00-\u0C7F]/,"'Gautami','Noto Sans Telugu'"],
 [/[\u0C80-\u0CFF]/,"'Tunga','Noto Sans Kannada'"],
 [/[\u0D00-\u0D7F]/,"'Kartika','Noto Sans Malayalam'"],
 [/[\u0D80-\u0DFF]/,"'Iskoola Pota','Noto Sans Sinhala'"],
 [/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/,"'Segoe UI','Noto Naskh Arabic','Noto Sans Arabic'"],
 [/[\u0590-\u05FF]/,"'Segoe UI','Noto Sans Hebrew'"],
 [/[\u0400-\u04FF]/,"'Segoe UI','Noto Sans'"],
 [/[\u0370-\u03FF]/,"'Segoe UI','Noto Sans'"],
 [/[\u4E00-\u9FFF\u3400-\u4DBF]/,"'Microsoft YaHei','PingFang SC','Noto Sans CJK SC'"],
 [/[\u3040-\u30FF]/,"'Yu Gothic','Hiragino Sans','Noto Sans CJK JP'"],
 [/[\uAC00-\uD7AF]/,"'Malgun Gothic','Apple SD Gothic Neo','Noto Sans CJK KR'"],
 [/[\u0E00-\u0E7F]/,"'Leelawadee UI','Noto Sans Thai'"],
 [/[\u0E80-\u0EFF]/,"'Leelawadee UI','Noto Sans Lao'"],
 [/[\u1780-\u17FF]/,"'Leelawadee UI','Noto Sans Khmer'"],
 [/[\u1000-\u109F]/,"'Myanmar Text','Noto Sans Myanmar'"],
 [/[\u0530-\u058F]/,"'Sylfaen','Noto Sans Armenian'"],
 [/[\u10A0-\u10FF]/,"'Sylfaen','Noto Sans Georgian'"],
 [/[\u1200-\u137F]/,"'Ebrima','Noto Sans Ethiopic'"]];
function ocrScriptFont(text,base){
  const s=String(text||"");
  for(const[re,fonts]of OCR_SCRIPT_FONTS)
    if(re.test(s))return fonts+","+(base||"Arial,Helvetica,sans-serif");
  return base||"Arial,Helvetica,sans-serif";
}
function ocrTextDir(text){
  const s=String(text||"");
  const rtl=(s.match(/[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g)||[]).length;
  const ltr=(s.match(/[A-Za-z\u0900-\u0DFF\u4E00-\u9FFF]/g)||[]).length;
  return rtl>ltr?"rtl":"ltr";
}
function ocrNoSpaceJoin(a,b){
  // CJK/Thai lanti scripts ki words madhya space veyyadu; combining
  // marks (matra) mundu kuda space veyyadu.
  return /[\u4E00-\u9FFF\u3040-\u30FF\u0E00-\u0E7F\u0E80-\u0EFF\u1780-\u17FF]$/.test(a)||
         /^[\u4E00-\u9FFF\u3040-\u30FF\u0E00-\u0E7F\u0E80-\u0EFF\u1780-\u17FF\p{M}]/u.test(b);
}
function ocrEditCleanFontName(raw){
  return String(raw||"").replace(/^[A-Z]{6}\+/,"").trim();
}
function ocrEditFontStack(text,family,generic){
  const script=ocrScriptFont(text,"");
  const parts=[];
  if(family)parts.push("'"+String(family).replace(/'/g,"")+"'");
  if(script&&script!=="Arial,Helvetica,sans-serif")parts.push(script);
  parts.push(generic||"Arial,Helvetica,sans-serif");
  return [...new Set(parts.join(",").split(","))].join(",");
}
function ocrEditFontStyle(fontName,style,info,text){
  // PDF loni original font name/style auto-detect. Default ga size,
  // weight (bold), italic, family emi marchamu; user marchithe matrame.
  const rawName=ocrEditCleanFontName((info&&info.name)||"");
  const genericName=String((style&&style.fontFamily)||"");
  const probe=rawName+" "+String(fontName||"")+" "+genericName;
  let weight=400;
  if(/black|heavy/i.test(probe)||(info&&info.black))weight=900;
  else if(/extra[-\s]?bold|ultra[-\s]?bold/i.test(probe))weight=800;
  else if(/bold/i.test(probe)||(info&&info.bold))weight=700;
  else if(/semi[-\s]?bold|demi[-\s]?bold/i.test(probe))weight=600;
  else if(/medium/i.test(probe))weight=500;
  else if(/light/i.test(probe))weight=300;
  else if(/thin/i.test(probe))weight=100;
  const italic=/italic|oblique/i.test(probe)||!!(info&&info.italic);
  let family=rawName.split(/[-,]/)[0]
    .replace(/(PS|MT|Std)$/i,"")
    .replace(/(Bold|Italic|Oblique|Black|Heavy|Light|Thin|Medium|Regular)$/i,"")
    .replace(/([a-z])([A-Z])/g,"$1 $2").replace(/\s+/g," ").trim();
  const known={"Times New Roman":"Times New Roman","TimesNewRoman":"Times New Roman",
    "Liberation Serif":"Liberation Serif","Liberation Sans":"Liberation Sans",
    "Deja Vu Sans":"DejaVu Sans","Deja Vu Serif":"DejaVu Serif",
    "Noto Sans":"Noto Sans","Noto Serif":"Noto Serif","Segoe UI":"Segoe UI",
    "Book Antiqua":"Book Antiqua","Palatino Linotype":"Palatino Linotype"};
  if(known[family])family=known[family];
  family=family.replace(/^Deja Vu /,"DejaVu ").replace(/^Liberation (Sans|Serif) Condensed$/,"Liberation $1");
  let generic="Arial,Helvetica,sans-serif";
  const probeFamily=rawName+" "+String(fontName||"");
  if(/courier|mono|consolas|menlo/i.test(probeFamily)||genericName==="monospace")generic="'Courier New',Courier,monospace";
  else if(/times|georgia|garamond|serif|roman|book|palatino|cambria/i.test(probeFamily)||genericName==="serif")generic="'Times New Roman',Times,serif";
  else if(/verdana/i.test(probe))generic="Verdana,Geneva,sans-serif";
  else if(/tahoma/i.test(probe))generic="Tahoma,Geneva,sans-serif";
  if(!family)family=genericName&&!/sans-serif|serif|monospace/i.test(genericName)?genericName:"";
  return {fontName:rawName||ocrEditCleanFontName(fontName)||family||"Original Font",
    family:family||"",font:ocrEditFontStack(text,family,generic),
    weight,bold:weight>=700,italic};
}
function ocrEditFontFamily(fontName,style,text){
  return ocrEditFontStyle(fontName,style,null,text).font;
}
function ocrEditGroupTextItems(items,styles,vpTransform,scale,W,H,fontMap){
  const segs=[];
  for(const it of items){
    const str=String(it.str||"");if(!str.trim())continue;
    const t=it.transform||[1,0,0,1,0,0];
    // viewport transform x item transform (baseline origin, font height)
    const a=vpTransform[0]*t[0]+vpTransform[2]*t[1],b=vpTransform[1]*t[0]+vpTransform[3]*t[1];
    const c=vpTransform[0]*t[2]+vpTransform[2]*t[3],d=vpTransform[1]*t[2]+vpTransform[3]*t[3];
    const e=vpTransform[0]*t[4]+vpTransform[2]*t[5]+vpTransform[4];
    const f=vpTransform[1]*t[4]+vpTransform[3]*t[5]+vpTransform[5];
    const fontH=Math.max(4,Math.hypot(c,d));
    const w=Math.max(2,(it.width||0)*scale);
    const style=styles[it.fontName]||{};
    const fs=ocrEditFontStyle(it.fontName,style,(fontMap||{})[it.fontName],str);
    segs.push({text:str,x:e,y:f-fontH*0.82,w,h:fontH*1.12,baseline:f,fontH,
      sizePt:fontH/Math.max(0.01,scale||1),
      font:fs.font,family:fs.family,fontName:fs.fontName,weight:fs.weight,
      bold:fs.bold,italic:fs.italic});
  }
  segs.sort((p,q)=>(p.baseline-q.baseline)||(p.x-q.x));
  const lines=[];
  for(const sg of segs){
    let ln=null;
    for(let i=lines.length-1;i>=0;i--){const L=lines[i];
      if(Math.abs(L.baseline-sg.baseline)<=Math.max(3,sg.fontH*0.4)&&
         sg.x-(L.x+L.w)<=Math.max(14,sg.fontH*2.6)&&sg.x>=L.x-4&&
         Math.abs(L.fontH-sg.fontH)<=Math.max(2,sg.fontH*0.25)&&L.fontName===sg.fontName&&L.weight===sg.weight&&L.italic===sg.italic){ln=L;break;}
    }
    if(!ln){
      ln={id:lines.length,text:"",parts:[],x:sg.x,y:sg.y,w:0,h:sg.h,baseline:sg.baseline,
        fontH:sg.fontH,sizePt:sg.sizePt,font:sg.font,family:sg.family,fontName:sg.fontName,
        weight:sg.weight,bold:sg.bold,italic:sg.italic,
        color:"#111111",bg:"#ffffff"};
      lines.push(ln);
    }
    const gap=sg.x-(ln.x+ln.w);
    ln.parts.push({text:sg.text,gap,x:sg.x,w:sg.w,fontH:sg.fontH});
    ln.w=Math.max(ln.w,sg.x+sg.w-ln.x);
    ln.y=Math.min(ln.y,sg.y);ln.h=Math.max(ln.h,sg.y+sg.h-ln.y);
    ln.baseline=Math.max(ln.baseline,sg.baseline);
  }
  for(const L of lines){
    const raw=L.parts.map(p=>p.text).join("");
    const ordered=ocrTextDir(raw)==="rtl"?[...L.parts].reverse():L.parts;
    L.text="";
    ordered.forEach((p,i)=>{
      const gap=i?(ocrTextDir(raw)==="rtl"?ordered[i-1].x-(p.x+p.w):p.gap):0;
      if(i&&gap>p.fontH*0.28&&!/\s$/.test(L.text)&&!/^\s/.test(p.text)&&!ocrNoSpaceJoin(L.text,p.text))L.text+=" ";
      L.text+=p.text;
    });
  }
  return lines.filter(L=>L.text.trim()).map(L=>({
    id:L.id,text:L.text.replace(/[ \t]+/g," ").trim(),dir:ocrTextDir(L.text),
    x:L.x/W,y:L.y/H,w:Math.min(1-L.x/W,L.w/W),h:L.h/H,baseline:L.baseline/H,
    size:L.fontH/H,sizePt:L.sizePt,font:L.font,family:L.family,fontName:L.fontName,
    weight:L.weight,bold:L.bold,italic:L.italic,
    color:L.color,bg:L.bg}));
}
function ocrEditSampleLineColours(base,ln){
  try{
    const W=base.width,H=base.height,x=base.getContext("2d");
    const x0=Math.max(0,Math.floor(ln.x*W)-3),x1=Math.min(W,Math.ceil((ln.x+ln.w)*W)+3);
    const y0=Math.max(0,Math.floor(ln.y*H)-2),y1=Math.min(H,Math.ceil((ln.y+ln.h)*H)+2);
    if(x1<=x0||y1<=y0)return;
    const d=x.getImageData(x0,y0,x1-x0,y1-y0).data;
    const buckets=new Map();let ink=null,inkScore=-1;
    for(let i=0;i<d.length;i+=16){
      const r=d[i],g=d[i+1],b=d[i+2],lum=0.299*r+0.587*g+0.114*b;
      const key=((r>>5)<<6)|((g>>5)<<3)|(b>>5);
      const cur=buckets.get(key)||{n:0,r:0,g:0,b:0};
      cur.n++;cur.r+=r;cur.g+=g;cur.b+=b;buckets.set(key,cur);
      const sat=Math.max(r,g,b)-Math.min(r,g,b);
      const score=(255-lum)+sat*1.4;
      if(lum<205&&score>inkScore){inkScore=score;ink=[r,g,b];}
    }
    let bg=null,bn=-1;
    for(const v of buckets.values())if(v.n>bn){bn=v.n;bg=v;}
    const hex=v=>"#"+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("");
    if(bg)ln.bg=hex([bg.r/bg.n,bg.g/bg.n,bg.b/bg.n]);
    if(ink)ln.color=hex(ink);
  }catch(e){}
}
function ocrEditLineHit(p,x,y){
  if(!p||!p.lines)return -1;
  let best=-1,bestArea=1e9;
  p.lines.forEach((L,i)=>{
    const padX=0.006,padY=Math.max(0.004,L.h*0.25);
    if(x>=L.x-padX&&x<=L.x+L.w+padX&&y>=L.y-padY&&y<=L.y+L.h+padY){
      const area=L.w*L.h;if(area<bestArea){bestArea=area;best=i;}
    }
  });
  return best;
}
function ocrEditSelectLine(i,focus){
  const p=ocrEditPage();if(!p||i<0||!p.lines||!p.lines[i])return;
  const L=p.lines[i];ocrEdit.selLine=i;
  let oi=p.objects.findIndex(o=>o.type==="origtext"&&o.lineId===L.id);
  if(oi<0){
    ocrEditPushUndo();
    p.objects.push({type:"origtext",lineId:L.id,x:L.x,y:L.y,w:L.w,h:L.h,
      baseline:L.baseline,text:L.text,origText:L.text,dir:L.dir||ocrTextDir(L.text),size:L.size,
      sizePt:L.sizePt,origSize:L.size,origSizePt:L.sizePt,
      sizePerPt:L.sizePt?L.size/L.sizePt:L.size/12,
      font:L.font,origFont:L.font,family:L.family,origFamily:L.family,
      fontName:L.fontName,weight:L.weight,origWeight:L.weight,
      bold:L.bold,origBold:L.bold,italic:L.italic,origItalic:L.italic,
      color:L.color,origColor:L.color,bg:L.bg,source:L.source||"pdf",dirty:false,styleCustom:false});
    oi=p.objects.length-1;
  }
  ocrEdit.sel=oi;ocrEdit.tool="edittext";renderOcrEdit();
  if(focus!==false){const t=$("ocredit-text");if(t){t.focus();t.select();}}
}
function ocrEditResetLine(){
  const o=ocrEditSelected(),p=ocrEditPage();
  if(!o||o.type!=="origtext"||!p)return;
  ocrEditPushUndo();
  p.objects=p.objects.filter(x=>x!==o);ocrEdit.sel=-1;renderOcrEdit();
}
function ocrEditRefreshDirty(o){
  if(!o||o.type!=="origtext")return;
  o.styleCustom=o.font!==o.origFont||o.weight!==o.origWeight||o.italic!==o.origItalic||
    Math.abs((o.sizePt||0)-(o.origSizePt||0))>0.001||o.color!==o.origColor;
  o.dirty=o.text!==o.origText||o.styleCustom;
}
function ocrEditUpdateFont(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext")){
  if(v==="__original__"&&o.type==="origtext"){
    o.font=o.origFont;o.family=o.origFamily;o.weight=o.origWeight;o.bold=o.origBold;
    o.italic=o.origItalic;o.size=o.origSize;o.sizePt=o.origSizePt;o.color=o.origColor;
  }else{o.font=v;if(o.type==="origtext")o.family="";}
  ocrEditRefreshDirty(o);renderOcrEdit();}}
function ocrEditCloneObjects(objects){
  return objects.map(o=>{const c={...o};if(o.points)c.points=o.points.map(p=>[...p]);return c;});
}
function ocrEditPushUndo(){
  const p=ocrEditPage();if(!p)return;
  p.undo.push(ocrEditCloneObjects(p.objects));if(p.undo.length>40)p.undo.shift();
}
function ocrEditUndo(){
  const p=ocrEditPage();if(!p||!p.undo.length)return;
  p.objects=p.undo.pop();ocrEdit.sel=-1;ocrEdit.selLine=-1;renderOcrEdit();
}
function ocrEditSetTool(tool){ocrEdit.tool=tool;renderOcrEdit();}
function ocrEditSetPage(i){
  if(i<0||i>=ocrEdit.pages.length)return;
  ocrEdit.idx=i;ocrEdit.sel=-1;ocrEdit.selLine=-1;renderOcrEdit();
}
function ocrEditDelete(){
  const p=ocrEditPage();if(!p||ocrEdit.sel<0)return;
  ocrEditPushUndo();p.objects.splice(ocrEdit.sel,1);ocrEdit.sel=-1;renderOcrEdit();
}
function ocrEditAddText(){
  const p=ocrEditPage();if(!p)return;
  ocrEditPushUndo();
  p.objects.push({type:"text",x:0.12,y:0.12,w:0.55,h:0.09,text:"Text ikkada type cheyyi",size:0.034,color:"#111111",bold:false});
  ocrEdit.sel=p.objects.length-1;ocrEdit.tool="select";renderOcrEdit();
  const t=$("ocredit-text");if(t){t.focus();t.select();}
}
function ocrEditAddImage(input){
  const p=ocrEditPage(),file=input.files&&input.files[0];input.value="";
  if(!p||!file)return;
  loadImageFile(file).then(loaded=>{
    const img=loaded.img,ar=loaded.width/Math.max(1,loaded.height);
    const pageAr=p.base.width/p.base.height;
    let w=0.42,h=w*pageAr/ar;if(h>0.6){h=0.6;w=h*ar/pageAr;}
    ocrEditPushUndo();
    p.objects.push({type:"image",x:(1-w)/2,y:(1-h)/2,w,h,img});
    ocrEdit.sel=p.objects.length-1;ocrEdit.tool="select";renderOcrEdit();
  }).catch(e=>{statusEl.textContent=e.message;});
}
function ocrEditSelected(){const p=ocrEditPage();return p&&ocrEdit.sel>=0?p.objects[ocrEdit.sel]:null;}
function ocrEditUpdateText(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext")){o.text=v;ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditUpdateSize(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext")){o.size=Math.max(0.012,Math.min(0.09,(+v||34)/1000));ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditUpdateSizePt(v){const o=ocrEditSelected();if(o&&o.type==="origtext"){
  const pt=Math.max(1,Math.min(300,+v||o.origSizePt||12));
  o.sizePt=pt;o.size=(o.sizePerPt||o.origSize/Math.max(1,o.origSizePt||12))*pt;
  ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditUpdateColor(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext"||o.type==="draw")){o.color=v;ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditUpdateBold(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext")){
  o.bold=!!v;o.weight=o.bold?700:400;ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditUpdateItalic(v){const o=ocrEditSelected();if(o&&(o.type==="text"||o.type==="origtext")){
  o.italic=!!v;ocrEditRefreshDirty(o);ocrEditDraw();}}
function ocrEditWrapText(x,text,maxW){
  const lines=[];
  for(const para of String(text||"").split("\n")){
    if(!para){lines.push("");continue;}
    let line="";
    for(const word of para.split(/\s+/)){
      const trial=line?line+" "+word:word;
      if(x.measureText(trial).width>maxW&&line){lines.push(line);line=word;}else line=trial;
    }
    if(line)lines.push(line);
  }
  return lines;
}
function ocrEditDrawObjects(x,page,W,H,showSel){
  x.drawImage(page.base,0,0,W,H);
  if(showSel&&ocrEdit.tool==="edittext"&&page.lines){
    page.lines.forEach((L,i)=>{
      x.strokeStyle=i===ocrEdit.selLine?"#d4af37":"rgba(30,110,255,0.55)";
      x.lineWidth=i===ocrEdit.selLine?Math.max(2,H/450):Math.max(1,H/900);
      x.setLineDash([6,4]);
      x.strokeRect(L.x*W-2,L.y*H-1,L.w*W+4,L.h*H+2);x.setLineDash([]);
    });
  }
  page.objects.forEach((o,i)=>{
    const ox=o.x*W,oy=o.y*H,ow=o.w*W,oh=o.h*H;
    if(o.type==="cover"){x.fillStyle="#ffffff";x.fillRect(ox,oy,ow,oh);}
    else if(o.type==="image"&&o.img){x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(o.img,ox,oy,ow,oh);}
    else if(o.type==="draw"&&o.points&&o.points.length){
      x.strokeStyle=o.color||"#111111";x.lineWidth=Math.max(1,(o.lineWidth||0.004)*H);
      x.lineCap="round";x.lineJoin="round";x.beginPath();
      o.points.forEach((pt,j)=>{const px=pt[0]*W,py=pt[1]*H;if(j)x.lineTo(px,py);else x.moveTo(px,py);});
      if(o.points.length===1)x.lineTo(o.points[0][0]*W+0.1,o.points[0][1]*H+0.1);
      x.stroke();
    }else if(o.type==="origtext"&&o.dirty){
      // Text/style user marchithe matrame cover + redraw. Default ga
      // original PDF text alage untundi, emi change avvadu.
      const padX=Math.max(2,W*(o.source==="ocr"?0.004:0.002)),padY=Math.max(1,H*(o.source==="ocr"?0.004:0.0015));
      x.fillStyle=o.bg||"#ffffff";
      x.fillRect(ox-padX,oy-padY,ow+padX*2,oh+padY*2);
      if(String(o.text||"").trim()){
        const fs=Math.max(6,(o.size||0.02)*H);
        x.fillStyle=o.color||"#111111";
        x.font=(o.italic?"italic ":"")+(o.weight||(o.bold?700:400))+" "+fs+"px "+ocrScriptFont(o.text,o.font);
        x.textBaseline="alphabetic";
        const rtl=ocrTextDir(o.text)==="rtl";
        x.save();x.translate(rtl?ox+ow:ox,(o.baseline||(o.y+o.h*0.82))*H);
        x.direction=rtl?"rtl":"ltr";x.textAlign=rtl?"right":"left";
        x.fillText(o.text,0,0);x.restore();x.textAlign="left";x.direction="ltr";
      }
    }else if(o.type==="text"){
      const fs=Math.max(8,(o.size||0.034)*H);
      x.fillStyle=o.color||"#111111";
      x.font=(o.italic?"italic ":"")+(o.weight||(o.bold?700:400))+" "+fs+"px "+ocrScriptFont(o.text,o.font);x.textBaseline="top";x.direction=ocrTextDir(o.text);
      ocrEditWrapText(x,o.text,Math.max(20,ow)).forEach((ln,j)=>x.fillText(ln,ox,oy+j*fs*1.25));
    }
    if(showSel&&i===ocrEdit.sel){
      x.strokeStyle="#d4af37";x.lineWidth=Math.max(2,H/500);x.setLineDash([8,5]);
      x.strokeRect(ox,oy,ow,oh);x.setLineDash([]);
      x.fillStyle="#d4af37";x.beginPath();
      x.arc(ox+ow,oy+oh,Math.max(9,H/90),0,Math.PI*2);x.fill();
      x.strokeStyle="#000";x.lineWidth=2;x.stroke();
    }
  });
}
function ocrEditComposite(page){
  const c=document.createElement("canvas");c.width=page.base.width;c.height=page.base.height;
  ocrEditDrawObjects(c.getContext("2d"),page,c.width,c.height,false);
  return c;
}
function ocrEditDraw(){
  const c=$("ocredit-canvas"),p=ocrEditPage();if(!c||!p)return;
  if(c.width!==p.base.width){c.width=p.base.width;c.height=p.base.height;}
  ocrEditDrawObjects(c.getContext("2d"),p,c.width,c.height,true);
}

// ---- Scanned PDF / image original text edit (OCR word boxes) ----
// Text layer leni pages ki OCR word/line boxes detect chesi, PDF text
// lines laga ne click-edit avuthayi. Size/colour/position original nunchi,
// bold ink-density nunchi estimate; font closest matching (scan lo exact
// font file undadu). Language paina OCR Language selector nunchi.
function ocrEditScanCanvas(src){
  const longSide=Math.max(src.width,src.height);
  const scale=Math.max(0.2,Math.min(2.5,3000/longSide));
  const w=Math.max(1,Math.round(src.width*scale)),h=Math.max(1,Math.round(src.height*scale));
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,w,h);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  x.drawImage(src,0,0,w,h);
  try{
    const img=x.getImageData(0,0,w,h),d=img.data,hist=new Uint32Array(256);
    const gray=new Float32Array(w*h);
    for(let i=0,p=0;i<d.length;i+=4,p++){const g=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];gray[p]=g;hist[Math.max(0,Math.min(255,Math.round(g)))]++;}
    const pct=q=>{let need=w*h*q,acc=0;for(let v=0;v<256;v++){acc+=hist[v];if(acc>=need)return v;}return 255;};
    const lo=pct(0.01),hi=Math.max(lo+10,pct(0.99)),gain=255/(hi-lo);
    for(let p=0,i=0;p<gray.length;p++,i+=4){const v=Math.max(0,Math.min(255,(gray[p]-lo)*gain));d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;}
    x.putImageData(img,0,0);
  }catch(e){}
  return {canvas:c,scale};
}
function ocrEditUnrotateBox(b,deg,W,H){
  // b: bbox in rotated-base pixel coords; returns bbox in original coords.
  const pts=[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].map(([x,y])=>{
    if(deg===90)return[y,H-x];
    if(deg===180)return[W-x,H-y];
    if(deg===270)return[W-y,x];
    return[x,y];
  });
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  return{x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)};
}
function ocrEditWordsToLines(data,deg,scale,W,H){
  const alnum=t=>(String(t||"").match(/[\p{L}\p{N}\p{M}]/gu)||[]).length;
  let rawLines=[];
  if(data&&data.lines&&data.lines.some(l=>(l.words||[]).length))
    rawLines=data.lines.map(l=>(l.words||[]).filter(w=>w&&w.bbox));
  else if(data&&data.words&&data.words.length){
    const words=data.words.filter(w=>w&&w.bbox).slice()
      .sort((a,b)=>((a.bbox.y0+a.bbox.y1)-(b.bbox.y0+b.bbox.y1))||(a.bbox.x0-b.bbox.x0));
    for(const w of words){
      const cy=(w.bbox.y0+w.bbox.y1)/2,hh=Math.max(1,w.bbox.y1-w.bbox.y0);
      let ln=rawLines.find(l=>{const b=l._b;return Math.abs((b.y0+b.y1)/2-cy)<=Math.max(hh,b.y1-b.y0)*0.55;});
      if(!ln){ln=[];ln._b={...w.bbox};rawLines.push(ln);}
      ln.push(w);
      ln._b.x0=Math.min(ln._b.x0,w.bbox.x0);ln._b.y0=Math.min(ln._b.y0,w.bbox.y0);
      ln._b.x1=Math.max(ln._b.x1,w.bbox.x1);ln._b.y1=Math.max(ln._b.y1,w.bbox.y1);
    }
  }
  const lines=[];
  for(const ws0 of rawLines){
    const ws=ws0.filter(w=>alnum(w.text)>0&&(w.confidence===undefined||w.confidence>=30))
      .sort((a,b)=>a.bbox.x0-b.bbox.x0);
    if(!ws.length)continue;
    let text="";
    ws.forEach((w,i)=>{const t=String(w.text).trim();
      if(i&&!/^\s/.test(t)&&!/\s$/.test(text)&&!ocrNoSpaceJoin(text,t))text+=" ";
      text+=t;});
    text=text.replace(/[ \t]+/g," ").trim();
    if(!text||alnum(text)===0)continue;
    const rb={x0:Math.min(...ws.map(w=>w.bbox.x0))/scale,y0:Math.min(...ws.map(w=>w.bbox.y0))/scale,
      x1:Math.max(...ws.map(w=>w.bbox.x1))/scale,y1:Math.max(...ws.map(w=>w.bbox.y1))/scale};
    const b=ocrEditUnrotateBox(rb,deg,W,H);
    const x0=Math.max(0,b.x0),y0=Math.max(0,b.y0),x1=Math.min(W,b.x1),y1=Math.min(H,b.y1);
    if(x1-x0<4||y1-y0<4)continue;
    const hPx=y1-y0,fontH=hPx*1.08;
    const pagePtH=W>H?595.28:841.89;
    lines.push({id:lines.length,text,dir:ocrTextDir(text),source:"ocr",
      x:x0/W,y:y0/H,w:(x1-x0)/W,h:hPx/H,baseline:(y0+hPx*0.86)/H,
      size:fontH/H,sizePt:fontH/H*pagePtH,
      font:"Arial,Helvetica,sans-serif",family:"Arial (scan approx)",
      fontName:"Scanned text (OCR)",weight:400,bold:false,italic:false,
      color:"#111111",bg:"#ffffff",
      conf:Math.round(ws.reduce((s,w)=>s+(w.confidence||0),0)/ws.length)});
  }
  lines.sort((a,b)=>(a.baseline-b.baseline)||(a.x-b.x));
  lines.forEach((L,i)=>L.id=i);
  return lines;
}
function ocrEditEstimateScanStyle(base,ln){
  ocrEditSampleLineColours(base,ln);
  try{
    const W=base.width,H=base.height,x=base.getContext("2d");
    const x0=Math.max(0,Math.floor(ln.x*W)),x1=Math.min(W,Math.ceil((ln.x+ln.w)*W));
    const y0=Math.max(0,Math.floor(ln.y*H)),y1=Math.min(H,Math.ceil((ln.y+ln.h)*H));
    if(x1<=x0||y1<=y0)return;
    const d=x.getImageData(x0,y0,x1-x0,y1-y0).data;
    const bg=parseInt((ln.bg||"#ffffff").slice(1),16);
    const br=(bg>>16)&255,bgc=(bg>>8)&255,bb=bg&255;
    let ink=0,total=0;
    for(let i=0;i<d.length;i+=4){total++;
      if(Math.abs(d[i]-br)+Math.abs(d[i+1]-bgc)+Math.abs(d[i+2]-bb)>90)ink++;}
    const density=total?ink/total:0;
    ln.bold=density>0.30;ln.weight=ln.bold?700:400;ln.inkDensity=+density.toFixed(3);
  }catch(e){}
}
async function ocrEditScanText(){
  const p=ocrEditPage();if(!p||ocrEdit.scanning)return;
  ocrEdit.scanning=true;renderOcrEdit();
  try{
    statusEl.textContent="OCR library loading... (first time internet kavali)";
    const Tesseract=await loadTesseract();
    const langs=ocrSelectedLangs("opt-ocreditor-lang");
    const worker=await getOcrWorker(Tesseract,langs);
    let best=null;
    for(const deg of[0,90,270,180]){
      const rotated=ocrRotateCanvas(p.base,deg);
      const{canvas,scale}=ocrEditScanCanvas(rotated);
      ocrProgressLabel="scan text edit"+(deg?" rotate "+deg:"");
      let data;
      if(worker){
        await worker.setParameters({tessedit_pageseg_mode:"4",preserve_interword_spaces:"1",user_defined_dpi:"300"});
        data=(await worker.recognize(canvas.toDataURL("image/jpeg",0.92))).data||{};
      }else{
        data=(await Tesseract.recognize(canvas.toDataURL("image/jpeg",0.92),langs,
          {tessedit_pageseg_mode:"4",preserve_interword_spaces:"1",user_defined_dpi:"300"})).data||{};
      }
      const clean=ocrCleanResult(data,false);
      const lines=ocrEditWordsToLines(data,deg,scale,p.base.width,p.base.height);
      if(!best||clean.score>best.clean.score)best={clean,lines,deg};
      if(deg===0&&clean.kept>=8&&clean.meanConf>=75&&lines.length>=2)break;
      if(best.lines.length&&best.clean.meanConf>=82)break;
    }
    if(!best||!best.lines.length){
      statusEl.textContent="Scan lo text lines kanipinchaledu buddie — OCR Language correct ga select chesi, clear straight image tho malli try cheyyi. Points deduct avvaledu.";
      return;
    }
    best.lines.forEach(ln=>ocrEditEstimateScanStyle(p.base,ln));
    ocrEditPushUndo();
    p.objects=p.objects.filter(o=>o.type!=="origtext");
    p.lines=best.lines;p.ocrLines=true;ocrEdit.sel=-1;ocrEdit.selLine=-1;ocrEdit.tool="edittext";
    statusEl.textContent="✅ Scan text "+best.lines.length+" line(s) detect ayyayi buddie — blue box line click chesi original style tho edit cheyyi. Ee scan ki points levu; Convert OCR ki 1 point.";
  }catch(e){
    statusEl.textContent=(e&&e.message)||"Scan text edit avvaledu buddie. Internet / language check cheyyi. Points deduct avvaledu.";
  }finally{ocrEdit.scanning=false;renderOcrEdit();}
}

function renderOcrEdit(){
  const wrap=$("ocredit-wrap");if(!wrap||!ocrEdit.pages.length)return;
  const p=ocrEditPage(),sel=ocrEditSelected();
  const btn=(label,fn,active)=>`<button type="button" class="choose" style="padding:6px 10px;font-size:13px;${active?"outline:3px solid #d4af37;":""}" onclick="${fn}">${label}</button>`;
  let html='<div style="font-weight:bold;margin:8px 2px 4px">📄 Document Preview — andulo edit cheyyi</div>'+
   '<div style="font-size:13px;margin:2px">'+esc(ocrEdit.file?ocrEdit.file.name:"")+" • Page "+(ocrEdit.idx+1)+" / "+ocrEdit.pages.length+
   (ocrEdit.ocrDone?" • OCR ayindi, edit chesi PDF/JPEG/Word download cheyyi":" • Edit chesi Convert OCR cheyyi")+"</div>"+
   '<div>'+btn("✏️ Edit Original Text","ocrEditSetTool('edittext')",ocrEdit.tool==="edittext")+
   ((!p.lines||!p.lines.length||p.ocrLines)?btn(ocrEdit.scanning?"🔍 Scanning...":"🔍 Scan Text Edit (OCR)","ocrEditScanText()",!!(p.lines&&p.lines.length)):"")+
   btn("👆 Select / Move","ocrEditSetTool('select')",ocrEdit.tool==="select")+
   btn("✏️ Add Text","ocrEditAddText()")+
   btn("⬜ White Cover","ocrEditSetTool('cover')",ocrEdit.tool==="cover")+
   btn("🖊 Draw","ocrEditSetTool('draw')",ocrEdit.tool==="draw")+
   `<label class="choose" style="display:inline-block;padding:6px 10px;font-size:13px;cursor:pointer">🖼 Add Image<input type="file" accept="image/*" style="display:none" onchange="ocrEditAddImage(this)"></label>`+
   btn("↩ Undo","ocrEditUndo()")+btn("🗑 Delete","ocrEditDelete()")+btn("⛶ Full Page Edit","ocrEditOpenFull()")+"</div>"+
   '<div style="font-size:12px;margin:4px">'+((p.lines&&p.lines.length&&p.ocrLines)?
     "🔍 Scanned / image text OCR tho detect chesanu buddie — blue box line click chesi kindha edit cheyyi. Size/colour/position/bold original nunchi estimate, font closest matching (scan lo exact font file undadu). Language marchithe paina OCR Language select chesi malli Scan cheyyi.":
     (p.lines&&p.lines.length)?
     "✏️ Edit Original Text: PDF loni text line click cheyyi, kindha edit cheyyi — original font/style/size/colour/position alage untundi. Blue box lu edit cheyagala lines.":
     "🔍 Ee file scanned PDF / image buddie — paina OCR Language select chesi 'Scan Text Edit (OCR)' click cheyyi. Text lines blue box latho vastayi, line click chesi original style tho edit cheyachu.")+
     ' Select tool: add chesina text/image/cover drag move, gold corner size. White Cover: old text hide. Draw: preview meeda rayi.</div>';
  if(ocrEdit.pages.length>1){
    html+='<div>'+btn("◀ Prev","ocrEditSetPage("+(ocrEdit.idx-1)+")")+
      ocrEdit.pages.map((_,i)=>btn(String(i+1),"ocrEditSetPage("+i+")",i===ocrEdit.idx)).join("")+
      btn("Next ▶","ocrEditSetPage("+(ocrEdit.idx+1)+")")+"</div>";
  }
  html+='<div style="font-size:12px;margin:2px">⛶ Full Page Edit click chesthe preview full page open avuthundi, andulo edit cheyyi. Canvas double-click chesina kuda open avuthundi.</div>';
  html+='<canvas id="ocredit-canvas" ondblclick="ocrEditOpenFull()" style="width:100%;max-width:${typeof ocrFullHome!=="undefined"&&ocrFullHome?"min(96vw,820px)":"560px"};display:block;margin:8px auto;background:#fff;border:1px solid #888;border-radius:8px;touch-action:none;cursor:crosshair"></canvas>';
  if(sel&&(sel.type==="text"||sel.type==="origtext")){
    const isOrig=sel.type==="origtext";
    const styleLabel=(sel.weight>=900?"Black":sel.weight>=800?"Extra Bold":sel.weight>=700?"Bold":
      sel.weight>=600?"Semi Bold":sel.weight>=500?"Medium":sel.weight<=300&&sel.weight?"Light":"Regular")+
      (sel.italic?", Italic":"");
    html+='<div style="font-weight:bold;margin:6px 2px">'+(isOrig?(sel.source==="ocr"?"Scanned Text Edit — OCR line, style original lage":"Original Text Edit — font/style original lage"):"Selected Text Edit")+'</div>'+
     (isOrig?'<div style="font-size:13px;margin:2px;background:rgba(212,175,55,.16);border:1px solid #d4af37;border-radius:8px;padding:6px">'+(sel.source==="ocr"?"🔍 OCR detected scanned text: <b>Font: closest matching":"✅ Auto-detected original: <b>Font: "+esc(sel.fontName||sel.family||"Original"))+
       '</b> • <b>Size: '+esc((+(sel.origSizePt||sel.sizePt||0)).toFixed(1))+' pt</b> • <b>'+esc(styleLabel)+'</b><br>Default ga emi change avvadu buddie. Kavali ante matrame kindha marchi.</div>':"")+
     `<textarea id="ocredit-text" dir="auto" rows="3" oninput="ocrEditUpdateText(this.value)" style="width:92%;margin:4px;font-size:15px;border-radius:10px;border:1px solid #aaa">${esc(sel.text)}</textarea>`+
     `<div>`+(isOrig?
       `<label style="font-size:13px;font-weight:bold">Size (pt) <input type="number" min="1" max="300" step="0.1" value="${(+(sel.sizePt||sel.origSizePt||12)).toFixed(1)}" onchange="ocrEditUpdateSizePt(this.value)" style="width:72px"></label>`:
       `<label style="font-size:13px;font-weight:bold">Size <input type="range" min="14" max="80" value="${Math.round((sel.size||0.034)*1000)}" oninput="ocrEditUpdateSize(this.value)"></label>`)+
     `<label style="font-size:13px;font-weight:bold"> Colour <input type="color" value="${esc(sel.color||"#111111")}" oninput="ocrEditUpdateColor(this.value)"></label>`+
     `<label style="font-size:13px;font-weight:bold"> <input type="checkbox" ${sel.bold?"checked":""} onchange="ocrEditUpdateBold(this.checked)"> Bold</label>`+
     `<label style="font-size:13px;font-weight:bold"> <input type="checkbox" ${sel.italic?"checked":""} onchange="ocrEditUpdateItalic(this.checked)"> Italic</label>`+
     `<label style="font-size:13px;font-weight:bold"> Font <select onchange="ocrEditUpdateFont(this.value)">`+
     (isOrig?[["__original__","Original — "+(sel.fontName||sel.family||"Auto")+" (no change)"]]:[]).concat(
      [["Arial,Helvetica,sans-serif","Arial / Helvetica"],["'Times New Roman',Times,serif","Times / Serif"],["'Courier New',Courier,monospace","Courier / Mono"],["Georgia,serif","Georgia"],["Verdana,Geneva,sans-serif","Verdana"]])
      .map(([v,l])=>`<option value="${esc(v)}" ${((isOrig&&!sel.styleCustom&&v==="__original__")||(sel.font===v&&v!=="__original__"&&(sel.styleCustom||!isOrig)))?"selected":""}>${esc(l)}</option>`).join("")+
     `</select></label>`+(isOrig?btn("↩ Original Reset","ocrEditResetLine()"):"")+"</div>"+
     (isOrig?'<div style="font-size:12px;margin:2px">Original: '+esc(sel.origText||"")+" • Text empty chesthe line delete avuthundi.</div>":"");
  }else if(sel){
    html+='<div style="font-size:13px;margin:4px">Selected item drag chesi move cheyyi, gold corner tho size marchi, Delete tho teeseyyi.</div>';
  }
  wrap.innerHTML=html;
  ocrEditDraw();bindOcrEditPointer();
}
let ocrEditDrag=null; // re-render ayina drag povaddu
function bindOcrEditPointer(){
  const c=$("ocredit-canvas");if(!c)return;
  let drag=ocrEditDrag;
  const setDrag=v=>{drag=v;ocrEditDrag=v;};
  const pos=e=>{const r=c.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];};
  const hit=(p,x,y)=>{
    for(let i=p.objects.length-1;i>=0;i--){const o=p.objects[i];
      if(x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)return i;}
    return -1;
  };
  c.addEventListener("pointerdown",e=>{
    const p=ocrEditPage();if(!p)return;
    e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(err){}
    const[x,y]=pos(e);
    if(ocrEdit.tool==="cover"){
      ocrEditPushUndo();
      const o={type:"cover",x,y,w:0.001,h:0.001};p.objects.push(o);
      ocrEdit.sel=p.objects.length-1;setDrag({kind:"create",o,sx:x,sy:y});ocrEditDraw();return;
    }
    if(ocrEdit.tool==="draw"){
      ocrEditPushUndo();
      const o={type:"draw",x,y,w:0.001,h:0.001,points:[[x,y]],color:"#111111",lineWidth:0.004};
      p.objects.push(o);ocrEdit.sel=p.objects.length-1;setDrag({kind:"draw",o});ocrEditDraw();return;
    }
    if(ocrEdit.tool==="edittext"){
      const li=ocrEditLineHit(p,x,y);
      if(li>=0){ocrEditSelectLine(li);return;}
      ocrEdit.sel=-1;ocrEdit.selLine=-1;renderOcrEdit();return;
    }
    const i=hit(p,x,y);ocrEdit.sel=i;
    if(i>=0&&p.objects[i].type==="origtext"){ocrEdit.selLine=p.lines?p.lines.findIndex(L=>L.id===p.objects[i].lineId):-1;renderOcrEdit();return;}
    if(i<0&&(ocrEdit.tool==="select")){
      const li=ocrEditLineHit(p,x,y);
      if(li>=0){ocrEditSelectLine(li);return;}
    }
    if(i>=0){
      const o=p.objects[i];
      const nearHandle=Math.abs(x-(o.x+o.w))<0.045&&Math.abs(y-(o.y+o.h))<0.045;
      ocrEditPushUndo();
      setDrag({kind:nearHandle?"resize":"move",o,dx:x-o.x,dy:y-o.y});
    }
    renderOcrEdit();
  });
  c.addEventListener("pointermove",e=>{
    drag=ocrEditDrag;
    if(!drag){
      // Yellow/gold dot (selected item corner) meeda cursor velthe pointer select
      const p=ocrEditPage();if(!p)return;
      const[hx,hy]=pos(e);const sel=p.objects[ocrEdit.sel];
      const nearGold=sel&&Math.abs(hx-(sel.x+sel.w))<0.045&&Math.abs(hy-(sel.y+sel.h))<0.045;
      if(nearGold||hit(p,hx,hy)>=0||ocrEditLineHit(p,hx,hy)>=0)c.style.cursor="pointer";
      else c.style.cursor=(ocrEdit.tool==="cover"||ocrEdit.tool==="draw")?"crosshair":"default";
      return;
    }
    c.style.cursor="grabbing";e.preventDefault();
    const[x,y]=pos(e),o=drag.o;
    if(drag.kind==="create"){
      o.x=Math.min(drag.sx,x);o.y=Math.min(drag.sy,y);
      o.w=Math.max(0.001,Math.abs(x-drag.sx));o.h=Math.max(0.001,Math.abs(y-drag.sy));
    }else if(drag.kind==="draw"){
      o.points.push([x,y]);
      const xs=o.points.map(pt=>pt[0]),ys=o.points.map(pt=>pt[1]);
      o.x=Math.min(...xs);o.y=Math.min(...ys);
      o.w=Math.max(0.001,Math.max(...xs)-o.x);o.h=Math.max(0.001,Math.max(...ys)-o.y);
    }else if(drag.kind==="resize"){
      o.w=Math.max(0.02,Math.min(1-o.x,x-o.x));o.h=Math.max(0.015,Math.min(1-o.y,y-o.y));
      if(o.type==="text")o.size=Math.max(0.012,Math.min(0.09,o.h*0.55));
    }else{
      o.x=Math.min(1-o.w,Math.max(0,x-drag.dx));o.y=Math.min(1-o.h,Math.max(0,y-drag.dy));
      if(o.type==="draw"&&drag.last){
        const mx=o.x-drag.last[0],my=o.y-drag.last[1];
        o.points=o.points.map(pt=>[pt[0]+mx,pt[1]+my]);
      }
      drag.last=[o.x,o.y];
    }
    ocrEditDraw();
  });
  const end=()=>{if(ocrEditDrag){setDrag(null);c.style.cursor="pointer";renderOcrEdit();}};
  c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end);
}
async function convertOcrEditor(){
  const files=[...queues.OCR_EDITOR];
  if(!files.length){statusEl.textContent="Choose File first for PDF OCR Editor (PDF or image)";return false;}
  statusEl.textContent="OCR library loading... (first time internet kavali)";
  const Tesseract=await loadTesseract(); // before charging: CDN fail = no charge
  ocrEdit.locked=true; // edit chesina preview queue change ki povaddu
  try{
  for(const file of files){
    const isPdf=/\.pdf$/i.test(file.name)||file.type==="application/pdf";
    let text="";
    if(ocrEdit.file===file&&ocrEdit.pages.length){
      // Preview lo edit chesina document eh OCR chestundi.
      const pageTexts=[];
      for(let i=0;i<ocrEdit.pages.length;i++)
        pageTexts.push("--- Page "+(i+1)+" ---\n"+await ocrCanvasText(Tesseract,ocrEditComposite(ocrEdit.pages[i]),file.name+" page "+(i+1)+"/"+ocrEdit.pages.length));
      text=pageTexts.join("\n\n").trim();
    }else if(isPdf){
      const data=await file.arrayBuffer();
      let pdf;
      try{pdf=await pdfjsLib.getDocument({data}).promise;}
      catch(e){throw new Error(file.name+": "+friendlyError(e));}
      const pageTexts=[];
      for(let i=1;i<=pdf.numPages;i++){
        const canvas=await renderPage(pdf,i,2.6);
        pageTexts.push("--- Page "+i+" ---\n"+await ocrCanvasText(Tesseract,canvas,file.name+" page "+i+"/"+pdf.numPages));
      }
      if(pdf.destroy)await pdf.destroy();
      text=pageTexts.join("\n\n").trim();
    }else{
      const loaded=await loadImageFile(file); // validate before charging
      try{text=await ocrCanvasText(Tesseract,imageToCanvas(loaded,3500),file.name);}
      finally{URL.revokeObjectURL(loaded.url);}
    }
    if(!text.replace(/--- Page \d+ ---/g,"").trim())
      throw new Error(file.name+": text kanipinchaledu. Clear, straight photo/PDF try cheyyi."+NO_CHARGE_MSG);
    await chargeOne("OCR_EDITOR"); // 1 point / file, only after OCR succeeded
    const box=$("opt-ocreditor-text");
    box.value=(box.value.trim()?box.value.trim()+"\n\n":"")+"--- "+file.name+" ---\n"+text;
    box.focus();
    if(ocrEdit.file===file)ocrEdit.ocrDone=true;
    statusEl.textContent=file.name+": OCR ready. Preview / text edit chesi PDF, JPEG, Word download cheyyi.";
    queues.OCR_EDITOR=queues.OCR_EDITOR.filter(x=>x!==file);renderLists();
  }
  }finally{ocrEdit.locked=false;renderOcrEdit();}
  return true;
}
async function downloadOcrEditor(kind,boxId){
  const isMain=!boxId||boxId==="opt-ocreditor-text";
  const box=$(boxId||"opt-ocreditor-text");const text=box?box.value.trim():"";
  const editedPages=isMain?ocrEdit.pages:[];
  if(isMain&&editedPages.length&&kind!=="txt"&&!ocrEdit.ocrDone){
    statusEl.textContent="Mundu Convert PDF OCR Editor cheyyi buddie, tarvata edited document download cheyyi.";return;
  }
  if(!text&&!editedPages.length){statusEl.textContent="Mundu OCR convert cheyyi buddie, text raledu.";return;}
  previewMode="OCR_EDITOR";
  const base=ocrEdit.file?baseName(ocrEdit.file.name):"ocr-edited";
  if(kind==="txt"){await downloadBlob(new Blob([text+"\n"],{type:"text/plain;charset=utf-8"}),base+"_ocr-edited.txt");return;}
  if(editedPages.length&&kind==="jpeg"){
    for(let i=0;i<editedPages.length;i++){
      const blob=await canvasJpegBlob(ocrEditComposite(editedPages[i]),0.95);
      await downloadBlob(blob,base+"_edited"+(editedPages.length>1?"_page"+(i+1):"")+".jpg");
    }
    statusEl.textContent="Edited JPEG download ayindi buddie.";return;
  }
  if(editedPages.length&&kind==="pdf"){
    const pages=[];
    for(const page of editedPages){
      const c=ocrEditComposite(page),blob=await canvasJpegBlob(c,0.95);
      pages.push({jpeg:new Uint8Array(await blob.arrayBuffer()),width:c.width,height:c.height,margin:0});
    }
    await downloadBlob(new Blob([buildImagesPdf(pages)],{type:"application/pdf"}),base+"_edited.pdf");
    statusEl.textContent="Edited PDF download ayindi buddie.";return;
  }
  if(kind==="doc"){
    let body="";
    if(editedPages.length){
      for(let i=0;i<editedPages.length;i++){
        const c=ocrEditComposite(editedPages[i]);
        body+="<h2>Page "+(i+1)+"</h2><p><img src=\""+c.toDataURL("image/jpeg",0.9)+"\" style=\"max-width:100%\"></p>";
      }
    }
    const editedLines=[];
    editedPages.forEach((pg,pi)=>pg.objects.filter(o=>o.type==="origtext"&&o.dirty)
      .forEach(o=>editedLines.push("<p dir='auto' style=\"font-family:"+esc(o.family||"Arial")+
        ";font-size:"+(+(o.sizePt||12)).toFixed(1)+"pt;font-weight:"+(o.weight||400)+
        ";font-style:"+(o.italic?"italic":"normal")+";color:"+esc(o.color||"#111111")+"\">Page "+(pi+1)+": "+esc(o.text)+"</p>")));
    if(editedLines.length)body+="<h2>Edited Original Text</h2>"+editedLines.join("");
    if(text)body+="<h2>OCR Text (Edited)</h2><p dir='auto'>"+esc(text).replace(/\n/g,"<br>")+"</p>";
    const html="<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>OCR Edited Document</title><style>body{font-family:Calibri,Arial,'Nirmala UI','Gautami','Tunga','Latha','Kartika','Segoe UI','Microsoft YaHei','Yu Gothic','Malgun Gothic','Noto Sans';font-size:12pt;line-height:1.5}img{max-width:100%}</style></head><body>"+body+"</body></html>";
    await downloadBlob(new Blob(["\ufeff"+html],{type:"application/msword"}),base+"_edited.doc");
    statusEl.textContent="Edited Word download ayindi buddie.";return;
  }
  if(kind==="jpeg"){
    // Edited preview lekapothe OCR text ni JPEG page ga istundi.
    const W=1240,H=1754,margin=90,lineH=48;
    const c=document.createElement("canvas");c.width=W;c.height=H;
    const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,W,H);
    x.fillStyle="#111";x.font="34px Arial";x.textBaseline="top";
    ocrEditWrapText(x,text,W-margin*2).slice(0,Math.floor((H-margin*2)/lineH))
      .forEach((ln,i)=>x.fillText(ln,margin,margin+i*lineH));
    await downloadBlob(await canvasJpegBlob(c,0.95),base+"_ocr-edited.jpg");return;
  }
  // PDF fallback: render edited text on A4 canvas pages (Telugu preserved)
  const pages=[];const W=1240,H=1754,margin=90,lineH=48,maxW=W-margin*2;
  const measure=document.createElement("canvas").getContext("2d");
  measure.font="34px Arial";
  const lines=[];
  for(const para of text.split("\n")){
    if(!para.trim()){lines.push("");continue;}
    let line="";
    for(const word of para.split(/\s+/)){
      const trial=line?line+" "+word:word;
      if(measure.measureText(trial).width>maxW&&line){lines.push(line);line=word;}else line=trial;
    }
    if(line)lines.push(line);
  }
  const perPage=Math.floor((H-margin*2)/lineH);
  for(let start=0;start<lines.length;start+=perPage){
    const c=document.createElement("canvas");c.width=W;c.height=H;
    const x=c.getContext("2d");x.fillStyle="white";x.fillRect(0,0,W,H);
    x.fillStyle="#111";x.font="34px Arial";x.textBaseline="top";
    lines.slice(start,start+perPage).forEach((ln,i)=>x.fillText(ln,margin,margin+i*lineH));
    const blob=await canvasJpegBlob(c,0.95);
    pages.push({jpeg:new Uint8Array(await blob.arrayBuffer()),width:W,height:H,pageW:595.28,pageH:841.89,margin:0});
  }
  await downloadBlob(new Blob([buildImagesPdf(pages)],{type:"application/pdf"}),base+"_ocr-edited.pdf");
}
async function convertPan(){
  const files=[...queues.PAN];
  if(!files.length){statusEl.textContent="Choose File first for PAN Card";return false;}
  for(const file of files){
    statusEl.textContent="Converting PAN: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise;
    const parts=[];
    for(let i=1;i<=Math.min(2,pdf.numPages);i++){
      const c=await renderPage(pdf,i,6);parts.push(trimWhite(c,10));
    }
    await chargeOne("PAN");
    const base=baseName(file.name);
    for(let i=0;i<parts.length;i++)
      await downloadCanvas(toCard(parts[i]),base+(i===0?"_front.jpg":"_back.jpg"));
    if(pdf.destroy)await pdf.destroy();
    queues.PAN=queues.PAN.filter(x=>x!==file);renderLists();
  }
  return true;
}
// ---- Aadhaar PVC: New Design = Mana Seva-style template render (1600x1005 base) ----
function aadhaarGradient(c){
  const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,0,c.height);
  g.addColorStop(0,"rgba(255,214,165,0.55)");g.addColorStop(0.55,"rgba(255,243,205,0.35)");
  g.addColorStop(1,"rgba(150,230,200,0.55)");
  x.globalCompositeOperation="multiply";x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  x.globalCompositeOperation="source-over";return c;
}
function aadhaarInsertMobile(front,mobile){
  if(!mobile)return front;
  const w=front.width,h=front.height;
  const d=front.getContext("2d").getImageData(0,0,w,h).data;
  let cutY=Math.round(h*0.60);
  for(let y=Math.round(h*0.35);y<h*0.85;y++){
    let red=0;for(let x=0;x<w;x+=4){const i=(y*w+x)*4;
      if(d[i]>140&&d[i+1]<90&&d[i+2]<90)red++;}
    if(red>w/16){cutY=y;break;}
  }
  const strip=Math.round(h*0.085);
  const out=document.createElement("canvas");out.width=w;out.height=h+strip;
  const x=out.getContext("2d");
  x.fillStyle="#fff6dc";x.fillRect(0,0,w,h+strip);
  x.drawImage(front,0,0,w,cutY,0,0,w,cutY);
  x.drawImage(front,0,cutY,w,h-cutY,0,cutY+strip,w,h-cutY);
  x.drawImage(front,0,cutY,Math.round(w*0.325),h-cutY,0,cutY,Math.round(w*0.325),h-cutY);
  x.fillStyle="#111";x.font="bold "+Math.round(h*0.052)+"px Arial";
  x.textBaseline="middle";
  x.fillText("Mobile: "+mobile,Math.round(w*0.335),cutY+strip/2);
  return out;
}
function aadhaarCardSize(src,W,H){
  const out=document.createElement("canvas");out.width=W;out.height=H;
  const ctx=out.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,W,H);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(src,0,0,W,H);return out;
}
function relCrop(c,x,y,w,h){return cropCanvas(c,c.width*x,c.height*y,c.width*(x+w),c.height*(y+h));}
function aadhaarBg(W,H){
  const c=document.createElement("canvas");c.width=W;c.height=H;
  const x=c.getContext("2d"),s=W/1600;
  const g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#ffe6b7");g.addColorStop(0.18,"#ffefd1");
  g.addColorStop(0.38,"#fffaf0");g.addColorStop(0.52,"#ffffff");
  g.addColorStop(0.68,"#ecf6ec");g.addColorStop(0.85,"#d2e9d2");
  g.addColorStop(1,"#b8dcb8");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle="rgba(170,165,150,0.10)";x.lineWidth=Math.max(1,s);
  for(const[cx,cy,rx,ry]of[[1180,470,430,300],[1180,470,300,430],[180,900,380,220],[1450,760,320,240]]){
    for(let i=0;i<22;i++){const r=1-i/22;
      x.beginPath();x.ellipse(cx*s,cy*s,rx*r*s,ry*r*s,0,0,Math.PI*2);x.stroke();}
  }
  return c;
}
function aadhaarRecolorBrush(el,smooth){
  // Solid saturated orange/green brush; fill each row's interior so source
  // header text inside the brush is erased, else white (multiply-invisible).
  // smooth (back card): row edges median-smoothed and orange->green boundary
  // made monotonic, so tapered brush ends stay but the colour split between
  // the regional (orange) and English (green) lines is clean, not jagged.
  const x=el.getContext("2d"),w=el.width,h=el.height;
  const im=x.getImageData(0,0,w,h),d=im.data,cls=new Int8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4,r=d[k],g=d[k+1],b=d[k+2];
    if(r>200&&g>90&&g<215&&b<200&&r>g+30)cls[j*w+i]=1;
    else if(g>140&&r<215&&g>r+20)cls[j*w+i]=2;
  }
  const rows=[];
  for(let j=0;j<h;j++){
    let lo=-1,hi=-1,n1=0,n2=0;
    for(let i=0;i<w;i++){const c=cls[j*w+i];if(c){if(lo<0)lo=i;hi=i;c===1?n1++:n2++;}}
    rows.push({lo,hi,green:n2>n1});
  }
  if(smooth){
    const med=(arr,j)=>{const v=arr.slice(Math.max(0,j-2),j+3).filter(n=>n>=0)
      .sort((a,b)=>a-b);return v.length?v[Math.floor(v.length/2)]:-1;};
    const los=rows.map(r=>r.lo),his=rows.map(r=>r.hi);
    let seenGreen=false;
    rows.forEach((r,j)=>{
      if(r.lo>=0){r.lo=med(los,j);r.hi=med(his,j);}
      if(r.green)seenGreen=true;else if(seenGreen&&r.lo>=0)r.green=true;
    });
  }
  for(let j=0;j<h;j++){
    const{lo,hi,green}=rows[j];
    for(let i=0;i<w;i++){
      const k=(j*w+i)*4;
      if(lo>=0&&i>=lo&&i<=hi){
        if(!green){d[k]=240;d[k+1]=125;d[k+2]=0;}
        else{d[k]=0;d[k+1]=176;d[k+2]=101;}
      }else{d[k]=255;d[k+1]=255;d[k+2]=255;}
    }
  }
  x.putImageData(im,0,0);return el;
}
function aadhaarEnhance(el,colour){
  // Clear/fixed emblem, logo and Telugu address: darken dark pixels and
  // whiten near-white (multiply-invisible); colour mode also boosts
  // saturation so the Aadhaar logo red/yellow stays strong, not pale.
  const x=el.getContext("2d"),w=el.width,h=el.height;
  const im=x.getImageData(0,0,w,h),d=im.data;
  for(let k=0;k<d.length;k+=4){
    let r=d[k],g=d[k+1],b=d[k+2];
    if(r>242&&g>242&&b>242){d[k]=d[k+1]=d[k+2]=255;continue;}
    if(colour){
      const avg=(r+g+b)/3;
      r=avg+(r-avg)*1.4;g=avg+(g-avg)*1.4;b=avg+(b-avg)*1.4;
    }
    const gamma=colour?1.15:1.6;
    d[k]=Math.max(0,Math.min(255,255*Math.pow(Math.max(0,r)/255,gamma)));
    d[k+1]=Math.max(0,Math.min(255,255*Math.pow(Math.max(0,g)/255,gamma)));
    d[k+2]=Math.max(0,Math.min(255,255*Math.pow(Math.max(0,b)/255,gamma)));
  }
  x.putImageData(im,0,0);return el;
}
function aadhaarTeluguAddrCrop(back){
  // Telugu address block height varies with address length (3-5 lines):
  // a fixed crop cuts the last line on long addresses. Scan the left
  // column only (ref x42-620; QR starts ~670) for dark-text row bands
  // below the header; the Telugu block is the first block, ending at the
  // blank gap before English "Address:". The crop canvas keeps its fixed
  // width (so drawn text scale is unchanged) but everything right of the
  // detected Telugu text and below its last line is whited out: that
  // removes stray marks seen on real cards - a vertical dashed/QR-edge
  // strip left of the QR and dots from the tops of "Address:" letters.
  const F=(n)=>n/1199,G=(n)=>n/710;
  const clean=(el,keepRightPx,keepBottomPx)=>{
    const x=el.getContext("2d");x.fillStyle="#fff";
    if(keepRightPx<el.width)x.fillRect(keepRightPx,0,el.width-keepRightPx,el.height);
    if(keepBottomPx<el.height)x.fillRect(0,keepBottomPx,el.width,el.height-keepBottomPx);
    x.fillRect(0,0,el.width,2);x.fillRect(0,0,2,el.height);
    return el;
  };
  const fallback=()=>{
    const el=relCrop(back,F(42),G(152),F(613),G(140));
    return clean(el,el.width-Math.round(10*back.width/1199),
      el.height-Math.round(6*back.height/710));
  };
  try{
    const sx=back.width/1199,sy=back.height/710;
    const x0=Math.round(42*sx),x1=Math.round(620*sx);
    const y0=Math.round(145*sy),y1=Math.round(450*sy);
    const W=x1-x0,H=y1-y0;
    const im=back.getContext("2d").getImageData(x0,y0,W,H),d=im.data;
    const dark=(i,j)=>{const k=(j*W+i)*4;return d[k]+d[k+1]+d[k+2]<620;};
    // Row scan uses only the left part of the column (ref x42-402, where
    // every Telugu line starts): a vertical strip further right must not
    // bridge the blank gap and pull the English block into the crop.
    const rowW=Math.min(W,Math.round(360*sx));
    const rowDark=new Array(H).fill(0);
    for(let j=0;j<H;j++){let n=0;for(let i=0;i<rowW;i++)if(dark(i,j))n++;rowDark[j]=n;}
    const minDark=Math.max(2,3*sx),mergeGap=12*sy;
    let top=-1,bottom=-1,gap=0;
    for(let j=0;j<H;j++){
      if(rowDark[j]>minDark){if(top<0)top=j;bottom=j;gap=0;}
      else if(top>=0){gap++;
        // Once the block is label+2 lines tall, a smaller blank gap ends
        // it, so dots / "Address:" tops below cannot bridge into the crop.
        if(gap>mergeGap||(gap>6*sy&&bottom-top>85*sy))break;}
    }
    if(top<0)return fallback();
    const topRef=145+top/sy,botRef=145+bottom/sy,hRef=botRef-topRef;
    if(hRef<50||hRef>240)return fallback();
    // Column bands within the Telugu rows: merge bands across normal word
    // gaps, but stop before an isolated narrow vertical strip (QR edge /
    // dashed line) separated from the text by a wide blank gap.
    const colDark=new Array(W).fill(0);
    for(let i=0;i<W;i++){let n=0;for(let j=top;j<=bottom;j++)if(dark(i,j))n++;colDark[i]=n;}
    const minCol=Math.max(2,2*sy),bands=[];let bs=-1;
    for(let i=0;i<W;i++){
      if(colDark[i]>minCol&&bs<0)bs=i;
      if(colDark[i]<=minCol&&bs>=0){bands.push([bs,i-1]);bs=-1;}
    }
    if(bs>=0)bands.push([bs,W-1]);
    let rightPx=W;
    if(bands.length){
      let end=bands[0][1];
      for(let b=1;b<bands.length;b++){
        const gapPx=bands[b][0]-end-1,bandW=bands[b][1]-bands[b][0]+1;
        if(gapPx>20*sx&&bandW<22*sx)break; // isolated strip: exclude it
        end=bands[b][1];
      }
      rightPx=Math.min(W,end+Math.round(10*sx));
    }
    const cropTop=Math.max(148,topRef-4);
    const el=relCrop(back,F(42),G(cropTop),F(613),G(botRef-cropTop+8));
    // White out right of detected text and below last Telugu line (+3 ref).
    const keepRight=rightPx; // same origin/scale as scan; crop is wider
    const keepBottom=Math.round((botRef+3-cropTop)*sy);
    return clean(el,keepRight,keepBottom);
  }catch(e){return fallback();}
}
function drawFitText(x,text,px,py,targetW,font,fill){
  x.save();x.font=font;x.fillStyle=fill||"#0a0a0a";x.textBaseline="top";
  const w=x.measureText(text).width||targetW;
  x.translate(px,py);x.scale(Math.max(0.6,Math.min(1.15,targetW/w)),1);x.fillText(text,0,0);x.restore();
}
function pasteMultiply(ctx,el,dx,dy,dw,dh){
  // white parts of cropped element become transparent over gradient (multiply)
  ctx.save();ctx.globalCompositeOperation="multiply";
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(el,dx,dy,dw,dh);ctx.restore();
}
function roundedCard(c){
  const out=document.createElement("canvas");out.width=c.width;out.height=c.height;
  const x=out.getContext("2d");x.fillStyle="white";x.fillRect(0,0,c.width,c.height);
  const r=c.width*28/1600;x.beginPath();
  if(x.roundRect)x.roundRect(0,0,c.width,c.height,r);else x.rect(0,0,c.width,c.height);
  x.clip();x.drawImage(c,0,0);return out;
}
function wrapLines(x,text,maxW){
  const words=String(text||"").split(/\s+/).filter(Boolean),lines=[];let cur="";
  for(const w of words){
    const t=cur?cur+" "+w:w;
    if(x.measureText(t).width<=maxW||!cur)cur=t;
    else{lines.push(cur);cur=w;}
  }
  if(cur)lines.push(cur);
  return lines;
}
function fitWrapText(x,text,px,py,maxW,maxH,baseSize){
  let size=baseSize,lines=[];
  while(size>=baseSize*0.5){
    x.font=size+"px Arial";
    lines=wrapLines(x,text,maxW);
    if(lines.length*size*1.28<=maxH)break;
    size*=0.92;
  }
  x.save();x.font=size+"px Arial";x.fillStyle="#111";x.textBaseline="top";x.textAlign="left";
  const lineH=size*1.28;
  lines.forEach((l,i)=>x.fillText(l,px,py+i*lineH));
  x.restore();
  return{size,lines:lines.length,endY:py+lines.length*lineH};
}

// Regional language of the e-Aadhaar (detected from PDF text script).
// Header/footer/red-box strings per language; name/DOB/gender labels are
// taken from the PDF text itself, so any regional card keeps its language
// instead of being forced into Telugu.
const AADHAAR_LANGS={
  te:{font:"'Noto Sans Telugu',Arial",front:"భారత ప్రభుత్వం",
    back:"భారత విశిష్ట గుర్తింపు ప్రాధికార సంస్థ",
    foot:["నా ","ఆధార్,"," నా గుర్తింపు"],mob:"Mob: ",dob:"పుట్టిన తేదీ",
    red:["आधार पहचान का प्रमाण है, नागरिकता या जन्मतिथि का नहीं । इसका उपयोग सत्यापन (ऑनलाइन",
         "प्रमाणीकरण, या क्यूआर कोड/ ऑफ़लाइन एक्सएमएल की स्कैनिंग) के साथ किया जाना चाहिए ।"],
    redFont:"'Noto Sans Devanagari',Arial"},
  kn:{font:"'Noto Sans Kannada',Arial",front:"ಭಾರತ ಸರ್ಕಾರ",
    back:"ಭಾರತೀಯ ವಿಶಿಷ್ಟ ಗುರುತು ಪ್ರಾಧಿಕಾರ",
    foot:["ನನ್ನ ","ಆಧಾರ್,"," ನನ್ನ ಗುರುತು"],mob:"Mobile: ",dob:"ಹುಟ್ಟಿದ ದಿನಾಂಕ",
    red:["ಆಧಾರ್ ಗುರುತಿನ ಪುರಾವೆಯಾಗಿದೆ, ಪೌರತ್ವ ಅಥವಾ ಜನ್ಮ ದಿನಾಂಕದ ಪುರಾವೆ ಅಲ್ಲ. ಇದನ್ನು",
         "ಆನ್‌ಲೈನ್ ದೃಢೀಕರಣ ಅಥವಾ QR ಕೋಡ್ / ಆಫ್‌ಲೈನ್ XML ಸ್ಕ್ಯಾನಿಂಗ್‌ನೊಂದಿಗೆ ಮಾತ್ರ ಬಳಸಬೇಕು."],
    redFont:"'Noto Sans Kannada',Arial"},
  hi:{font:"'Noto Sans Devanagari',Arial",front:"भारत सरकार",
    back:"भारतीय विशिष्ट पहचान प्राधिकरण",
    foot:["मेरा ","आधार,"," मेरी पहचान"],mob:"Mob: ",dob:"जन्म तिथि",
    red:["आधार पहचान का प्रमाण है, नागरिकता या जन्मतिथि का नहीं । इसका उपयोग सत्यापन (ऑनलाइन",
         "प्रमाणीकरण, या क्यूआर कोड/ ऑफ़लाइन एक्सएमएल की स्कैनिंग) के साथ किया जाना चाहिए ।"],
    redFont:"'Noto Sans Devanagari',Arial"},
  bn:{font:"'Noto Sans Bengali',Arial",front:"ভারত সরকার",
    back:"ভারতীয় অনন্য শনাক্তকরণ কর্তৃপক্ষ",
    foot:["আমার ","আধার,"," আমার পরিচয়"],mob:"Mob: "},
  pa:{font:"'Noto Sans Gurmukhi',Arial",front:"ਭਾਰਤ ਸਰਕਾਰ",
    back:"ਭਾਰਤੀ ਵਿਲੱਖਣ ਪਛਾਣ ਅਥਾਰਟੀ",
    foot:["ਮੇਰਾ ","ਆਧਾਰ,"," ਮੇਰੀ ਪਛਾਣ"],mob:"Mob: "},
  gu:{font:"'Noto Sans Gujarati',Arial",front:"ભારત સરકાર",
    back:"ભારતીય વિશિષ્ટ ઓળખ સત્તામંડળ",
    foot:["મારું ","આધાર,"," મારી ઓળખ"],mob:"Mob: "},
  or:{font:"'Noto Sans Oriya',Arial",front:"ଭାରତ ସରକାର",
    back:"ଭାରତୀୟ ଅନନ୍ୟ ଚିହ୍ନଟ ପ୍ରାଧିକରଣ",
    foot:["ମୋର ","ଆଧାର,"," ମୋର ପରିଚୟ"],mob:"Mob: "},
  ta:{font:"'Noto Sans Tamil',Arial",front:"இந்திய அரசு",
    back:"இந்திய தனித்துவ அடையாள ஆணையம்",
    foot:["எனது ","ஆதார்,"," எனது அடையாளம்"],mob:"Mob: "},
  ur:{font:"'Noto Nastaliq Urdu',Arial",front:"حکومت ہند",
    back:"بھارتی منفرد شناختی اتھارٹی",
    foot:["میرا ","آدھار،"," میری شناخت"],mob:"Mob: "},
  ml:{font:"'Noto Sans Malayalam',Arial",front:"ഭാരത സർക്കാർ",
    back:"ഭാരതീയ സവിശേഷ തിരിച്ചറിയൽ അതോറിറ്റി",
    foot:["എന്റെ ","ആധാർ,"," എന്റെ തിരിച്ചറിയൽ"],mob:"Mob: "}
};
function aadhaarLang(d){return AADHAAR_LANGS[d&&d.lang]||AADHAAR_LANGS.te;}
function aadhaarBrushSynthetic(x,dx,dy,dw,dh){
  // Fallback only, if the source brush cannot be extracted from the card.
  const band=(y0,h,colour)=>{
    const P=(fx,fy)=>[dx+fx*dw,y0+fy*h];
    const pts=[[0.035,0.10],[0.16,0.035],[0.34,0.055],[0.52,0.02],
      [0.70,0.045],[0.86,0.05],[0.905,0.09],[0.94,0.20],[0.96,0.32],
      [0.96,0.64],[0.945,0.82],[0.91,0.93],[0.86,0.95],[0.70,0.96],
      [0.52,0.925],[0.34,0.97],[0.16,0.93],[0.035,0.90]];
    x.fillStyle=colour;x.beginPath();
    let p=P(pts[0][0],pts[0][1]);x.moveTo(p[0],p[1]);
    for(let i=1;i<pts.length;i++){p=P(pts[i][0],pts[i][1]);x.lineTo(p[0],p[1]);}
    x.quadraticCurveTo(dx+0.012*dw,y0+0.50*h,dx+0.035*dw,y0+0.10*h);
    x.closePath();x.fill();
    for(const [sy,tip,th] of [[0.36,1.0,0.12],[0.52,1.01,0.13]]){
      x.beginPath();
      let q=P(0.93,sy);x.moveTo(q[0],q[1]);
      q=P(tip-0.015,sy+0.015);x.lineTo(q[0],q[1]);
      q=P(tip,sy+th*0.5);x.lineTo(q[0],q[1]);
      q=P(tip-0.015,sy+th-0.015);x.lineTo(q[0],q[1]);
      q=P(0.93,sy+th);x.lineTo(q[0],q[1]);
      x.closePath();x.fill();
    }
  };
  x.save();
  band(dy,dh*0.46,"#f07d00");
  band(dy+dh*0.52,dh*0.46,"#00b065");
  x.restore();x.fillStyle="#0a0a0a";
}
function aadhaarExtractBrush(back){
  // Extract the ACTUAL orange/green brush bands from the source e-Aadhaar
  // back-card header (ref 1199x710: brush x225-837, y48-127; identical
  // geometry on Telugu/Kannada samples) and reuse that exact silhouette.
  // Header text inside the brush is cleaned out by filling each row's
  // interior; bands are recoloured solid orange/green. Each band is
  // normalised to the template width (source orange band is shorter than
  // the green), preserving its own taper/streak shape. The back card is
  // used for BOTH sides (some front cards have no logo / shifted header),
  // so the shape is the same fixed shape every conversion and language.
  try{
    const F=(n)=>n/1199,G=(n)=>n/710;
    const el=relCrop(back,F(200),G(38),F(660),G(100));
    const w=el.width,h=el.height;
    const d=el.getContext("2d").getImageData(0,0,w,h).data;
    const cls=new Int8Array(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const k=(j*w+i)*4,r=d[k],g=d[k+1],b=d[k+2];
      if(r>200&&g>90&&g<215&&b<200&&r>g+30)cls[j*w+i]=1;
      else if(g>140&&r<215&&g>r+20)cls[j*w+i]=2;
    }
    const band=(code,colour)=>{
      let x0=w,x1=-1,y0=h,y1=-1,n=0;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(cls[j*w+i]===code){
        n++;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}
      if(n<w*h*0.01||x1-x0<w*0.3||y1-y0<h*0.15)return null;
      const bw=x1-x0+1,bh=y1-y0+1,rows=[];
      for(let j=0;j<bh;j++){
        let lo=-1,hi=-1;
        for(let i=0;i<bw;i++)if(cls[(y0+j)*w+x0+i]===code){
          if(lo<0)lo=i;hi=i;}
        rows.push(lo<0?null:[lo,hi]);
      }
      for(let j=0;j<bh;j++)if(!rows[j]){ // row fully covered by text
        for(let dd=1;dd<bh;dd++){
          if(j-dd>=0&&rows[j-dd]){rows[j]=rows[j-dd];break;}
          if(j+dd<bh&&rows[j+dd]){rows[j]=rows[j+dd];break;}
        }
      }
      if(rows.some(r=>!r))return null;
      const med=(arr,j)=>{const v=arr.slice(Math.max(0,j-1),j+2)
        .sort((a,b)=>a-b);return v[Math.floor((v.length-1)/2)];};
      const los=rows.map(r=>r[0]),his=rows.map(r=>r[1]);
      const pad=Math.max(1,Math.round(w/400));
      const c=document.createElement("canvas");c.width=bw;c.height=bh;
      const cx=c.getContext("2d");
      cx.fillStyle="#fff";cx.fillRect(0,0,bw,bh);
      cx.fillStyle=colour;
      for(let j=0;j<bh;j++){
        const lo=Math.max(0,med(los,j)-pad),hi=Math.min(bw-1,med(his,j)+pad);
        cx.fillRect(lo,j,hi-lo+1,1);
      }
      return c;
    };
    const orange=band(1,"#f07d00"),green=band(2,"#00b065");
    return orange&&green?{orange,green}:null;
  }catch(e){return null;}
}
function aadhaarBrush(x,dx,dy,dw,dh,s,back){
  const bands=back?aadhaarExtractBrush(back):null;
  if(!bands){aadhaarBrushSynthetic(x,dx,dy,dw,dh);return;}
  // White parts are multiply-invisible over the gradient background.
  pasteMultiply(x,bands.orange,dx,dy,dw,dh*0.46);
  pasteMultiply(x,bands.green,dx,dy+dh*0.52,dw,dh*0.46);
  x.fillStyle="#0a0a0a";
}
function aadhaarParse(items){
  // pdf.js splits text into sub-word fragments: group by line (y), sort by x,
  // join WITHOUT adding spaces (fragments already carry their spaces).
  // Front card (left) and back card (right) share the same y rows, so each
  // y-line is split into column segments at large x gaps (>60pt); otherwise
  // the name line merges with the right-column address on the same row.
  const rawLines=[];
  for(const i of items.filter(i=>i.s).sort((a,b)=>b.y-a.y||a.x-b.x)){
    const L=rawLines.find(l=>Math.abs(l.y-i.y)<1.5);
    if(L)L.items.push(i);else rawLines.push({y:i.y,items:[i]});
  }
  const lines=[];
  for(const L of rawLines){
    L.items.sort((a,b)=>a.x-b.x);
    let seg=null,prev=null;
    for(const i of L.items){
      if(!seg||(prev&&i.x-prev.x>60)){seg={y:L.y,x:i.x,items:[]};lines.push(seg);}
      seg.items.push(i);prev=i;
    }
  }
  for(const L of lines){
    L.text=L.items.map(i=>i.s).join("").replace(/\0/g,"").replace(/\s+/g," ").trim();
    L.x=Math.min(...L.items.map(i=>i.x));
  }
  lines.sort((a,b)=>b.y-a.y||a.x-b.x);
  const text=lines.map(l=>l.text).join("\n");
  const grab=(re)=>{const m=text.match(re);return m?m[1].trim():"";};
  const ADDR_WORDS=/\b(STREET|ST\.|ROAD|RD\.|NAGAR|COLONY|DISTRICT|DIST\.?|PIN|VTC|PO:|STATE|VILLAGE|MANDAL|TALUK|CITY|TOWN|LANE|AVENUE|HOUSE|FLAT|NEAR|OPP\.?|MAIN|CROSS|EXTENSION|LAYOUT|APARTMENT|FLOOR|WARD|BLOCK|SECTOR|PHASE|GOVERNMENT|INDIA|UNIQUE|IDENTIFICATION|AUTHORITY|ADDRESS|ENROLMENT|DOB|MALE|FEMALE|MOBILE)\b/i;
  const cleanEn=(t)=>{
    const m=(t||"").match(/^([A-Za-z][A-Za-z.']*(?: [A-Za-z][A-Za-z.']*)*)/);
    return m?m[1].replace(/\s+/g," ").trim():"";
  };
  const INDIC=/[\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/;
  const cleanReg=(t,keep)=>{
    // Keep regional-script runs only; merge fragments split by stray spaces:
    // a token that is 1 char, or starts with a combining mark, belongs to
    // the previous word.
    const toks=((t||"").match(/[\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u200C\u200D]+/g)||[])
      .filter(w=>keep||!/^(చిరు|నామా|పురుషుడు|స్త్రీ|ప్రభుత్వం|ವಿಶಿಷ್ಟ|పుట్టిన|తేదీ)$/.test(w));
    const out=[];
    for(const w of toks){
      if(out.length&&(w.length<=1||/^\p{M}/u.test(w)))
        out[out.length-1]+=w;
      else out.push(w);
    }
    return out.join(" ");
  };
  const isReg=(t)=>INDIC.test(t)&&!/[A-Za-z]/.test(t);
  // Anchor on the front-card DOB line: name lines sit directly above it in
  // the same left column (Telugu name, then English name, then DOB, gender).
  // This beats "longest ALL-CAPS line", which picks address lines such as
  // "NEW KAINIKATTU STREET" when the person's name is short.
  let nameReg="",nameEn="";
  const dobLine=lines.find(l=>/DOB:/.test(l.text)&&l.x<250);
  if(dobLine){
    const above=lines.filter(l=>l.y>dobLine.y+3&&l.y<dobLine.y+38&&
      Math.abs(l.x-dobLine.x)<30&&l.x<250&&l.text)
      .sort((a,b)=>a.y-b.y); // closest to DOB first
    const enLine=above.find(l=>/[A-Za-z]/.test(l.text)&&!ADDR_WORDS.test(l.text));
    if(enLine)nameEn=cleanEn(enLine.text);
    const teLine=above.find(l=>isReg(l.text)&&(!enLine||l.y>enLine.y));
    if(teLine)nameReg=cleanReg(teLine.text);
  }
  // Fallback: letter block at top of page — "To" then Telugu name, English name.
  if(!nameEn||!nameReg){
    const ti=lines.findIndex(l=>l.text==="To");
    if(ti>=0){
      const below=lines.slice(ti+1).filter(l=>Math.abs(l.x-lines[ti].x)<30&&l.text);
      if(!nameReg){const t=below.find(l=>isReg(l.text));if(t)nameReg=cleanReg(t.text);}
      if(!nameEn){
        const e=below.find(l=>/[A-Za-z]/.test(l.text)&&!ADDR_WORDS.test(l.text)&&
          !/^[SW]\/O\b/i.test(l.text));
        if(e)nameEn=cleanEn(e.text);
      }
    }
  }
  // A regional name parsed as only a fragment (e.g. last syllables) means
  // the name line above DOB was split/wrapped: recover the fuller regional
  // name from the letter block ("To" + regional name) if it is longer.
  if(nameReg.replace(/\s/g,"").length<5){
    const ti2=lines.findIndex(l=>l.text==="To");
    if(ti2>=0){
      const cand=lines.slice(ti2+1,ti2+6)
        .filter(l=>Math.abs(l.x-lines[ti2].x)<30&&isReg(l.text))
        .map(l=>cleanReg(l.text)).sort((a,b)=>b.length-a.length)[0];
      if(cand&&cand.length>nameReg.length)nameReg=cand;
    }
  }
  // Last fallback: longest caps line, excluding address keywords/right column.
  if(!nameEn){
    nameEn=lines.filter(l=>l.x<250&&/^[A-Z][A-Z .']+$/.test(l.text)&&
        !ADDR_WORDS.test(l.text))
      .sort((a,b)=>b.text.length-a.text.length)
      .map(l=>cleanEn(l.text))[0]||"";
  }
  if(!nameReg){
    nameReg=lines.filter(l=>l.x<250&&isReg(l.text))
      .map(l=>cleanReg(l.text)).filter(t=>t.split(" ").length>=2)
      .sort((a,b)=>b.length-a.length)[0]||"";
  }
  // Gender from the front-card line near DOB (right column may contain
  // address text); FEMALE must be checked before MALE.
  let gender="",genderReg="";
  const genLine=lines.find(l=>l.x<250&&/\b(FEMALE|MALE)\b/.test(l.text)&&
    (!dobLine||Math.abs(l.y-dobLine.y)<25));
  if(genLine){gender=/FEMALE/.test(genLine.text)?"FEMALE":"MALE";
    genderReg=cleanReg(genLine.text.split(/FEMALE|MALE/)[0],true);}
  else gender=/FEMALE/.test(text)?"FEMALE":"MALE";
  const dobLabel=dobLine?cleanReg(dobLine.text.split(/DOB:/)[0],true):"";
  // Dominant Indic script in the PDF text = card language.
  const BLOCKS=[["hi",0x0900,0x097F],["bn",0x0980,0x09FF],["pa",0x0A00,0x0A7F],
    ["gu",0x0A80,0x0AFF],["or",0x0B00,0x0B7F],["ta",0x0B80,0x0BFF],
    ["te",0x0C00,0x0C7F],["kn",0x0C80,0x0CFF],["ml",0x0D00,0x0D7F],["ur",0x0600,0x06FF]];
  let lang="te",best=0;
  for(const[code,lo,hi]of BLOCKS){
    let n=0;for(const ch of text){const c=ch.codePointAt(0);if(c>=lo&&c<=hi)n++;}
    if(n>best){best=n;lang=code;}
  }
  // English address: right-column lines after "Address:" until PIN included.
  // Do NOT stop at "Details as on:"/front-card segments: with a long address
  // the state+PIN line sits below those segments in y order, and breaking
  // there cuts "Andhra Pradesh - PIN" off the back card.
  let addr="";
  const ai=lines.findIndex(l=>/^Address:/.test(l.text)&&l.x>250);
  if(ai>=0){
    const ax=lines[ai].x,ay=lines[ai].y,parts=[];
    const first=lines[ai].text.replace(/^Address:\s*/,"").trim();
    if(first)parts.push(first);
    for(let i=ai+1;i<lines.length;i++){
      const L=lines[i],t=L.text;
      if(!t)continue;
      if(ay-L.y>75)break; // below the back-card address block
      if(Math.abs(L.x-ax)>40)continue; // same right column only
      if(/^\d{4} \d{4} \d{4}/.test(t)||/^VID\b/.test(t))break;
      if(/Details as on|Aadhaar no/i.test(t))continue;
      parts.push(t);
      if(/\b\d{6}\b/.test(t))break; // PIN line included: address complete
    }
    addr=parts.join(" ").replace(/\s+/g," ").trim();
    if(addr&&!/\b\d{6}\b/.test(addr)){
      // Fallback: append state+PIN from the letter block at the top.
      const st=grab(/State:\s*([^,\n]+)/i);
      const pin=grab(/PIN Code:\s*(\d{6})/i);
      if(pin)addr=addr.replace(/,\s*$/,"")+", "+(st?st+" - ":"")+pin;
    }
  }
  return{
    lang,nameReg,nameTe:nameReg,nameEn,dobLabel,genderReg,
    dob:grab(/DOB:\s*(\d{2}\/\d{2}\/\d{4})/),
    gender,
    genderTe:genderReg||(gender==="FEMALE"?"స్త్రీ":"పురుషుడు"),
    mobile:grab(/Mobile(?:\s*No\.?|\s*Number)?\s*:\s*(?:\+91[\s-]?)?(\d{10})/i),
    aadhaar:grab(/(\d{4} \d{4} \d{4})/),
    vid:grab(/VID\s*:\s*([\d ]{14,19})/).replace(/\s+/g," ").trim(),
    issued:grab(/issued:\s*([\d\/]+)/i),
    details:grab(/Details as on:\s*([\d\/]+)/i),
    address:addr
  };
}
async function aadhaarData(pdf){
  const page=await pdf.getPage(1);
  const tc=await page.getTextContent();
  return aadhaarParse(tc.items.map(i=>({s:i.str,x:i.transform[4],y:i.transform[5]})));
}
function aadhaarRegionalNameCrop(front){
  // Some e-Aadhaar PDFs (A4 variant) carry a broken regional-font text
  // layer: the name extracts as a fragment (e.g. last syllables only)
  // although the printed card shows the full name. Crop the printed
  // regional name line itself from the front card (first dark-text row
  // band right of the photo, below the header) so the full name shows.
  try{
    const sx=front.width/1199,sy=front.height/710;
    const x0=Math.round(470*sx),x1=Math.round(1120*sx);
    const y0=Math.round(145*sy),y1=Math.round(265*sy);
    const W=x1-x0,H=y1-y0;
    const im=front.getContext("2d").getImageData(x0,y0,W,H),px=im.data;
    const dark=(i,j)=>{const k=(j*W+i)*4;return px[k]+px[k+1]+px[k+2]<620;};
    const rowDark=new Array(H).fill(0);
    for(let j=0;j<H;j++){let n=0;for(let i=0;i<W;i++)if(dark(i,j))n++;rowDark[j]=n;}
    const minDark=Math.max(2,3*sx);
    let top=-1,bottom=-1,gap=0;
    for(let j=0;j<H;j++){
      if(rowDark[j]>minDark){if(top<0)top=j;bottom=j;gap=0;}
      else if(top>=0){gap++;if(gap>7*sy)break;}
    }
    if(top<0)return null;
    const hRef=(bottom-top)/sy;
    if(hRef<10||hRef>55)return null;
    let left=W,right=-1;
    for(let i=0;i<W;i++)for(let j=top;j<=bottom;j++)
      if(dark(i,j)){if(i<left)left=i;if(i>right)right=i;break;}
    if(right<0||(right-left)/sx<15)return null;
    const padX=Math.round(4*sx),padY=Math.round(3*sy);
    const cx0=Math.max(0,left-padX),cx1=Math.min(W,right+padX);
    const cy0=Math.max(0,top-padY),cy1=Math.min(H,bottom+padY);
    const el=document.createElement("canvas");
    el.width=cx1-cx0;el.height=cy1-cy0;
    const ex=el.getContext("2d");ex.fillStyle="#fff";ex.fillRect(0,0,el.width,el.height);
    ex.drawImage(front,x0+cx0,y0+cy0,el.width,el.height,0,0,el.width,el.height);
    return aadhaarEnhance(el);
  }catch(e){return null;}
}
function aadhaarTemplateFront(front,back,d,W,H,showPhone){
  // Coordinates measured pixel-close from Mana Seva 1600x1005 output.
  // Source element fractions measured on e-Aadhaar front crop (1199x710 ref).
  const c=aadhaarBg(W,H),x=c.getContext("2d"),s=W/1600;
  const F=(n)=>n/1199, G=(n)=>n/710;
  x.fillStyle="#0a0a0a";x.textBaseline="top";
  const L=aadhaarLang(d);
  // Emblem + Aadhaar logo from the BACK card crop (fixed/clear there);
  // some front cards (e.g. Kannada) have no logo and the front emblem
  // crop is offset by the left margin, so it came out blank.
  const emb=aadhaarEnhance(relCrop(back,F(52),G(38),F(70),G(100)));
  pasteMultiply(x,emb,92*s,20*s,126*s,180*s);
  pasteMultiply(x,emb,92*s,20*s,126*s,180*s);
  aadhaarBrush(x,325*s,48*s,885*s,148*s,s,back);
  const logo=aadhaarEnhance(relCrop(back,F(885),G(42),F(145),G(105)),true);
  pasteMultiply(x,logo,1226*s,18*s,332*s,234*s);
  pasteMultiply(x,logo,1226*s,18*s,332*s,234*s);
  drawFitText(x,L.front,570*s,58*s,360*s,(52*s)+"px "+L.font);
  drawFitText(x,"Government of India",500*s,140*s,415*s,(46*s)+"px Arial");
  if(d.issued){x.save();x.translate(68*s,744*s);x.rotate(-Math.PI/2);
    x.font=(34*s)+"px Arial";x.fillStyle="#0a0a0a";x.textBaseline="alphabetic";
    x.fillText("Aadhaar No. Issued: "+d.issued,0,0);x.restore();}
  const photo=relCrop(front,F(238),G(173),F(215),G(264));
  x.fillStyle="#fff";x.fillRect(70*s,280*s,374*s,462*s);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  x.drawImage(photo,78*s,288*s,358*s,446*s);
  x.fillStyle="#282828";x.font="bold "+(7*s)+"px Arial";x.textBaseline="top";
  for(let xx=70;xx<444;xx+=28){x.fillText("UIDAIGO",xx*s,280*s);x.fillText("UIDAIGO",xx*s,736*s);}
  for(let yy=280;yy<742;yy+=28){[70,438].forEach(xx=>{x.save();x.translate((xx+6)*s,(yy+28)*s);x.rotate(-Math.PI/2);x.fillText("UIDAIGO",0,0);x.restore();});}
  x.fillStyle="#0a0a0a";
  const sm=document.createElement("canvas");sm.width=330;sm.height=370;
  const sx=sm.getContext("2d");sx.filter="grayscale(1)";
  sx.drawImage(photo,0,0,330,370);
  x.drawImage(sm,1362*s,310*s,165*s,185*s);
  x.fillStyle="#0a0a0a";x.font=(25*s)+"px Arial";x.textBaseline="top";
  x.fillText(d.aadhaar,1362*s,500*s);
  const tx=458*s;
  // Fragment regional name (broken text layer): paste the printed name
  // line cropped from the front card instead of the fragment text.
  const nameImg=(d.nameReg||"").replace(/\s/g,"").length<5
    ?aadhaarRegionalNameCrop(front):null;
  if(nameImg){
    const nh=54*s,nw=Math.min(620*s,nh*nameImg.width/nameImg.height);
    pasteMultiply(x,nameImg,tx+6*s,262*s,nw,nh);
    pasteMultiply(x,nameImg,tx+6*s,262*s,nw,nh);
  }else drawFitText(x,d.nameReg,tx+6*s,264*s,620*s,(46*s)+"px "+L.font);
  drawFitText(x,d.nameEn,tx,340*s,606*s,(42*s)+"px Arial");
  x.fillStyle="#0a0a0a";x.font=(46*s)+"px "+L.font;
  const dobTe=((d.dobLabel||"").replace(/\s/g,"").length>=4?d.dobLabel:(L.dob||"పుట్టిన తేదీ"))+"/";
  x.fillText(dobTe,tx+6*s,398*s);
  const dobW=x.measureText(dobTe).width;
  x.font=(42*s)+"px Arial";
  x.fillText("DOB: "+d.dob,tx+dobW+12*s,404*s);
  x.font=(46*s)+"px "+L.font;
  const genTe=(d.genderReg||d.genderTe)+"/ ";
  x.fillText(genTe,tx+6*s,469*s);
  const genW=x.measureText(genTe).width;
  x.font=(42*s)+"px Arial";
  x.fillText(d.gender,tx+genW+12*s,475*s);
  if(showPhone&&d.mobile){
    x.fillStyle="#0a0a0a";x.font=(55*s)+"px Arial";
    x.fillText(L.mob+d.mobile,464*s,524*s);
  }
  x.strokeStyle="#dc0000";x.lineWidth=5*s;
  x.strokeRect(488*s,611*s,1048*s,157*s);
  const redLines=L.red||AADHAAR_LANGS.hi.red;
  const redFont=L.redFont||AADHAAR_LANGS.hi.redFont;
  const lines=[
    [redLines[0],"bold "+(30*s)+"px "+redFont],
    [redLines[1],"bold "+(30*s)+"px "+redFont],
    ["Aadhaar is proof of identity, not of citizenship or date of birth. It should be",
     "bold "+(30*s)+"px Arial"],
    ["used with verification (online authentication, or scanning of QR code / offline XML).",
     (30*s)+"px Arial"]];
  lines.forEach((ln,i)=>drawFitText(x,ln[0],514*s,(618+i*37)*s,988*s,ln[1]));
  x.textAlign="center";x.textBaseline="top";x.fillStyle="#0a0a0a";
  x.font="bold "+(80*s)+"px Arial";
  x.fillText(d.aadhaar,867*s,772*s);
  x.font=(38*s)+"px Arial";
  if(d.vid)x.fillText("VID: "+d.vid,865*s,845*s);
  x.textAlign="left";x.fillStyle="#dc0000";
  x.font="bold "+(13*s)+"px Arial";
  x.fillText("UIDAIGO".repeat(70),0,882*s);
  x.font="bold "+(70*s)+"px "+L.font;
  const footW=L.foot.map(t=>x.measureText(t).width);
  let fx=(1600*s-footW.reduce((a,b)=>a+b,0))/2;
  L.foot.forEach((t,i)=>{
    x.fillStyle=i===1?"#dc0000":"#0a0a0a";
    x.fillText(t,fx,902*s);fx+=footW[i];
  });
  return roundedCard(c);
}
function aadhaarTemplateBack(back,d,W,H){
  const c=aadhaarBg(W,H),x=c.getContext("2d"),s=W/1600;
  const F=(n)=>n/1199, G=(n)=>n/710;
  x.fillStyle="#111";x.textBaseline="top";
  // Lion emblem + Aadhaar logo: tight crops (no border/dashed line),
  // contrast/saturation enhanced, fixed positions, aspect preserved.
  const emb=aadhaarEnhance(relCrop(back,F(52),G(38),F(70),G(100)));
  pasteMultiply(x,emb,92*s,22*s,126*s,180*s);
  pasteMultiply(x,emb,92*s,22*s,126*s,180*s);
  aadhaarBrush(x,315*s,45*s,960*s,135*s,s,back);
  const logo=aadhaarEnhance(relCrop(back,F(885),G(42),F(145),G(105)),true);
  pasteMultiply(x,logo,1285*s,28*s,275*s,199*s);
  pasteMultiply(x,logo,1285*s,28*s,275*s,199*s);
  // Bold black header text over saturated orange (regional) / green (English).
  const L=aadhaarLang(d);
  drawFitText(x,L.back,420*s,55*s,620*s,"bold "+(44*s)+"px "+L.font,"#000");
  drawFitText(x,"Unique Identification Authority of India",390*s,123*s,660*s,"bold "+(42*s)+"px Arial","#000");
  if(d.details){x.save();x.translate(42*s,720*s);x.rotate(-Math.PI/2);
    x.font=(34*s)+"px Arial";x.fillStyle="#111";x.textBaseline="alphabetic";
    x.fillText("Details as on: "+d.details,0,0);x.restore();x.textBaseline="top";}
  // Telugu address as image element (text layer script is unreliable),
  // English re-typeset. Dynamic crop = full Telugu lines even on long
  // addresses; aspect preserved and fitted into the zone above "Address:"
  // (shrinks instead of cutting or stretching when there are more lines).
  const teAddr=aadhaarEnhance(aadhaarTeluguAddrCrop(back));
  const teRatio=teAddr.width/teAddr.height;
  let teW=815*s,teH=teW/teRatio;
  if(teH>182*s){teH=182*s;teW=teH*teRatio;}
  pasteMultiply(x,teAddr,80*s,228*s,teW,teH);
  pasteMultiply(x,teAddr,80*s,228*s,teW,teH);
  x.fillStyle="#111";x.font="bold "+(40*s)+"px Arial";x.fillText("Address:",85*s,425*s);
  // Fit all address lines above the Aadhaar number (770*s): shrink if long.
  fitWrapText(x,d.address||"",85*s,478*s,760*s,272*s,40*s);
  const qr=relCrop(back,F(670),G(180),F(340),G(340));
  x.imageSmoothingEnabled=false;
  x.drawImage(qr,940*s,240*s,500*s,500*s);
  x.imageSmoothingEnabled=true;
  x.fillStyle="#111";x.font="bold "+(72*s)+"px Arial";x.textAlign="center";
  x.fillText(d.aadhaar,800*s,770*s);
  x.font=(36*s)+"px Arial";
  if(d.vid)x.fillText("VID: "+d.vid,800*s,852*s);
  x.textAlign="left";x.fillStyle="#dc0000";x.font="bold "+(13*s)+"px Arial";
  x.fillText("UIDAIGO".repeat(60),0,902*s);
  x.fillStyle="#111";x.font="bold "+(38*s)+"px Arial";x.textAlign="center";
  x.fillText("☎ 1947    |    ✉ help@uidai.gov.in    |    www.uidai.gov.in",800*s,930*s);
  x.textAlign="left";
  return roundedCard(c);
}

function aadhaarDetectCards(c){
  // Card position is NOT fixed by page fraction: Letter-page e-Aadhaar
  // (samples) puts cards at y .715-.93, but A4-page e-Aadhaar puts them
  // higher, so fixed crops cut the header/photo and pulled address/QR
  // into the emblem/logo crops. Detect the back card from its green
  // header brush instead (ref card 1199x710: green brush x225-837,
  // y93-127, identical geometry across languages), derive both card
  // rectangles from it, and fall back to the old fixed fractions only
  // if detection fails validation.
  try{
    const W=c.width,H=c.height,step=Math.max(1,Math.round(W/850));
    const d=c.getContext("2d").getImageData(0,0,W,H).data;
    const isGreen=(x,y)=>{const k=(y*W+x)*4,r=d[k],g=d[k+1],b=d[k+2];
      return g>140&&r<215&&g>r+20;};
    const yLo=Math.round(H*0.50),yHi=Math.round(H*0.88);
    let peakY=-1,peakN=0;const rowN=new Map();
    for(let y=yLo;y<yHi;y+=step){
      let n=0;for(let x=Math.round(W/2);x<W;x+=step)if(isGreen(x,y))n++;
      rowN.set(y,n);if(n>peakN){peakN=n;peakY=y;}
    }
    if(peakY<0||peakN<(W/step)*0.08)return null;
    let gy0=peakY,gy1=peakY;
    while(gy0-step>=yLo&&(rowN.get(gy0-step)||0)>peakN*0.5)gy0-=step;
    while(gy1+step<yHi&&(rowN.get(gy1+step)||0)>peakN*0.5)gy1+=step;
    let gx0=W,gx1=-1;
    for(let y=gy0;y<=gy1;y+=step)
      for(let x=Math.round(W/2);x<W;x+=step)if(isGreen(x,y)){
        if(x<gx0)gx0=x;if(x>gx1)gx1=x;}
    if(gx1<0)return null;
    const cardW=(gx1-gx0+step)/((837-225)/1199);
    const cardH=cardW*710/1199;
    const backX=gx0-(225/1199)*cardW;
    const cardY=gy0-(93/710)*cardH;
    const frontX=backX-cardW*1.02; // card + 2% gap (measured on samples)
    if(cardW<W*0.34||cardW>W*0.56)return null;
    if(frontX<-W*0.02||backX+cardW>W*1.02)return null;
    if(cardY<H*0.45||cardY+cardH>H*0.99)return null;
    return{front:[frontX,cardY,frontX+cardW,cardY+cardH],
           back:[backX,cardY,backX+cardW,cardY+cardH]};
  }catch(e){return null;}
}
async function convertAadhaar(){
  const files=[...queues.AADHAAR];
  if(!files.length){statusEl.textContent="Choose File first for Aadhaar PVC";return false;}
  const pwTyped=aadhaarPwClean($("opt-aadhaar-pw").value);$("opt-aadhaar-pw").value=pwTyped;
  const pwEdited=pwTyped!==aadhaarPwAuto; // user edited/cleared field: use typed value as-is
  const showPhone=$("opt-aadhaar-showphone").value==="yes";
  const newDesign=$("opt-aadhaar-design").value==="new";
  const QUALITY={normal:[1006,632,0.92,4],good:[1600,1005,0.97,6],high:[2012,1264,0.98,8],super:[3200,2010,1.0,12]};
  const [W,H,JQ,SCALE]=QUALITY[$("opt-aadhaar-quality").value]||QUALITY.good;
  for(const file of files){
    statusEl.textContent="Converting Aadhaar PVC: "+file.name+" ...";
    const data=await file.arrayBuffer();
    let pdf;
    const pw=pwEdited?pwTyped:aadhaarPwFromName(file.name);
    try{pdf=await pdfjsLib.getDocument(pw?{data,password:pw}:{data}).promise;}
    catch(e){throw new Error(file.name+": password wrong / PDF open avvaledu. Correct password enter cheyyi. Points deduct avvaledu.");}
    const c=await renderPage(pdf,1,SCALE);
    const det=aadhaarDetectCards(c);
    let front=det?cropCanvas(c,...det.front)
      :cropCanvas(c,c.width*0.025,c.height*0.715,c.width*0.495,c.height*0.93);
    let back=det?cropCanvas(c,...det.back)
      :cropCanvas(c,c.width*0.505,c.height*0.715,c.width*0.975,c.height*0.93);
    let frontCard,backCard;
    const d=await aadhaarData(pdf); // mobile number auto-taken from PDF itself
    const mobile=d.mobile;
    if(newDesign){
      if(d.aadhaar&&d.nameEn){
        frontCard=aadhaarTemplateFront(front,back,d,W,H,showPhone);
        backCard=aadhaarTemplateBack(back,d,W,H);
      }else{ // fallback: crop + gradient
        if(showPhone)front=aadhaarInsertMobile(front,mobile);
        frontCard=aadhaarCardSize(aadhaarGradient(front),W,H);
        backCard=aadhaarCardSize(aadhaarGradient(back),W,H);
      }
    }else{
      if(showPhone)front=aadhaarInsertMobile(front,mobile);
      frontCard=aadhaarCardSize(front,W,H);backCard=aadhaarCardSize(back,W,H);
    }
    const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
    // Front/back side by side at PVC size with clear white gap for print/cut.
    const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    ax.drawImage(frontCard,cx,cy,cw,ch);
    ax.drawImage(backCard,cx+cw+gapA4,cy,cw,ch);
    ax.strokeStyle="#999";ax.lineWidth=2;
    ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
    // Side-by-side merged image (front+back) every conversion, primary output.
    const merged=document.createElement("canvas");
    const gapSide=Math.max(40,Math.round(W*0.04)); // white space between front/back
    merged.width=W*2+gapSide;merged.height=H;
    const mx=merged.getContext("2d");mx.fillStyle="white";mx.fillRect(0,0,merged.width,H);
    mx.drawImage(frontCard,0,0);mx.drawImage(backCard,W+gapSide,0);
    const mergedBlob=await canvasJpegBlob(merged,JQ);
    const frontBlob=await canvasJpegBlob(frontCard,JQ);
    const backBlob=await canvasJpegBlob(backCard,JQ);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
    await chargeOne("AADHAAR");
    const base=baseName(file.name);
    await downloadBlob(mergedBlob,base+"_aadhaar_side_by_side.jpg");
    await downloadBlob(frontBlob,base+"_aadhaar_front.jpg");
    await downloadBlob(backBlob,base+"_aadhaar_back.jpg");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),base+"_aadhaar_A4.pdf");
    statusEl.textContent=file.name+": Aadhaar PVC "+W+"x"+H+" Side-by-Side/Front/Back/A4 Done!"+((showPhone&&!mobile)?" (PDF lo mobile number ledu, Mob line veyyaledu)":"");
    if(pdf.destroy)await pdf.destroy();
    queues.AADHAAR=queues.AADHAAR.filter(x=>x!==file);renderLists();
  }
  return true;
}
function seniorCard(src){
  const out=document.createElement("canvas");out.width=1600;out.height=1015;
  const ctx=out.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,1600,1015);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.filter="contrast(1.03) saturate(1.03)";
  ctx.drawImage(src,0,0,1600,1015);ctx.filter="none";
  // gentle unsharp mask so letters stay crisp, not pixelated
  const img=ctx.getImageData(0,0,1600,1015),d=img.data,copy=new Uint8ClampedArray(d),W=1600;
  for(let y=1;y<1014;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4;
    for(let k=0;k<3;k++){const v=copy[i+k]*1.6-0.15*(copy[i-4+k]+copy[i+4+k]+copy[i-W*4+k]+copy[i+W*4+k]);d[i+k]=v<0?0:v>255?255:v;}}
  ctx.putImageData(img,0,0);return out;
}
async function convertSenior(){
  const files=[...queues.SENIOR];
  if(!files.length){statusEl.textContent="Choose File first for Senior Citizen Card";return false;}
  for(const file of files){
    statusEl.textContent="Converting Senior Citizen Card: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    // render at higher scale than the shared cap for letter clarity
    const page=await pdf.getPage(1),vp=page.getViewport({scale:8});
    const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
    const cctx=c.getContext("2d");cctx.fillStyle="white";cctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:cctx,viewport:vp}).promise;
    // AP Senior Citizen Card PDF: front top, back below on A4; crop widened so no letters cut
    const frontCard=seniorCard(cropCanvas(c,c.width*0.286,c.height*0.131,c.width*0.714,c.height*0.329));
    const backCard=seniorCard(cropCanvas(c,c.width*0.286,c.height*0.372,c.width*0.714,c.height*0.570));
    const W=1600,H=1015,gapSide=64;
    const merged=document.createElement("canvas");
    merged.width=W*2+gapSide;merged.height=H;
    const mx=merged.getContext("2d");mx.fillStyle="white";mx.fillRect(0,0,merged.width,H);
    mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality="high";
    mx.drawImage(frontCard,0,0);mx.drawImage(backCard,W+gapSide,0);
    const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
    const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    ax.drawImage(frontCard,cx,cy,cw,ch);
    ax.drawImage(backCard,cx+cw+gapA4,cy,cw,ch);
    ax.strokeStyle="#999";ax.lineWidth=2;
    ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
    const mergedBlob=await canvasJpegBlob(merged,0.98);
    const frontBlob=await canvasJpegBlob(frontCard,0.98);
    const backBlob=await canvasJpegBlob(backCard,0.98);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
    await chargeOne("SENIOR"); // 1 point per PDF, after successful generation
    const base=baseName(file.name);
    await downloadBlob(mergedBlob,base+"_senior_side_by_side.jpg");
    await downloadBlob(frontBlob,base+"_senior_front.jpg");
    await downloadBlob(backBlob,base+"_senior_back.jpg");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),base+"_senior_A4.pdf");
    statusEl.textContent=file.name+": Senior Citizen Card Side-by-Side/Front/Back/A4 Done!";
    if(pdf.destroy)await pdf.destroy();
    queues.SENIOR=queues.SENIOR.filter(x=>x!==file);renderLists();
  }
  return true;
}

function cghsCard(src){
  const out=document.createElement("canvas");out.width=1600;out.height=1010;
  const ctx=out.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,1600,1010);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.filter="contrast(1.02) saturate(1.02)";
  ctx.drawImage(src,0,0,1600,1010);ctx.filter="none";
  return out;
}
async function convertCghs(){
  const files=[...queues.CGHS];
  if(!files.length){statusEl.textContent="Choose File first for CGHS Card";return false;}
  for(const file of files){
    statusEl.textContent="Converting CGHS Card: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    if(pdf.numPages<2)throw new Error("CGHS PDF lo front/back 2 pages undali. Points deduct avvaledu.");
    // CGHS printable card PDF: page 1 = front, page 2 = back, each page is the full card.
    // Render high scale, full page (no crop) so text/QR/photo edges are never cut.
    const frontCard=cghsCard(await renderPage(pdf,1,10));
    const backCard=cghsCard(await renderPage(pdf,2,10));
    const W=1600,H=1010,gapSide=64;
    const merged=document.createElement("canvas");
    merged.width=W*2+gapSide;merged.height=H;
    const mx=merged.getContext("2d");mx.fillStyle="white";mx.fillRect(0,0,merged.width,H);
    mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality="high";
    mx.drawImage(frontCard,0,0);mx.drawImage(backCard,W+gapSide,0);
    const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
    const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    ax.drawImage(frontCard,cx,cy,cw,ch);
    ax.drawImage(backCard,cx+cw+gapA4,cy,cw,ch);
    ax.strokeStyle="#999";ax.lineWidth=2;
    ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
    const mergedBlob=await canvasJpegBlob(merged,0.98);
    const frontBlob=await canvasJpegBlob(frontCard,0.98);
    const backBlob=await canvasJpegBlob(backCard,0.98);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
    await chargeOne("CGHS"); // 1 point per PDF, after successful generation
    const base=baseName(file.name);
    await downloadBlob(mergedBlob,base+"_cghs_side_by_side.jpg");
    await downloadBlob(frontBlob,base+"_cghs_front.jpg");
    await downloadBlob(backBlob,base+"_cghs_back.jpg");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),base+"_cghs_A4.pdf");
    statusEl.textContent=file.name+": CGHS Card Side-by-Side/Front/Back/A4 Done!";
    if(pdf.destroy)await pdf.destroy();
    queues.CGHS=queues.CGHS.filter(x=>x!==file);renderLists();
  }
  return true;
}
function ehsCardPair(c){
  // EHS / Family Health Card PDF: front card top, back card below on A4.
  // Back is shorter than front in the source. Crop TIGHT to each card
  // border (no white padding outside the border), then enlarge the back
  // to fill the exact same output size as the front. Source is rendered
  // at scale 10 and detection runs on a downsampled copy, so enlarging
  // the back does not lose clarity.
  const w=c.width,h=c.height;
  const ds=Math.max(1,Math.ceil(Math.max(w,h)/2000));
  const dc=document.createElement("canvas");
  dc.width=Math.ceil(w/ds);dc.height=Math.ceil(h/ds);
  const dctx=dc.getContext("2d");dctx.fillStyle="white";dctx.fillRect(0,0,dc.width,dc.height);
  dctx.drawImage(c,0,0,dc.width,dc.height);
  const dw=dc.width,dh2=dc.height;
  const d=dctx.getImageData(0,0,dw,dh2).data,step=2;
  const rowHas=new Uint8Array(dh2);
  let minX=dw,maxX=-1;
  for(let y=0;y<dh2;y+=step){const row=y*dw*4;
    for(let x=0;x<dw;x+=step){const i=row+x*4;
      if(d[i]<245||d[i+1]<245||d[i+2]<245){rowHas[y]=1;if(x<minX)minX=x;if(x>maxX)maxX=x;}}}
  const runs=[];let s=-1;
  for(let y=0;y<dh2;y+=step){
    if(rowHas[y]&&s<0)s=y;
    if(!rowHas[y]&&s>=0){runs.push([s,y-step]);s=-1;}}
  if(s>=0)runs.push([s,dh2-1]);
  const cards=runs.filter(r=>r[1]-r[0]>dh2*0.05).slice(0,2);
  let fx1,fy1,fx2,fy2,bx1,by1,bx2,by2;
  if(cards.length===2&&maxX>minX){
    const pad=Math.max(2,Math.round(w*0.0005)); // tight: keep border, drop outside white
    fx1=bx1=Math.max(0,minX*ds-pad);fx2=bx2=Math.min(w,(maxX+step)*ds+pad);
    fy1=Math.max(0,cards[0][0]*ds-pad);fy2=Math.min(h,(cards[0][1]+step)*ds+pad);
    by1=Math.max(0,cards[1][0]*ds-pad);by2=Math.min(h,(cards[1][1]+step)*ds+pad);
  }else{ // fallback: fractions measured from the sample PDF
    fx1=bx1=w*0.3405;fx2=bx2=w*0.6613;
    fy1=h*0.0436;fy2=h*0.1813;by1=h*0.1860;by2=h*0.3112;
  }
  // Trim the thin white/grey frame outside the border at top and bottom
  // (0.6% each side, well inside the navy bars, so no letters are cut),
  // then enlarge both cards a little top-to-bottom (+6% height) as asked.
  const fTrim=(fy2-fy1)*0.006,bTrim=(by2-by1)*0.006;
  fy1+=fTrim;fy2-=fTrim;by1+=bTrim;by2-=bTrim;
  const frontSrc=cropCanvas(c,fx1,fy1,fx2,fy2);
  const backSrc=cropCanvas(c,bx1,by1,bx2,by2);
  const W=1600,H=Math.round(W*frontSrc.height/frontSrc.width*1.06);
  function sharpen(out){
    // mild unsharp mask so enlarged back text/QR stays crisp, no halos
    const octx=out.getContext("2d");
    const img=octx.getImageData(0,0,W,H),src=new Uint8ClampedArray(img.data),dst=img.data;
    const amt=0.22;
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
      const i=(y*W+x)*4;
      for(let ch=0;ch<3;ch++){
        const blur=(src[i-W*4+ch]+src[i+W*4+ch]+src[i-4+ch]+src[i+4+ch])/4;
        dst[i+ch]=src[i+ch]+(src[i+ch]-blur)*amt;
      }
    }
    octx.putImageData(img,0,0);
  }
  function squareCorners(out){
    // Rectangular output, no round edges: flood-fill the white/grey
    // corner areas outside the rounded card border from each corner and
    // repaint them with the same navy background colour sampled from
    // the card's own top/bottom bar, so corners become square navy
    // with no white spaces. Dilation also removes the light arc line.
    const octx=out.getContext("2d");
    const img=octx.getImageData(0,0,W,H),d=img.data;
    const px=(x,y)=>{const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2]];};
    const topCol=px(W>>1,Math.max(2,Math.round(H/50)));
    const botCol=px(W>>1,H-1-Math.max(2,Math.round(H/50)));
    const bx=Math.round(W*0.14),by=Math.round(H*0.16),R=18;
    const corners=[[0,0,topCol],[W-1,0,topCol],[0,H-1,botCol],[W-1,H-1,botCol]];
    for(const [sx,sy,col] of corners){
      const seen=new Set(),filled=[],stack=[[sx,sy]];
      while(stack.length){
        const [x,y]=stack.pop(),key=y*W+x;
        if(seen.has(key))continue;seen.add(key);
        if(Math.abs(x-sx)>bx||Math.abs(y-sy)>by)continue;
        const i=key*4;
        if(Math.min(d[i],d[i+1],d[i+2])<200)continue;
        filled.push([x,y]);
        if(x>0)stack.push([x-1,y]);if(x<W-1)stack.push([x+1,y]);
        if(y>0)stack.push([x,y-1]);if(y<H-1)stack.push([x,y+1]);
      }
      const paint=(x,y)=>{const i=(y*W+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];};
      for(const [x,y] of filled)paint(x,y);
      // BFS dilation through light pixels (depth R) to also repaint the
      // white rounded arc/border line inside the navy bar, stopping at
      // navy so letters/photo/QR are never touched.
      const seen2=new Set(filled.map(([x,y])=>y*W+x));
      let frontier=filled;
      for(let step=0;step<R&&frontier.length;step++){
        const next=[];
        for(const [x,y] of frontier){
          for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
            if(nx<0||ny<0||nx>=W||ny>=H)continue;
            if(Math.abs(nx-sx)>bx||Math.abs(ny-sy)>by)continue;
            const key=ny*W+nx;if(seen2.has(key))continue;seen2.add(key);
            const i=key*4;
            if(Math.min(d[i],d[i+1],d[i+2])>60){paint(nx,ny);next.push([nx,ny]);}
          }
        }
        frontier=next;
      }
    }
    octx.putImageData(img,0,0);
  }
  function place(src){
    const out=document.createElement("canvas");out.width=W;out.height=H;
    const octx=out.getContext("2d");octx.fillStyle="white";octx.fillRect(0,0,W,H);
    octx.imageSmoothingEnabled=true;octx.imageSmoothingQuality="high";
    octx.filter="contrast(1.02) saturate(1.02)";
    octx.drawImage(src,0,0,W,H);octx.filter="none"; // fill full size, no white padding
    squareCorners(out); // rectangular corners, navy-filled, no white spaces
    sharpen(out);
    return out;
  }
  return {frontCard:place(frontSrc),backCard:place(backSrc),W,H};
}
async function convertEhs(){
  const files=[...queues.EHS];
  if(!files.length){statusEl.textContent="Choose File first for EHS Card";return false;}
  for(const file of files){
    statusEl.textContent="Converting EHS Card: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    // render at higher scale than the shared cap for letter/QR clarity
    const page=await pdf.getPage(1),vp=page.getViewport({scale:10});
    const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
    const cctx=c.getContext("2d");cctx.fillStyle="white";cctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:cctx,viewport:vp}).promise;
    const {frontCard,backCard,W,H}=ehsCardPair(c);
    const gapSide=64;
    const merged=document.createElement("canvas");
    merged.width=W*2+gapSide;merged.height=H;
    const mx=merged.getContext("2d");mx.fillStyle="white";mx.fillRect(0,0,merged.width,H);
    mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality="high";
    mx.drawImage(frontCard,0,0);mx.drawImage(backCard,W+gapSide,0);
    const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
    const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    ax.drawImage(frontCard,cx,cy,cw,ch);
    ax.drawImage(backCard,cx+cw+gapA4,cy,cw,ch);
    ax.strokeStyle="#999";ax.lineWidth=2;
    ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
    const mergedBlob=await canvasJpegBlob(merged,0.98);
    const frontBlob=await canvasJpegBlob(frontCard,0.98);
    const backBlob=await canvasJpegBlob(backCard,0.98);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
    await chargeOne("EHS"); // 1 point per PDF, after successful generation
    const base=baseName(file.name);
    await downloadBlob(mergedBlob,base+"_ehs_side_by_side.jpg");
    await downloadBlob(frontBlob,base+"_ehs_front.jpg");
    await downloadBlob(backBlob,base+"_ehs_back.jpg");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),base+"_ehs_A4.pdf");
    statusEl.textContent=file.name+": EHS Card Side-by-Side/Front/Back/A4 Done!";
    if(pdf.destroy)await pdf.destroy();
    queues.EHS=queues.EHS.filter(x=>x!==file);renderLists();
  }
  return true;
}

function pmjayPlace(src,W,H){
  const out=document.createElement("canvas");out.width=W;out.height=H;
  const ctx=out.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,W,H);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.filter="brightness(1.01) contrast(1.04) saturate(1.05)";
  ctx.drawImage(src,0,0,W,H);ctx.filter="none";
  // mild unsharp mask: text/QR clarity, no halos, colours not washed
  const img=ctx.getImageData(0,0,W,H),d=img.data,copy=new Uint8ClampedArray(d),amt=0.25;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4;
    for(let k=0;k<3;k++){const blur=(copy[i-W*4+k]+copy[i+W*4+k]+copy[i-4+k]+copy[i+4+k])/4;
      d[i+k]=copy[i+k]+(copy[i+k]-blur)*amt;}}
  ctx.putImageData(img,0,0);return out;
}
function pmjayPairFromPage(c){
  // PM-JAY (Ayushman / Dr. NTR Vaidya Seva) sample PDF: 1 landscape page,
  // front card left, back card right, "Card Generated on" date above back.
  // Auto-detect the two card blocks (largest column runs, tallest row run
  // per side so the generated-date line is excluded), crop tight, align
  // both to the same size, back enlarged to fill. Fallback = fractions
  // measured from the sample PDF.
  const w=c.width,h=c.height;
  const ds=Math.max(1,Math.ceil(w/1600));
  const dc=document.createElement("canvas");
  dc.width=Math.ceil(w/ds);dc.height=Math.ceil(h/ds);
  const dctx=dc.getContext("2d");dctx.fillStyle="white";dctx.fillRect(0,0,dc.width,dc.height);
  dctx.drawImage(c,0,0,dc.width,dc.height);
  const dw=dc.width,dh=dc.height,d=dctx.getImageData(0,0,dw,dh).data;
  const mask=new Uint8Array(dw*dh);
  for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){const i=(y*dw+x)*4;
    const mn=Math.min(d[i],d[i+1],d[i+2]),mx=Math.max(d[i],d[i+1],d[i+2]);
    if(mn<242||mx-mn>20)mask[y*dw+x]=1;}
  function runsFrom(has,minLen,mergeGap){
    const runs=[];let s=-1;
    for(let i=0;i<has.length;i++){
      if(has[i]&&s<0)s=i;
      if(!has[i]&&s>=0){runs.push([s,i-1]);s=-1;}}
    if(s>=0)runs.push([s,has.length-1]);
    const merged=[];
    for(const r of runs){
      if(merged.length&&r[0]-merged[merged.length-1][1]<=mergeGap)merged[merged.length-1][1]=r[1];
      else merged.push([r[0],r[1]]);}
    return merged.filter(r=>r[1]-r[0]+1>=minLen);
  }
  const colCount=new Int32Array(dw);
  for(let y=0;y<dh;y++)for(let x=0;x<dw;x++)if(mask[y*dw+x])colCount[x]++;
  const colHas=Array.from(colCount,v=>v>dh*0.015?1:0);
  const colRuns=runsFrom(colHas,dw*0.15,dw*0.03).slice(0,2);
  let boxes=null;
  if(colRuns.length===2){
    boxes=[];
    for(const [x1,x2] of colRuns){
      const rowCount=new Int32Array(dh);
      for(let y=0;y<dh;y++)for(let x=x1;x<=x2;x++)if(mask[y*dw+x])rowCount[y]++;
      const rowHas=Array.from(rowCount,v=>v>(x2-x1)*0.008?1:0);
      const rowRuns=runsFrom(rowHas,dh*0.15,dh*0.04);
      if(!rowRuns.length){boxes=null;break;}
      rowRuns.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])); // tallest = card, excludes date line
      boxes.push([x1,rowRuns[0][0],x2,rowRuns[0][1]]);
    }
  }
  let fx1,fy1,fx2,fy2,bx1,by1,bx2,by2;
  const aspectOK=b=>{const a=(b[2]-b[0])/(b[3]-b[1]);return a>1.45&&a<2.45;};
  if(boxes&&aspectOK(boxes[0])&&aspectOK(boxes[1])){
    const pad=Math.max(2,Math.round(w*0.0008));
    fx1=Math.max(0,boxes[0][0]*ds-pad);fy1=Math.max(0,boxes[0][1]*ds-pad);
    fx2=Math.min(w,(boxes[0][2]+1)*ds+pad);fy2=Math.min(h,(boxes[0][3]+1)*ds+pad);
    bx1=Math.max(0,boxes[1][0]*ds-pad);by1=Math.max(0,boxes[1][1]*ds-pad);
    bx2=Math.min(w,(boxes[1][2]+1)*ds+pad);by2=Math.min(h,(boxes[1][3]+1)*ds+pad);
  }else{ // fallback: fractions measured from the sample PDF
    fx1=w*0.1225;fx2=w*0.4840;fy1=h*0.3140;fy2=h*0.8300;
    bx1=w*0.5370;bx2=w*0.8810;by1=h*0.3140;by2=h*0.8070;
  }
  // Trim thin white frame at top/bottom (0.5% each, inside colour bars,
  // no letters cut), then enlarge top-to-bottom to full PVC card ratio.
  const fTrim=(fy2-fy1)*0.005,bTrim=(by2-by1)*0.005;
  fy1+=fTrim;fy2-=fTrim;by1+=bTrim;by2-=bTrim;
  const frontSrc=cropCanvas(c,fx1,fy1,fx2,fy2);
  const backSrc=cropCanvas(c,bx1,by1,bx2,by2);
  const W=1600,H=1008; // PVC card ratio, top/bottom enlarged, both aligned
  return {frontCard:pmjayPlace(frontSrc,W,H),backCard:pmjayPlace(backSrc,W,H),W,H};
}
async function convertPmjay(){
  const files=[...queues.PMJAY];
  if(!files.length){statusEl.textContent="Choose File first for PM-JAY Card";return false;}
  for(const file of files){
    statusEl.textContent="Converting PM-JAY Card: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    let frontCard,backCard,W,H;
    if(pdf.numPages>=2){ // front page 1, back page 2 variant
      let frontSrc=trimWhite(await renderPage(pdf,1,10),0);
      let backSrc=trimWhite(await renderPage(pdf,2,10),0);
      frontSrc=cropCanvas(frontSrc,0,frontSrc.height*0.005,frontSrc.width,frontSrc.height*0.995);
      backSrc=cropCanvas(backSrc,0,backSrc.height*0.005,backSrc.width,backSrc.height*0.995);
      W=1600;H=1008; // PVC card ratio, top/bottom enlarged, both aligned
      frontCard=pmjayPlace(frontSrc,W,H);backCard=pmjayPlace(backSrc,W,H);
    }else{ // sample layout: front left, back right on one landscape page
      const page=await pdf.getPage(1),vp=page.getViewport({scale:8});
      const c=document.createElement("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
      const cctx=c.getContext("2d");cctx.fillStyle="white";cctx.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:cctx,viewport:vp}).promise;
      ({frontCard,backCard,W,H}=pmjayPairFromPage(c));
    }
    const gapSide=64;
    const merged=document.createElement("canvas");
    merged.width=W*2+gapSide;merged.height=H;
    const mx=merged.getContext("2d");mx.fillStyle="white";mx.fillRect(0,0,merged.width,H);
    mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality="high";
    mx.drawImage(frontCard,0,0);mx.drawImage(backCard,W+gapSide,0);
    const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
    const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    ax.drawImage(frontCard,cx,cy,cw,ch);
    ax.drawImage(backCard,cx+cw+gapA4,cy,cw,ch);
    ax.strokeStyle="#999";ax.lineWidth=2;
    ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
    const mergedBlob=await canvasJpegBlob(merged,0.98);
    const frontBlob=await canvasJpegBlob(frontCard,0.98);
    const backBlob=await canvasJpegBlob(backCard,0.98);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
    await chargeOne("PMJAY"); // 1 point per PDF, after successful generation
    const base=baseName(file.name);
    await downloadBlob(mergedBlob,base+"_pmjay_side_by_side.jpg");
    await downloadBlob(frontBlob,base+"_pmjay_front.jpg");
    await downloadBlob(backBlob,base+"_pmjay_back.jpg");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),base+"_pmjay_A4.pdf");
    statusEl.textContent=file.name+": PM-JAY Card Side-by-Side/Front/Back/A4 Done!";
    if(pdf.destroy)await pdf.destroy();
    queues.PMJAY=queues.PMJAY.filter(x=>x!==file);renderLists();
  }
  return true;
}
// ---- Image to Print (28 Dec 2026): customer WhatsApp card photos ----
// Any card type: upload front photo + back photo separately, card corners
// auto-detected (tilted / hand / background ok), perspective aligned to
// card size, print-enhanced. Corners can be dragged in the preview if the
// auto crop is off. Output A4 PDF matrame (print cards).
const cardPhoto={};
for(const m in CP_CARDS)for(const [slot] of CP_CARDS[m].slots)cardPhoto[slot]=null;
// Built-in Offline AI detection/enhance (28 Dec 2026): NO CDN, NO internet.
// Detection = smart card detector + edge-contour second opinion when the
// main detector falls back to a full-frame quad. Enhance = pure-JS CLAHE
// local contrast. Everything below is embedded in this file, so the
// offline HTML works fully without internet.
function cpAiEnhanceOffline(canvas){
  // CLAHE (contrast-limited adaptive histogram equalisation) on luminance,
  // 8x6 tiles, bilinear-blended LUTs, applied as a ratio to RGB so colours
  // stay natural. Pure JS CLAHE, embedded offline.
  try{
    const W=canvas.width,H=canvas.height,N=W*H;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    const img=ctx.getImageData(0,0,W,H),od=img.data;
    const lum=new Float32Array(N);
    for(let i=0,p=0;i<N;i++,p+=4)lum[i]=0.299*od[p]+0.587*od[p+1]+0.114*od[p+2];
    const TX=8,TY=6,tw=W/TX,th=H/TY,luts=[];
    for(let ty=0;ty<TY;ty++){luts.push([]);
      for(let tx=0;tx<TX;tx++){
        const hist=new Float64Array(256);let cnt=0;
        const y1=Math.min(H,Math.round((ty+1)*th)),x1=Math.min(W,Math.round((tx+1)*tw));
        for(let y=Math.round(ty*th);y<y1;y++)for(let x=Math.round(tx*tw);x<x1;x++){
          hist[Math.max(0,Math.min(255,Math.round(lum[y*W+x])))]++;cnt++;
        }
        const clip=Math.max(1,cnt*2.5/256);let excess=0;
        for(let v=0;v<256;v++)if(hist[v]>clip){excess+=hist[v]-clip;hist[v]=clip;}
        const add=excess/256,lut=new Float32Array(256);let acc=0;
        for(let v=0;v<256;v++){acc+=hist[v]+add;lut[v]=255*acc/Math.max(cnt,1);}
        luts[ty].push(lut);
      }}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x,p=i*4,v=Math.max(0,Math.min(255,Math.round(lum[i])));
      const fx=Math.min(TX-1,Math.max(0,x/tw-0.5)),fy=Math.min(TY-1,Math.max(0,y/th-0.5));
      const x0=Math.floor(fx),y0=Math.floor(fy);
      const x1=Math.min(TX-1,x0+1),y1=Math.min(TY-1,y0+1),txr=fx-x0,tyr=fy-y0;
      const eq=(luts[y0][x0][v]*(1-txr)+luts[y0][x1][v]*txr)*(1-tyr)+
               (luts[y1][x0][v]*(1-txr)+luts[y1][x1][v]*txr)*tyr;
      const target=lum[i]+(eq-lum[i])*0.62;      // blend, protect photo/QR
      const ratio=Math.min(1.45,Math.max(0.68,target/Math.max(lum[i],8)));
      od[p]*=ratio;od[p+1]*=ratio;od[p+2]*=ratio;
    }
    const out=document.createElement("canvas");out.width=W;out.height=H;
    out.getContext("2d").putImageData(img,0,0);
    return out;
  }catch(e){return canvas;}
}
function cpEdgeQuadOffline(canvas){
  // Edge-contour quad: strong-gradient pixels -> dilate -> components ->
  // convex hull extremes. Second opinion for photos where mask detection
  // cannot separate card from background. Pure JS, offline.
  try{
    const w=canvas.width,h=canvas.height;
    const d=canvas.getContext("2d",{willReadFrequently:true}).getImageData(0,0,w,h).data;
    const lum=new Float32Array(w*h),grad=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)lum[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;
    const hist=new Float64Array(256);
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      const i=y*w+x;
      grad[i]=Math.abs(lum[i+2]-lum[i-2])+Math.abs(lum[i+2*w]-lum[i-2*w]);
      hist[Math.min(255,Math.round(grad[i]))]++;
    }
    let acc=0,thr=42;const total=(w-4)*(h-4);
    for(let v=0;v<256;v++){acc+=hist[v];if(acc>=total*0.92){thr=Math.max(26,v);break;}}
    const maskF=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)maskF[i]=grad[i]>=thr?1:0;
    const dil=cpBoxBlur(maskF,w,h,3),mask=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++)mask[i]=dil[i]>0.06?1:0;
    const comps=cpComponents(mask,w,h,Math.max(60,w*h*0.002));
    for(const comp of comps.slice(0,6)){
      const pts=[];
      const step=Math.max(1,Math.floor(comp.length/900));
      for(let k=0;k<comp.length;k+=step)pts.push({x:comp[k]%w,y:(comp[k]/w)|0});
      const hull=cpHull(pts);
      if(hull.length<4)continue;
      const q=cpOrderQuad(hull);
      let a2=0;for(let i2=0;i2<4;i2++){const a=q[i2],b=q[(i2+1)%4];a2+=a.x*b.y-b.x*a.y;}
      const area=Math.abs(a2)/2;
      const qw=(Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)+Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y))/2;
      const qh=(Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y)+Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y))/2;
      const asp=qh>0?qw/qh:0;
      if(area>w*h*0.05&&area<w*h*0.97&&asp>=1.15&&asp<=2.6)
        return q.map(p=>({x:p.x/w,y:p.y/h}));
    }
    return null;
  }catch(e){return null;}
}
function cpAiDetectOffline(canvas,opts){
  const quad=detectCardQuad(canvas,opts);
  const fallback=quad&&quad.every(p=>
    (Math.abs(p.x-0.04)<0.011||Math.abs(p.x-0.96)<0.011)&&
    (Math.abs(p.y-0.04)<0.011||Math.abs(p.y-0.96)<0.011));
  if(!fallback)return quad;
  return (opts&&opts.doc)?quad:(cpEdgeQuadOffline(canvas)||quad);
}
function cpDetectOrientation(canvas){
  // Auto orientation for Single Image documents (passbook / A4 page photo
  // sideways or upside down). Scores all 4 rotations offline: letter-like
  // components + text lines (sideways text has almost none), left-margin
  // alignment (line starts align, line ends are ragged), baseline
  // alignment, and header colour/ink at the top. Returns the clockwise
  // correction in degrees (0/90/180/270) to make the document upright.
  try{
    const w=canvas.width,h=canvas.height;
    const d=canvas.getContext("2d",{willReadFrequently:true}).getImageData(0,0,w,h).data;
    const lum=new Float32Array(w*h),sat=new Float32Array(w*h);
    for(let i=0;i<w*h;i++){
      const r=d[i*4],g=d[i*4+1],b=d[i*4+2];
      lum[i]=(r+g+b)/3;sat[i]=Math.max(r,g,b)-Math.min(r,g,b);
    }
    const bg=cpBoxBlur(cpBoxBlur(lum,w,h,9),w,h,9);
    const ink=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++)ink[i]=(bg[i]-lum[i]>26&&lum[i]<215)?1:0;
    const rotateArr=(arr,k)=>{
      if(!k)return{arr,W:w,H:h};
      const W=k%2?h:w,H=k%2?w:h,out=new arr.constructor(W*H);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let nx,ny;
        if(k===1){nx=h-1-y;ny=x;}          // 90 clockwise
        else if(k===2){nx=w-1-x;ny=h-1-y;} // 180
        else{nx=y;ny=w-1-x;}               // 270 clockwise
        out[ny*W+nx]=arr[y*w+x];
      }
      return{arr:out,W,H};
    };
    const median=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[s.length>>1]:0;};
    const std=a=>{if(a.length<2)return 0;const m=a.reduce((s,v)=>s+v,0)/a.length;
      return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length);};
    const pct=(a,q)=>{const s=a.slice().sort((x,y)=>x-y);
      return s.length?s[Math.min(s.length-1,Math.floor(q*s.length))]:0;};
    function score(k){
      const m=rotateArr(ink,k),W=m.W,H=m.H,mask=m.arr;
      const satR=rotateArr(sat,k).arr;
      const boxes=[];
      for(const comp of cpComponents(mask,W,H,8)){
        let x0=1e9,y0=1e9,x1=-1,y1=-1;
        for(const p of comp){const x=p%W,y=(p/W)|0;
          if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
        const bw=x1-x0+1,bh=y1-y0+1;
        if(bw>=2&&bw<=W*0.09&&bh>=4&&bh<=H*0.09&&bh>=bw*0.65)
          boxes.push({x0,y0,x1,y1,cy:(y0+y1)/2});
      }
      boxes.sort((a,b)=>a.cy-b.cy);
      const lines=[],tol=Math.max(8,H*0.018);
      for(const b of boxes){
        let placed=false;
        for(const L of lines){
          if(Math.abs(L.cy-b.cy)<tol){
            L.items.push(b);
            L.cy=L.items.reduce((s,x)=>s+x.cy,0)/L.items.length;
            placed=true;break;
          }
        }
        if(!placed)lines.push({cy:b.cy,items:[b]});
      }
      const starts=[],ends=[],baseIqr=[],topIqr=[];
      for(const L of lines){
        if(L.items.length<5)continue;
        starts.push(Math.min(...L.items.map(b=>b.x0))/W);
        ends.push(Math.max(...L.items.map(b=>b.x1))/W);
        const bots=L.items.map(b=>b.y1),tops=L.items.map(b=>b.y0);
        baseIqr.push((pct(bots,0.75)-pct(bots,0.25))/H);
        topIqr.push((pct(tops,0.75)-pct(tops,0.25))/H);
      }
      const band=Math.max(1,Math.floor(H/8));
      let satTop=0,satBot=0,satTL=0,satBR=0,inkTop=0,inkBot=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const i=y*W+x,s=satR[i]>55?1:0;
        if(y<band){satTop+=s;inkTop+=mask[i];}
        if(y>=H-band){satBot+=s;inkBot+=mask[i];}
        if(y<H/4&&x<W/2)satTL+=s;
        if(y>=3*H/4&&x>=W/2)satBR+=s;
      }
      satTop/=band*W;satBot/=band*W;inkTop/=band*W;inkBot/=band*W;
      satTL/=(H/4)*(W/2);satBR/=(H/4)*(W/2);
      const margin=starts.length>2?std(ends)-std(starts):0;
      const base=baseIqr.length?median(topIqr)-median(baseIqr):0;
      return Math.log1p(boxes.length)*1.6+margin*6+base*8+
        (satTop-satBot)*1.2+(satTL-satBR)*0.9+(inkTop-inkBot)*0.8+
        Math.min(starts.length,25)*0.05;
    }
    const scores=[0,1,2,3].map(score);
    let best=0;
    for(let k=1;k<4;k++)if(scores[k]>scores[best])best=k;
    // Keep 0 when the evidence is weak, so an upright photo never flips.
    if(best!==0&&scores[best]-scores[0]<0.12)return 0;
    return best*90;
  }catch(e){return 0;}
}
// ---- Image rotation (front / back / single) ----
function cpRotatedDims(w,h,deg){
  const r=deg*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
  return{w:Math.max(1,Math.round(w*c+h*s)),h:Math.max(1,Math.round(w*s+h*c))};
}
function cpRotateCanvas(src,deg){
  deg=((deg%360)+360)%360;
  if(!deg)return src;
  const dims=cpRotatedDims(src.width,src.height,deg);
  const c=document.createElement("canvas");c.width=dims.w;c.height=dims.h;
  const ctx=c.getContext("2d");
  ctx.fillStyle="white";ctx.fillRect(0,0,c.width,c.height);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.translate(dims.w/2,dims.h/2);ctx.rotate(deg*Math.PI/180);
  ctx.drawImage(src,-src.width/2,-src.height/2);
  return c;
}
function cpMapQuadRotation(quad,w,h,fromDeg,toDeg){
  // Corners stay glued to the same card points when the image rotates.
  const fd=cpRotatedDims(w,h,fromDeg),td=cpRotatedDims(w,h,toDeg);
  const fr=fromDeg*Math.PI/180,tr=toDeg*Math.PI/180;
  const cf=Math.cos(fr),sf=Math.sin(fr),ct=Math.cos(tr),st=Math.sin(tr);
  return quad.map(p=>{
    const x=p.x*fd.w-fd.w/2,y=p.y*fd.h-fd.h/2;
    const ox=x*cf+y*sf,oy=-x*sf+y*cf;              // back to original frame
    const nx=ox*ct-oy*st,ny=ox*st+oy*ct;           // into new rotated frame
    return{x:Math.min(1,Math.max(0,(nx+td.w/2)/td.w)),
           y:Math.min(1,Math.max(0,(ny+td.h/2)/td.h))};
  });
}
function cpRefreshPreviewUrl(side){
  const st=cardPhoto[side];if(!st||!st.loaded)return;
  const base=imageToCanvas(st.loaded,1400);
  const rot=cpRotateCanvas(base,(st.rot||0)+(st.fine||0));
  try{st.previewUrl=rot.toDataURL("image/jpeg",0.92);}catch(e){st.previewUrl=st.url;}
}
function cpSetRotation(side,rot,fine){
  const st=cardPhoto[side];if(!st)return;
  const from=(st.rot||0)+(st.fine||0),to=rot+fine;
  if(from!==to&&st.loaded){
    st.quad=cpMapQuadRotation(st.quad,st.loaded.width,st.loaded.height,from,to);
    // Rotate tarvata corner order malli TL,TR,BR,BL cheyyi. Lekapothe
    // warp old TL ni output TL ga teesukuni card malli sideways vastundi
    // (Front+Back rotation bug). Preview numbers kuda correct ga untayi.
    const td=cpRotatedDims(st.loaded.width,st.loaded.height,to);
    const ord=cpOrderQuad(st.quad.map(p=>({x:p.x*td.w,y:p.y*td.h})));
    if(new Set(ord).size===4)
      st.quad=ord.map(p=>({x:p.x/td.w,y:p.y/td.h}));
  }
  st.rot=rot;st.fine=fine;st.docUrl=null;
  cpRefreshPreviewUrl(side);
  renderCardPhotoPreview(side);
}
function cpRotate90(side,delta){
  const st=cardPhoto[side];if(!st)return;
  cpSetRotation(side,(((st.rot||0)+delta)%360+360)%360,st.fine||0);
}
let cpFineRaf=0;
function cpFineRotate(side,val){
  const st=cardPhoto[side];if(!st)return;
  const fine=Math.max(-15,Math.min(15,parseFloat(val)||0));
  const label=$("cp-fine-label-"+side);
  if(label)label.textContent=fine.toFixed(1)+"°";
  if(cpFineRaf)cancelAnimationFrame(cpFineRaf);
  cpFineRaf=requestAnimationFrame(()=>cpSetRotation(side,st.rot||0,fine));
}
function cpResetRotation(side){cpSetRotation(side,0,0);}
function pickCardPhoto(side){
  const inp=document.createElement("input");
  inp.type="file";inp.accept="image/*";
  inp.onchange=async()=>{
    const file=inp.files&&inp.files[0];if(!file)return;
    statusEl.textContent="Card detect chestunnanu: "+file.name+" ...";
    try{
      const loaded=await loadImageFile(file);
      const detCanvas=imageToCanvas(loaded,512);
      const aiSel=$("opt-cardphoto-ai-"+cpModeForSlot(side));
      const aiOn=!aiSel||aiSel.value!=="off";   // built-in offline AI, no internet
      const isDoc=cpIsDocSide(side);
      const quad=aiOn?cpAiDetectOffline(detCanvas,isDoc?{doc:true}:null)
                     :detectCardQuad(detCanvas,isDoc?{doc:true}:null);
      // Document page sideways/upside-down unte auto upright rotate
      const autoRot=isDoc?cpDetectOrientation(detCanvas):0;
      if(cardPhoto[side]&&cardPhoto[side].url)URL.revokeObjectURL(cardPhoto[side].url);
      cardPhoto[side]={file,url:loaded.url,loaded,quad,rot:0,fine:0,previewUrl:null,doc:isDoc,view:side==="single"?"a4":null,layout:null,docUrl:null,docAspect:null};
      cpRefreshPreviewUrl(side);
      if(autoRot){
        const st0=cardPhoto[side];
        st0.quad=cpMapQuadRotation(st0.quad,loaded.width,loaded.height,0,autoRot);
        st0.rot=autoRot;
        // Corner order malli TL,TR,BR,BL cheyyi, lekapothe warp output
        // malli sideways vastundi.
        const dims=cpRotatedDims(loaded.width,loaded.height,autoRot);
        st0.quad=cpOrderQuad(st0.quad.map(
          p=>({x:p.x*dims.w,y:p.y*dims.h}))).map(p=>({x:p.x/dims.w,y:p.y/dims.h}));
        cpRefreshPreviewUrl(side);
      }
      if(side==="single"){cpGenerateDocPreview(side);cpLayoutInit(side);}
      renderCardPhotoPreview(side);
      statusEl.textContent=cpSlotLabel(side)+
        " photo ready."+(autoRot?" Auto rotate chesi upright chesanu.":"")+
        (side==="ocr"?" Convert Image to Text (OCR) click cheyyi, text vastundi.":side==="single"?" A4 paper preview lo image drag / corners-sides drag chesi size set cheyyi.":side.startsWith("full-")?" Direct full image preview lo corners / edges drag chesi crop cheyyi.":" Full image lo corners drag chesi adjust cheyyi, rotate kuda cheyachu.");
    }catch(e){statusEl.textContent=friendlyError(e);}
  };
  inp.click();
}

// ---- A4 layout editor (Single matrame; Full Page direct full-image crop) ----
// After selecting a file the image is shown on an A4 paper preview.
// Retailer drags the image to move it and drags corners/sides to set
// exactly how much of the paper it should occupy. Output renders the
// same layout fractions on a real A4 canvas, so print = preview.
function cpIsDocSide(side){
  // Document detection / enhance kosam Single + Full Page rendu doc sides.
  return side==="single"||side.startsWith("full-");
}
function cpUsesA4Editor(side){
  // A4 layout editor Single ki matrame. Full Page Front+Back ki direct
  // full image preview lone crop (Crop Corners step / button ledu).
  return side==="single";
}
function cpEnsureMode(side){
  const st=cardPhoto[side];if(!st||!st.loaded)return;
  const docNeeded=cpIsDocSide(side);
  if(docNeeded===!!st.doc)return;
  const det=imageToCanvas(st.loaded,512);
  const aiSel=$("opt-cardphoto-ai-"+cpModeForSlot(side));
  const aiOn=!aiSel||aiSel.value!=="off";
  const quad=aiOn?cpAiDetectOffline(det,docNeeded?{doc:true}:null)
                 :detectCardQuad(det,docNeeded?{doc:true}:null);
  const autoRot=docNeeded?cpDetectOrientation(det):0;
  const total=(autoRot||st.rot||0)+(st.fine||0);
  st.quad=cpMapQuadRotation(quad,st.loaded.width,st.loaded.height,0,total);
  if(autoRot)st.rot=autoRot;
  if(docNeeded){
    const dims=cpRotatedDims(st.loaded.width,st.loaded.height,total);
    st.quad=cpOrderQuad(st.quad.map(p=>({x:p.x*dims.w,y:p.y*dims.h})))
      .map(p=>({x:p.x/dims.w,y:p.y/dims.h}));
  }
  st.doc=docNeeded;st.docUrl=null;st.layout=null;
  st.view=cpUsesA4Editor(side)?"a4":null;
  cpRefreshPreviewUrl(side);
}
function cpGenerateDocPreview(side){
  const st=cardPhoto[side];if(!st||st.docUrl)return;
  const base=imageToCanvas(st.loaded,1600);
  const src=cpRotateCanvas(base,(st.rot||0)+(st.fine||0));
  const card=cpWarpDoc(src,st,1100);
  st.docAspect=card.width/card.height;
  if(st.layout){ // user set chesina quad alage, aspect matrame update
    st.layout.aspect=st.docAspect;
    cpLayoutClamp(st);
  }
  try{st.docUrl=card.toDataURL("image/jpeg",0.92);}catch(e){st.docUrl=st.previewUrl||st.url;}
}
function cpPageMM(orient){return orient==="landscape"?{w:297,h:210}:{w:210,h:297};}
// Layout quad = 4 corners (TL,TR,BR,BL) as fractions of the A4 page.
// Prathi corner / side individual ga any direction drag cheyachu;
// preview lo kanipinchina quad eh output A4 lo exact ga render avuthundi.
function cpLayoutQuadFromRect(L){
  const pg=cpPageMM(L.orient);
  const cx=(L.x+L.w/2)*pg.w,cy=(L.y+L.h/2)*pg.h;
  const hw=L.w*pg.w/2,hh=L.h*pg.h/2;
  const r=(L.angle||0)*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r);
  return [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([dx,dy])=>({
    x:(cx+dx*cos-dy*sin)/pg.w,y:(cy+dx*sin+dy*cos)/pg.h}));
}
function cpLayoutSyncRect(st){
  const L=st.layout;if(!L||!L.quad)return;
  const xs=L.quad.map(p=>p.x),ys=L.quad.map(p=>p.y);
  L.x=Math.min(...xs);L.y=Math.min(...ys);
  L.w=Math.max(...xs)-L.x;L.h=Math.max(...ys)-L.y;
}
function cpLayoutInit(side,aspectOverride){
  const st=cardPhoto[side];if(!st)return null;
  if(st.layout)return st.layout;
  let aspect=aspectOverride||st.docAspect;
  if(!aspect){
    const dims=cpRotatedDims(st.loaded.width,st.loaded.height,(st.rot||0)+(st.fine||0));
    const q=st.quad.map(p=>({x:p.x*dims.w,y:p.y*dims.h}));
    const qw=(Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)+Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y))/2;
    const qh=(Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y)+Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y))/2;
    aspect=Math.min(2.2,Math.max(0.45,qw/Math.max(qh,1)));
  }
  // Single page preview eppudu Portrait A4 lone start avuthundi.
  st.layout={orient:"portrait",x:0.03,y:0.03,w:0.94,h:0.94,
             angle:0,fineVal:0,keepAspect:false,aspect,quad:null};
  cpLayoutFitBox(st);
  return st.layout;
}
function cpLayoutFitBox(st){
  const L=st.layout,pg=cpPageMM(L.orient),asp=L.aspect||1;
  const Wmm=Math.min(0.94*pg.w,0.94*pg.h*asp);
  const Hmm=Wmm/asp;
  L.w=Wmm/pg.w;L.h=Hmm/pg.h;L.x=(1-L.w)/2;L.y=(1-L.h)/2;L.angle=0;L.fineVal=0;
  L.quad=cpLayoutQuadFromRect(L);
  cpLayoutSyncRect(st);
}
function cpLayoutClamp(st){
  const L=st.layout;if(!L)return;
  if(!L.quad)L.quad=cpLayoutQuadFromRect(L);
  L.quad=L.quad.map(p=>({x:Math.min(1,Math.max(0,p.x)),
                         y:Math.min(1,Math.max(0,p.y))}));
  cpLayoutSyncRect(st);
}
function cpLayoutSizeText(st){
  const L=st.layout,pg=cpPageMM(L.orient);
  return "Size: "+(L.w*pg.w/10).toFixed(1)+" x "+(L.h*pg.h/10).toFixed(1)+
    " cm ("+Math.round(L.w*100)+"% x "+Math.round(L.h*100)+"% of A4) • "+
    (L.orient==="landscape"?"Landscape":"Portrait")+" A4";
}
function cpDrawTri(ctx,img,s0,s1,s2,d0,d1,d2){
  // Affine source->dest: dest.x=a*x+c*y+e, dest.y=b*x+d*y+f.
  // (Old coefficients mixed dest.x/dest.y -> triangular strips when
  // image aspect != quad aspect or quad rotated.)
  const denom=(s1.y-s2.y)*(s0.x-s2.x)+(s2.x-s1.x)*(s0.y-s2.y);
  if(!denom)return;
  const a=((s1.y-s2.y)*(d0.x-d2.x)+(s2.y-s0.y)*(d1.x-d2.x))/denom;
  const c=((s2.x-s1.x)*(d0.x-d2.x)+(s0.x-s2.x)*(d1.x-d2.x))/denom;
  const b=((s1.y-s2.y)*(d0.y-d2.y)+(s2.y-s0.y)*(d1.y-d2.y))/denom;
  const d=((s2.x-s1.x)*(d0.y-d2.y)+(s0.x-s2.x)*(d1.y-d2.y))/denom;
  const e=d2.x-a*s2.x-c*s2.y,f=d2.y-b*s2.x-d*s2.y;
  // Clip triangle expanded 0.7px from centroid: mesh seams ravu.
  const cx=(d0.x+d1.x+d2.x)/3,cy=(d0.y+d1.y+d2.y)/3;
  const ex=p=>{const dx=p.x-cx,dy=p.y-cy,l=Math.hypot(dx,dy)||1;
    return{x:p.x+dx/l*0.7,y:p.y+dy/l*0.7};};
  const c0=ex(d0),c1=ex(d1),c2=ex(d2);
  ctx.save();
  ctx.beginPath();ctx.moveTo(c0.x,c0.y);ctx.lineTo(c1.x,c1.y);
  ctx.lineTo(c2.x,c2.y);ctx.closePath();ctx.clip();
  ctx.transform(a,b,c,d,e,f);
  ctx.drawImage(img,0,0);
  ctx.restore();
}
function cpDrawWarpedQuad(ctx,img,quad,grid){
  // Bilinear mesh warp: free-drag chesina quad shape ki image exact ga
  // stretch avuthundi, preview = output.
  const iw=img.width||img.naturalWidth,ih=img.height||img.naturalHeight;
  if(!iw||!ih)return;
  const g=grid||14;
  const dst=(u,v)=>{
    const top={x:quad[0].x+(quad[1].x-quad[0].x)*u,
               y:quad[0].y+(quad[1].y-quad[0].y)*u};
    const bot={x:quad[3].x+(quad[2].x-quad[3].x)*u,
               y:quad[3].y+(quad[2].y-quad[3].y)*u};
    return{x:top.x+(bot.x-top.x)*v,y:top.y+(bot.y-top.y)*v};
  };
  for(let j=0;j<g;j++)for(let i=0;i<g;i++){
    const u0=i/g,u1=(i+1)/g,v0=j/g,v1=(j+1)/g;
    const s00={x:u0*iw,y:v0*ih},s10={x:u1*iw,y:v0*ih};
    const s11={x:u1*iw,y:v1*ih},s01={x:u0*iw,y:v1*ih};
    const d00=dst(u0,v0),d10=dst(u1,v0),d11=dst(u1,v1),d01=dst(u0,v1);
    cpDrawTri(ctx,img,s00,s10,s11,d00,d10,d11);
    cpDrawTri(ctx,img,s00,s11,s01,d00,d11,d01);
  }
}
function cpDrawA4Preview(side){
  const st=cardPhoto[side];if(!st||!st.layout||!st._a4canvas)return;
  const cv=st._a4canvas,ctx=cv.getContext("2d"),L=st.layout;
  ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);
  const quadPx=L.quad.map(p=>({x:p.x*cv.width,y:p.y*cv.height}));
  if(st._a4img&&st._a4img.complete&&st._a4img.naturalWidth){
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    cpDrawWarpedQuad(ctx,st._a4img,quadPx,12);
  }
  ctx.strokeStyle="#ffc107";ctx.lineWidth=3;ctx.setLineDash([10,7]);
  ctx.beginPath();
  quadPx.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.closePath();ctx.stroke();ctx.setLineDash([]);
}
function cpUpdateLayoutDom(side){
  const st=cardPhoto[side];if(!st||!st.layout)return;
  const L=st.layout,sheet=$("cp-a4-sheet-"+side);
  if(sheet){
    sheet.querySelectorAll("[data-a4corner]").forEach((el,i)=>{
      el.style.left="calc("+(L.quad[i].x*100)+"% - 15px)";
      el.style.top="calc("+(L.quad[i].y*100)+"% - 15px)";
    });
    sheet.querySelectorAll("[data-a4side]").forEach((el,i)=>{
      const a=L.quad[i],b=L.quad[(i+1)%4];
      el.style.left="calc("+((a.x+b.x)/2*100)+"% - 12px)";
      el.style.top="calc("+((a.y+b.y)/2*100)+"% - 12px)";
    });
  }
  cpDrawA4Preview(side);
  const lab=$("cp-a4-size-"+side);if(lab)lab.textContent=cpLayoutSizeText(st);
  const fl=$("cp-a4-fine-label-"+side);
  if(fl)fl.textContent=(L.fineVal||0).toFixed(1)+"°";
}
function cpSetView(side,view){
  const st=cardPhoto[side];if(!st)return;
  st.view=view;renderCardPhotoPreview(side);
}
function cpLayoutOrient(side,orient){
  const st=cardPhoto[side];if(!st)return;cpLayoutInit(side);
  const L=st.layout;if(L.orient===orient)return;
  const old=cpPageMM(L.orient),nw=cpPageMM(orient);
  L.quad=L.quad.map(p=>({
    x:0.5+((p.x-0.5)*old.w)/nw.w,
    y:0.5+((p.y-0.5)*old.h)/nw.h}));
  L.orient=orient;
  cpLayoutClamp(st);renderCardPhotoPreview(side);
}
function cpLayoutFit(side){
  const st=cardPhoto[side];if(!st)return;cpLayoutInit(side);
  cpLayoutFitBox(st);cpUpdateLayoutDom(side);
}
function cpLayoutCenter(side){
  const st=cardPhoto[side];if(!st)return;cpLayoutInit(side);
  const L=st.layout;
  const cx=L.quad.reduce((a,p)=>a+p.x,0)/4,cy=L.quad.reduce((a,p)=>a+p.y,0)/4;
  L.quad=L.quad.map(p=>({x:p.x+0.5-cx,y:p.y+0.5-cy}));
  cpLayoutClamp(st);cpUpdateLayoutDom(side);
}
function cpLayoutRotateQuad(st,deltaDeg){
  const L=st.layout,pg=cpPageMM(L.orient);
  const cx=L.quad.reduce((a,p)=>a+p.x,0)/4*pg.w;
  const cy=L.quad.reduce((a,p)=>a+p.y,0)/4*pg.h;
  const r=deltaDeg*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r);
  L.quad=L.quad.map(p=>{
    const dx=p.x*pg.w-cx,dy=p.y*pg.h-cy;
    return{x:(cx+dx*cos-dy*sin)/pg.w,y:(cy+dx*sin+dy*cos)/pg.h};
  });
  L.angle=((L.angle||0)+deltaDeg)%360;
  cpLayoutClamp(st);
}
function cpLayoutRotate(side,delta){
  const st=cardPhoto[side];if(!st)return;cpLayoutInit(side);
  cpLayoutRotateQuad(st,delta);cpUpdateLayoutDom(side);
}
function cpLayoutFine(side,val){
  const st=cardPhoto[side];if(!st||!st.layout)return;
  const L=st.layout,newFine=parseFloat(val)||0;
  cpLayoutRotateQuad(st,newFine-(L.fineVal||0));
  L.fineVal=newFine;
  cpUpdateLayoutDom(side);
}
function cpRenderA4Editor(side,box,st){
  cpEnsureMode(side);
  cpGenerateDocPreview(side);
  const L=cpLayoutInit(side);
  cpLayoutClamp(st);
  const btn=(label,fn,active)=>`<button type="button" class="${active?"choose":"add"}" onclick="${fn}">${label}</button>`;
  const portrait=L.orient!=="landscape";
  box.innerHTML=
    `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0">`+
    btn("Portrait A4",`cpLayoutOrient('${side}','portrait')`,portrait)+
    btn("Landscape A4",`cpLayoutOrient('${side}','landscape')`,!portrait)+
    btn("Fit Full Page",`cpLayoutFit('${side}')`)+
    btn("Center",`cpLayoutCenter('${side}')`)+
    btn("⟲ Rotate Left",`cpLayoutRotate('${side}',-90)`)+
    btn("⟳ Rotate Right",`cpLayoutRotate('${side}',90)`)+
    btn("✂ Crop Corners",`cpSetView('${side}','crop')`)+`</div>`+
    `<div style="padding:14px;background:#444;border-radius:10px">`+
    `<div id="cp-a4-sheet-${side}" style="position:relative;width:100%;max-width:${portrait?"560px":"100%"};margin:0 auto;aspect-ratio:${portrait?"210/297":"297/210"};background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.5);touch-action:none;cursor:move;user-select:none;-webkit-user-select:none">`+
    `<canvas id="cp-a4-canvas-${side}" width="${portrait?700:990}" height="${portrait?990:700}" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>`+
    L.quad.map((p,i)=>`<div data-a4corner="${i}" title="Corner individual ga any direction drag cheyyi" style="position:absolute;left:calc(${p.x*100}% - 15px);top:calc(${p.y*100}% - 15px);width:30px;height:30px;border-radius:50%;background:#ffc107;border:3px solid #000;box-sizing:border-box;cursor:pointer;touch-action:none;z-index:6;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;color:#000">${i+1}</div>`).join("")+
    L.quad.map((p,i)=>{const q=L.quad[(i+1)%4];return `<div data-a4side="${i}" title="Side individual ga any direction drag cheyyi" style="position:absolute;left:calc(${(p.x+q.x)/2*100}% - 12px);top:calc(${(p.y+q.y)/2*100}% - 12px);width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid #ffc107;box-sizing:border-box;cursor:pointer;touch-action:none;z-index:5"></div>`;}).join("")+
    `</div></div>`+
    `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0">`+
    `<label style="font-size:13px;font-weight:bold">Fine angle</label>`+
    `<input type="range" min="-15" max="15" step="0.5" value="${L.fineVal||0}" style="flex:1;min-width:110px" oninput="cpLayoutFine('${side}',this.value)">`+
    `<span id="cp-a4-fine-label-${side}" style="font-size:13px;font-weight:bold;min-width:44px">${(L.fineVal||0).toFixed(1)}°</span></div>`+
    `<div class="small" id="cp-a4-size-${side}">${cpLayoutSizeText(st)}</div>`+
    `<div class="small">${esc(st.file.name)} — Portrait A4 preview: prathi corner (1-4) / side individual ga any direction drag cheyyi, image madhyalo drag chesthe move avuthundi. Output ee preview exact ga vastundi.</div>`;
  st._a4canvas=$("cp-a4-canvas-"+side);
  const img=new Image();
  img.onload=()=>cpDrawA4Preview(side);
  img.src=st.docUrl;
  st._a4img=img;
  cpDrawA4Preview(side);
  const sheet=$("cp-a4-sheet-"+side);
  let drag=null;
  const ptFrac=e=>{
    const r=sheet.getBoundingClientRect();
    return{x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),
           y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))};
  };
  const inQuad=pt=>{
    let inside=false;
    for(let i=0,j=3;i<4;j=i++){
      const a=L.quad[i],b=L.quad[j];
      if(((a.y>pt.y)!==(b.y>pt.y))&&
         pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    }
    return inside;
  };
  sheet.addEventListener("pointerdown",e=>{
    const cEl=e.target.closest?e.target.closest("[data-a4corner]"):null;
    const sEl=e.target.closest?e.target.closest("[data-a4side]"):null;
    const pt=ptFrac(e);
    if(!cEl&&!sEl&&!inQuad(pt))return;
    e.preventDefault();
    if(cEl)cEl.classList.add("dragging-handle");
    if(sEl)sEl.classList.add("dragging-handle");
    sheet.style.cursor="grabbing";
    drag={kind:cEl?"corner":(sEl?"side":"move"),
          idx:cEl?+cEl.dataset.a4corner:(sEl?+sEl.dataset.a4side:-1),
          start:pt,quad:L.quad.map(p=>({x:p.x,y:p.y}))};
    try{sheet.setPointerCapture(e.pointerId);}catch(err){}
  });
  sheet.addEventListener("pointermove",e=>{
    if(!drag)return;
    e.preventDefault();
    const pt=ptFrac(e);
    if(drag.kind==="corner"){
      // Ee corner matrame, any direction free ga move avuthundi.
      L.quad=drag.quad.map(p=>({x:p.x,y:p.y}));
      L.quad[drag.idx]={x:pt.x,y:pt.y};
    }else{
      let dx=pt.x-drag.start.x,dy=pt.y-drag.start.y;
      const idxs=drag.kind==="side"?[drag.idx,(drag.idx+1)%4]:[0,1,2,3];
      // Page bayataki vellakunda delta clamp, side/move shape alage untundi.
      for(const i of idxs){
        dx=Math.min(dx,1-drag.quad[i].x);dx=Math.max(dx,-drag.quad[i].x);
        dy=Math.min(dy,1-drag.quad[i].y);dy=Math.max(dy,-drag.quad[i].y);
      }
      L.quad=drag.quad.map((p,i)=>idxs.includes(i)
        ?{x:p.x+dx,y:p.y+dy}:{x:p.x,y:p.y});
    }
    cpLayoutClamp(st);
    cpUpdateLayoutDom(side);
  });
  const end=()=>{drag=null;sheet.style.cursor="move";
    sheet.querySelectorAll(".dragging-handle").forEach(el=>el.classList.remove("dragging-handle"));};
  sheet.addEventListener("pointerup",end);
  sheet.addEventListener("pointercancel",end);
}
function renderCardPhotoPreview(side){
  const box=$("cardphoto-"+side);if(!box)return;
  renderLists(); // top file list (× remove) eppudu sync lo undali
  const st=cardPhoto[side];
  if(!st){box.innerHTML="";return;}
  if(side==="ocr"){
    box.innerHTML=`<img src="${st.previewUrl||st.url}" alt="OCR image" style="width:100%;height:auto;display:block;border-radius:8px">`+
      `<div class="small">${esc(st.file.name)} — Image to Text (OCR): any direction auto detect, English + Telugu. Convert click cheyyi.</div>`;
    return;
  }
  if(cpUsesA4Editor(side)&&st.view!=="crop"){cpRenderA4Editor(side,box,st);return;}
  const imgSrc=st.previewUrl||st.url;
  const pts=st.quad.map(p=>(p.x*100)+","+(p.y*100)).join(" ");
  const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const mids=[0,1,2,3].map(i=>mid(st.quad[i],st.quad[(i+1)%4]));
  box.innerHTML=
    `<div class="cp-wrap" style="position:relative;width:100%;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none">`+
    `<img src="${imgSrc}" alt="${side} card photo" draggable="false" style="width:100%;height:auto;display:block;border-radius:8px;pointer-events:none">`+
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">`+
    `<polygon class="cp-poly" points="${pts}" fill="rgba(255,193,7,0.15)" stroke="#ffc107" stroke-width="0.7" vector-effect="non-scaling-stroke"/></svg>`+
    mids.map((p,i)=>`<div data-edge="${i}" title="Edge drag" style="position:absolute;left:calc(${p.x*100}% - 11px);top:calc(${p.y*100}% - 11px);width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid #ffc107;box-sizing:border-box;cursor:pointer;touch-action:none;z-index:3"></div>`).join("")+
    st.quad.map((p,i)=>`<div data-corner="${i}" style="position:absolute;left:calc(${p.x*100}% - 17px);top:calc(${p.y*100}% - 17px);width:34px;height:34px;border-radius:50%;background:#ffc107;border:3px solid #000;box-sizing:border-box;cursor:pointer;touch-action:none;z-index:4;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:bold;color:#000">${i+1}</div>`).join("")+
    `<div class="cp-mag" style="display:none;position:absolute;width:112px;height:112px;border-radius:50%;border:3px solid #ffc107;box-shadow:0 4px 18px rgba(0,0,0,.55);background-repeat:no-repeat;pointer-events:none;z-index:6;background-color:#fff"></div>`+
    `</div>`+
    `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0">`+
    `<button type="button" class="choose" onclick="cpRotate90('${side}',-90)">⟲ Rotate Left</button>`+
    `<button type="button" class="choose" onclick="cpRotate90('${side}',90)">⟳ Rotate Right</button>`+
    `<label style="font-size:13px;font-weight:bold">Fine angle</label>`+
    `<input type="range" min="-15" max="15" step="0.5" value="${st.fine||0}" style="flex:1;min-width:110px" oninput="cpFineRotate('${side}',this.value)">`+
    `<span id="cp-fine-label-${side}" style="font-size:13px;font-weight:bold;min-width:44px">${(st.fine||0).toFixed(1)}°</span>`+
    `<button type="button" class="add" onclick="cpResetRotation('${side}')">Reset</button>`+
    (cpUsesA4Editor(side)?`<button type="button" class="choose" onclick="cpSetView('${side}','a4')">📄 A4 Layout Preview</button>`:"")+`</div>`+
    `<div class="small">${esc(st.file.name)} — full image preview: corners / edges ekkadikaina drag cheyachu (touch / mouse), drag chestunte magnifier vastundi. Image meeda tap chesthe daggara corner akkadiki vastundi.</div>`;
  const wrap=box.querySelector(".cp-wrap");
  const poly=box.querySelector(".cp-poly");
  const mag=box.querySelector(".cp-mag");
  const handles=[...wrap.querySelectorAll("[data-corner]")];
  const edgeHandles=[...wrap.querySelectorAll("[data-edge]")];
  const clamp01=v=>Math.min(1,Math.max(0,v));
  function updateDom(){
    poly.setAttribute("points",st.quad.map(p=>(p.x*100)+","+(p.y*100)).join(" "));
    handles.forEach((h,i)=>{
      h.style.left=`calc(${st.quad[i].x*100}% - 17px)`;
      h.style.top=`calc(${st.quad[i].y*100}% - 17px)`;
    });
    edgeHandles.forEach((h,i)=>{
      const m=mid(st.quad[i],st.quad[(i+1)%4]);
      h.style.left=`calc(${m.x*100}% - 11px)`;
      h.style.top=`calc(${m.y*100}% - 11px)`;
    });
  }
  function showMag(p){
    const r=wrap.getBoundingClientRect(),zoom=2.6,size=112;
    mag.style.display="block";
    mag.style.backgroundImage=`url("${imgSrc}")`;
    mag.style.backgroundSize=(r.width*zoom)+"px "+(r.height*zoom)+"px";
    mag.style.backgroundPosition=(-(p.x*r.width*zoom-size/2))+"px "+(-(p.y*r.height*zoom-size/2))+"px";
    // keep the magnifier away from the finger and inside the preview
    let left=p.x*r.width+(p.x<0.5?26:-size-26);
    let top=p.y*r.height+(p.y<0.5?26:-size-26);
    left=Math.min(Math.max(0,left),Math.max(0,r.width-size));
    top=Math.min(Math.max(0,top),Math.max(0,r.height-size));
    mag.style.left=left+"px";mag.style.top=top+"px";
  }
  let drag=null; // {kind:'corner'|'edge', idx, startQuad, startPt}
  function ptFromEvent(e){
    const r=wrap.getBoundingClientRect();
    return{x:clamp01((e.clientX-r.left)/r.width),y:clamp01((e.clientY-r.top)/r.height)};
  }
  wrap.addEventListener("pointerdown",e=>{
    e.preventDefault();
    const pt=ptFromEvent(e);
    const cornerEl=e.target.closest?e.target.closest("[data-corner]"):null;
    const edgeEl=e.target.closest?e.target.closest("[data-edge]"):null;
    if(cornerEl){
      drag={kind:"corner",idx:+cornerEl.dataset.corner};
    }else if(edgeEl){
      drag={kind:"edge",idx:+edgeEl.dataset.edge,
            startQuad:st.quad.map(p=>({x:p.x,y:p.y})),startPt:pt};
    }else{
      // tap anywhere on the full image: nearest corner comes to the tap
      let best=0,bd=1e9;
      st.quad.forEach((p,i)=>{const d=(p.x-pt.x)**2+(p.y-pt.y)**2;if(d<bd){bd=d;best=i;}});
      drag={kind:"corner",idx:best};
      st.quad[best]={x:pt.x,y:pt.y};
    }
    const activeHandle=drag.kind==="corner"?handles[drag.idx]:edgeHandles[drag.idx];
    if(activeHandle)activeHandle.classList.add("dragging-handle");
    wrap.style.cursor="grabbing";
    try{wrap.setPointerCapture(e.pointerId);}catch(err){}
    updateDom();
    showMag(drag.kind==="corner"?st.quad[drag.idx]:pt);
  });
  wrap.addEventListener("pointermove",e=>{
    if(!drag)return;
    e.preventDefault();
    const pt=ptFromEvent(e);
    if(drag.kind==="corner"){
      st.quad[drag.idx]={x:pt.x,y:pt.y};
    }else{
      const dx=pt.x-drag.startPt.x,dy=pt.y-drag.startPt.y;
      for(const i of [drag.idx,(drag.idx+1)%4])
        st.quad[i]={x:clamp01(drag.startQuad[i].x+dx),y:clamp01(drag.startQuad[i].y+dy)};
    }
    updateDom();
    showMag(drag.kind==="corner"?st.quad[drag.idx]:pt);
  });
  const endDrag=()=>{drag=null;mag.style.display="none";wrap.style.cursor="pointer";
    wrap.querySelectorAll(".dragging-handle").forEach(el=>el.classList.remove("dragging-handle"));};
  wrap.addEventListener("pointerup",endDrag);
  wrap.addEventListener("pointercancel",endDrag);
}
function cpOtsu(values){
  const hist=new Float64Array(256);
  for(let i=0;i<values.length;i++)hist[Math.max(0,Math.min(255,Math.round(values[i])))]++;
  const total=values.length;let sum=0;
  for(let i=0;i<256;i++)sum+=i*hist[i];
  let sumB=0,wB=0,best=-1,thr=127;
  for(let t=0;t<256;t++){
    wB+=hist[t];if(!wB)continue;
    const wF=total-wB;if(!wF)break;
    sumB+=t*hist[t];
    const mB=sumB/wB,mF=(sum-sumB)/wF,v=wB*wF*(mB-mF)*(mB-mF);
    if(v>best){best=v;thr=t;}
  }
  return thr;
}
function cpComponents(mask,w,h,minSize){
  // All sizeable components, largest first. A small card on a light table
  // is often NOT the largest blob (floor/table wins), so callers must look
  // at several components per mask, not only the biggest.
  const seen=new Uint8Array(w*h),comps=[];
  const stack=[];
  for(let s=0;s<w*h;s++){
    if(!mask[s]||seen[s])continue;
    const pts=[];stack.length=0;stack.push(s);seen[s]=1;
    while(stack.length){
      const p=stack.pop();pts.push(p);
      const x=p%w,y=(p/w)|0;
      if(x>0&&mask[p-1]&&!seen[p-1]){seen[p-1]=1;stack.push(p-1);}
      if(x<w-1&&mask[p+1]&&!seen[p+1]){seen[p+1]=1;stack.push(p+1);}
      if(y>0&&mask[p-w]&&!seen[p-w]){seen[p-w]=1;stack.push(p-w);}
      if(y<h-1&&mask[p+w]&&!seen[p+w]){seen[p+w]=1;stack.push(p+w);}
    }
    if(pts.length>=minSize)comps.push(pts);
  }
  comps.sort((a,b)=>b.length-a.length);
  return comps;
}
function cpHull(points){
  const pts=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y);
  if(pts.length<3)return pts;
  const cross=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);
  const lower=[],upper=[];
  for(const p of pts){
    while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],p)<=0)lower.pop();
    lower.push(p);
  }
  for(let i=pts.length-1;i>=0;i--){
    const p=pts[i];
    while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],p)<=0)upper.pop();
    upper.push(p);
  }
  lower.pop();upper.pop();
  return lower.concat(upper);
}
function cpSimplify(hullPts,eps){
  const pts=hullPts;if(pts.length<=4)return pts;
  let iMin=0,iMax=0;
  pts.forEach((p,i)=>{if(p.x+p.y<pts[iMin].x+pts[iMin].y)iMin=i;
    if(p.x+p.y>pts[iMax].x+pts[iMax].y)iMax=i;});
  const chain=(a,b)=>{const out=[];let i=a;
    while(true){out.push(i);if(i===b)break;i=(i+1)%pts.length;}return out;};
  const dp=idxs=>{
    if(idxs.length<=2)return idxs;
    const a=pts[idxs[0]],b=pts[idxs[idxs.length-1]];
    const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    let m=0,md=-1;
    idxs.forEach((k,j)=>{const d=Math.abs(dx*(pts[k].y-a.y)-dy*(pts[k].x-a.x))/L;
      if(d>md){md=d;m=j;}});
    if(md<=eps)return [idxs[0],idxs[idxs.length-1]];
    return dp(idxs.slice(0,m+1)).slice(0,-1).concat(dp(idxs.slice(m)));
  };
  const keep=new Set(dp(chain(iMin,iMax)).concat(dp(chain(iMax,iMin))));
  return pts.filter((_,i)=>keep.has(i));
}
function cpOrderQuad(q){
  const pick=fn=>q.reduce((best,p)=>fn(p)>fn(best)?p:best,q[0]);
  return [pick(p=>-(p.x+p.y)),pick(p=>p.x-p.y),pick(p=>p.x+p.y),pick(p=>-(p.x-p.y))];
}
function detectCardQuad(canvas,opts){
  const docMode=!!(opts&&opts.doc); // Single Image: document page, portrait aspect kuda ok
  const w=canvas.width,h=canvas.height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const d=ctx.getImageData(0,0,w,h).data;
  const lum=new Float32Array(w*h),sat=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){
    const r=d[i*4],g=d[i*4+1],b=d[i*4+2];
    lum[i]=(r+g+b)/3;sat[i]=Math.max(r,g,b)-Math.min(r,g,b);
  }
  const tLum=cpOtsu(lum),tSat=cpOtsu(sat);
  const masks=[];
  for(const dt of [-10,0,15,30,45])masks.push(i=>lum[i]>tLum+dt);
  masks.push(i=>lum[i]<tLum-15);       // dark / coloured card on light bg
  masks.push(i=>sat[i]>tSat+20);       // strongly coloured card
  // Small card on white/light table: card is tinted (peach/green/blue)
  // while table is near-white and floor is dark brown. Saturation and
  // "not near-white" masks separate the card even when it is small.
  for(const st of [18,30,45,65])masks.push(i=>sat[i]>st);
  masks.push(i=>lum[i]<238||sat[i]>22);          // not near-white
  masks.push(i=>lum[i]<225&&sat[i]>14);          // tinted, not white/grey
  masks.push(i=>(255-lum[i])+sat[i]*1.6>95);     // colour distance from white
  const cand=[];
  const addCand=p=>{
    if(cand.length>=48)return;
    if(cand.some(q=>(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y)<=81))return;
    cand.push({x:Math.round(p.x),y:Math.round(p.y)});
  };
  for(const test of masks){
    const mask=new Uint8Array(w*h);let count=0;
    for(let i=0;i<w*h;i++)if(test(i)){mask[i]=1;count++;}
    const frac=count/(w*h);
    if(frac<0.03||frac>0.98)continue;
    // Several components per mask: the card may be the 2nd/3rd blob when
    // table/floor/hand form a bigger one.
    const comps=cpComponents(mask,w,h,w*h*0.025).slice(0,4);
    for(const comp of comps){
      if(comp.length>w*h*0.92)continue;
      const inComp=new Uint8Array(w*h);
      for(const p of comp)inComp[p]=1;
      const boundary=[];
      for(let k=0;k<comp.length;k+=2){
        const p=comp[k],x=p%w,y=(p/w)|0;
        if(x===0||y===0||x===w-1||y===h-1||!inComp[p-1]||!inComp[p+1]||!inComp[p-w]||!inComp[p+w])
          boundary.push({x,y});
      }
      const hullPts=cpHull(boundary);
      for(const eps of [4,8,14,22])for(const p of cpSimplify(hullPts,eps))addCand(p);
    }
  }
  const sampleArr=(arr,x,y)=>{
    if(x<0||y<0||x>=w-1||y>=h-1)return 0;
    const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,i=y0*w+x0;
    return arr[i]*(1-fx)*(1-fy)+arr[i+1]*fx*(1-fy)+arr[i+w]*(1-fx)*fy+arr[i+w+1]*fx*fy;
  };
  const sampleLum=(x,y)=>sampleArr(lum,x,y);
  const sampleSat=(x,y)=>sampleArr(sat,x,y);
  // Colour distance across an edge: a pale peach/green card on a white
  // table has little luminance contrast but clear colour contrast.
  const edgeColorDiff=(x1,y1,x2,y2)=>{
    const px=(x,y)=>{
      x=Math.min(w-1,Math.max(0,Math.round(x)));y=Math.min(h-1,Math.max(0,Math.round(y)));
      const i=(y*w+x)*4;return [d[i],d[i+1],d[i+2]];
    };
    const a=px(x1,y1),b=px(x2,y2);
    return Math.sqrt((a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])+
      (a[2]-b[2])*(a[2]-b[2]))/1.7;
  };
  const median=arr=>{const s=arr.slice().sort((a,b)=>a-b);return s[s.length>>1];};
  function scoreQuad(raw){
    const q=cpOrderQuad(raw);
    if(new Set(q.map(p=>p.x+","+p.y)).size<4)return -1;
    let area2=0;const sides=[];
    for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];
      area2+=a.x*b.y-b.x*a.y;sides.push(Math.hypot(b.x-a.x,b.y-a.y));}
    const area=Math.abs(area2)/2;
    const qw=(sides[0]+sides[2])/2,qh=(sides[1]+sides[3])/2;
    if(qh<30||qw<50||qw<w*(docMode?0.30:0.36)||qh<h*0.13)return -1;
    const asp=qw/qh;
    // Card lying flat photographed at an oblique angle is foreshortened:
    // apparent aspect can reach ~2.2 even though the card itself is 1.586.
    // Document page (Single) portrait kuda untundi: aspect 0.5-1.9.
    if(docMode?(asp<0.50||asp>1.90):(asp<1.22||asp>2.45))return -1;
    if(area<0.065*w*h||area>0.98*w*h)return -1;
    if(Math.min(sides[0],sides[2])/Math.max(sides[0],sides[2])<0.55)return -1;
    if(Math.min(sides[1],sides[3])/Math.max(sides[1],sides[3])<0.55)return -1;
    const cen={x:(q[0].x+q[1].x+q[2].x+q[3].x)/4,y:(q[0].y+q[1].y+q[2].y+q[3].y)/4};
    const diffs=[],edgeMeds=[];
    let outSatSum=0,outTexSum=0,outCnt=0,borderTexSum=0,borderCnt=0;
    for(let i=0;i<4;i++){
      const a=q[i],b=q[(i+1)%4],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
      let nx=-dy/L,ny=dx/L;
      if(nx*(cen.x-a.x)+ny*(cen.y-a.y)<0){nx=-nx;ny=-ny;}
      const off=Math.max(3,Math.min(7,qh*0.045));
      const side=[];
      for(let k=0;k<18;k++){
        const t=0.06+0.88*k/17,px=a.x+dx*t,py=a.y+dy*t;
        const dv=edgeColorDiff(px+nx*off,py+ny*off,px-nx*off,py-ny*off);
        diffs.push(dv);side.push(dv);
        // Ring just outside the quad: if it still looks like card
        // (saturated / textured), this quad is an inner sub-region.
        // Content touching the border (photo/text cut by the quad edge)
        // means the quad is too tight: a real card has a plain margin.
        const bx=px+nx*off,by=py+ny*off;
        if(bx>=3&&by>=3&&bx<w-3&&by<h-3){
          borderTexSum+=Math.min(Math.abs(sampleLum(bx+3,by)-sampleLum(bx-3,by)),60)+
                        Math.min(Math.abs(sampleLum(bx,by+3)-sampleLum(bx,by-3)),60);
          borderCnt++;
        }
        const ox=px-nx*(off+10),oy=py-ny*(off+10);
        if(ox>=3&&oy>=3&&ox<w-3&&oy<h-3){
          outSatSum+=sampleSat(ox,oy);
          outTexSum+=Math.min(Math.abs(sampleLum(ox+3,oy)-sampleLum(ox-3,oy)),60)+
                     Math.min(Math.abs(sampleLum(ox,oy+3)-sampleLum(ox,oy-3)),60);
          outCnt++;
        }
      }
      edgeMeds.push(median(side));
    }
    const sorted=diffs.slice().sort((a,b)=>a-b);
    // Weakest edge matters: an expanded quad that swallows table on one
    // side has one edge with no real border along much of its length.
    const edge=median(diffs)+0.8*sorted[Math.floor(sorted.length*0.25)]+
      0.9*Math.min(...edgeMeds)+
      0.3*diffs.reduce((s,v)=>s+Math.min(v,80),0)/diffs.length;
    const grid=[],gridSat=[];
    let texSum=0,texCnt=0,satSum=0,coverCnt=0;
    for(let r=0;r<7;r++){grid.push([]);gridSat.push([]);
      for(let c=0;c<11;c++){
        const u=0.05+0.9*c/10,v=0.03+0.94*r/6;
        const px=(q[0].x*(1-u)+q[1].x*u)*(1-v)+(q[3].x*(1-u)+q[2].x*u)*v;
        const py=(q[0].y*(1-u)+q[1].y*u)*(1-v)+(q[3].y*(1-u)+q[2].y*u)*v;
        grid[r].push(sampleLum(px,py));
        const sv=sampleSat(px,py);gridSat[r].push(sv);satSum+=sv;
        // Fine texture at fixed ±3px offset (size-independent): card
        // text/photo/QR scores high, smooth table/floor scores low.
        const localTex=Math.min(Math.abs(sampleLum(px+3,py)-sampleLum(px-3,py)),60)+
                Math.min(Math.abs(sampleLum(px,py+3)-sampleLum(px,py-3)),60);
        texSum+=localTex;texCnt+=2;
        if(localTex>7||sv>15)coverCnt++;
      }}
    const flat=grid.flat(),interior=median(flat);
    const strips=[median(grid[0]),median(grid[6]),
      median(grid.map(r=>r[0])),median(grid.map(r=>r[10]))];
    let stripPen=1;
    for(const st of strips)stripPen*=Math.exp(-Math.max(0,interior-st-18)/50);
    const texture=texSum/Math.max(texCnt,1);
    const satMean=satSum/(7*11);
    const aspPen=docMode?Math.exp(-Math.pow(Math.log(asp/1.05),2)/(2*0.55*0.55))
      :Math.exp(-Math.pow(Math.log(asp/1.65),2)/(2*0.30*0.30));
    let anglePen=1;
    for(let i=0;i<4;i++){
      const a=q[(i+3)%4],b=q[i],c=q[(i+1)%4];
      const v1={x:a.x-b.x,y:a.y-b.y},v2={x:c.x-b.x,y:c.y-b.y};
      const cos=(v1.x*v2.x+v1.y*v2.y)/((Math.hypot(v1.x,v1.y)||1)*(Math.hypot(v2.x,v2.y)||1));
      const deg=Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI;
      anglePen*=Math.exp(-Math.pow((deg-90)/38,2)*0.5);
    }
    // Corners glued to the image border usually mean table/floor, not a
    // card (a card filling the frame still wins on edge+texture).
    let borderPen=1;
    for(const p of q)
      if(p.x<=2||p.y<=2||p.x>=w-3||p.y>=h-3)borderPen*=0.80;
    const coverage=coverCnt/(7*11);
    const outSat=outCnt?outSatSum/outCnt:0,outTex=outCnt?outTexSum/(outCnt*2):0;
    const outsidePen=1/(1+outTex*0.055+Math.max(0,outSat-16)*0.012);
    const borderTex=borderCnt?borderTexSum/(borderCnt*2):0;
    const borderContentPen=1/(1+Math.max(0,borderTex-4)*0.10);
    return (edge*2.2+texture*1.2+satMean*0.5+interior*0.06)*aspPen*stripPen*anglePen*
      borderPen*Math.pow(area/(w*h),0.65)*Math.pow(0.35+0.65*coverage,0.7)*
      Math.sqrt(outsidePen*borderContentPen)*1.6;
  }
  let best=-1,bestQuad=null;
  for(let a=0;a<cand.length;a++)for(let b=a+1;b<cand.length;b++)
    for(let c=b+1;c<cand.length;c++)for(let e=c+1;e<cand.length;e++){
      const raw=[cand[a],cand[b],cand[c],cand[e]];
      const s=scoreQuad(raw);
      if(s>best){best=s;bestQuad=cpOrderQuad(raw);}
    }
  // Long straight-edge (Hough) proposals: a pale card on a white table
  // may not form a clean mask blob, but its four borders are still long
  // straight colour edges. Vote for near-horizontal / near-vertical lines
  // and score quads formed by their intersections.
  {
    const grad=new Float32Array(w*h);
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      const i=y*w+x;
      grad[i]=Math.abs(lum[i+2]-lum[i-2])+Math.abs(lum[i+2*w]-lum[i-2*w])+
        0.7*(Math.abs(sat[i+2]-sat[i-2])+Math.abs(sat[i+2*w]-sat[i-2*w]));
    }
    const edgePts=[];
    for(let y=2;y<h-2;y+=2)for(let x=2;x<w-2;x+=2){
      const gv=grad[y*w+x];
      if(gv>=20)edgePts.push([x,y,Math.min(gv,60)]);
    }
    const lineGroups=[[],[]]; // 0: horizontal-ish, 1: vertical-ish
    for(let gI=0;gI<2;gI++){
      const acc=new Map();
      for(let deg=-20;deg<=20;deg+=2){
        const phi=(gI===0?90+deg:deg)*Math.PI/180;
        const cphi=Math.cos(phi),sphi=Math.sin(phi);
        for(const [x,y,gv] of edgePts){
          const rho=Math.round((x*cphi+y*sphi)/2);
          const key=deg+":"+rho;
          acc.set(key,(acc.get(key)||0)+gv);
        }
      }
      const peaks=[...acc.entries()].map(([key,v])=>{
        const [deg,rho]=key.split(":").map(Number);
        return {phi:(gI===0?90+deg:deg)*Math.PI/180,deg,rho:rho*2,v};
      }).sort((a,b)=>b.v-a.v);
      for(const p of peaks){
        if(lineGroups[gI].length>=14)break;
        if(lineGroups[gI].some(q=>Math.abs(q.rho-p.rho)<14&&Math.abs(q.deg-p.deg)<7))continue;
        lineGroups[gI].push(p);
      }
    }
    const intersect=(l1,l2)=>{
      const a1=Math.cos(l1.phi),b1=Math.sin(l1.phi);
      const a2=Math.cos(l2.phi),b2=Math.sin(l2.phi);
      const det=a1*b2-a2*b1;
      if(Math.abs(det)<0.2)return null;
      return {x:(l1.rho*b2-l2.rho*b1)/det,y:(a1*l2.rho-a2*l1.rho)/det};
    };
    const [hLines,vLines]=lineGroups;
    for(let i=0;i<hLines.length;i++)for(let j=i+1;j<hLines.length;j++){
      const qhApprox=Math.abs(hLines[i].rho-hLines[j].rho);
      if(qhApprox<45||qhApprox>h*0.9)continue;
      for(let k=0;k<vLines.length;k++)for(let l=k+1;l<vLines.length;l++){
        const qwApprox=Math.abs(vLines[k].rho-vLines[l].rho);
        if(qwApprox<70||qwApprox>w*1.02)continue;
        const asp=qwApprox/qhApprox;
        if(docMode?(asp<0.48||asp>1.95):(asp<1.2||asp>2.5))continue;
        const pts=[intersect(hLines[i],vLines[k]),intersect(hLines[i],vLines[l]),
                   intersect(hLines[j],vLines[l]),intersect(hLines[j],vLines[k])];
        if(pts.some(p=>!p||p.x<-15||p.y<-15||p.x>w+15||p.y>h+15))continue;
        const s=scoreQuad(pts);
        if(s>best){best=s;bestQuad=cpOrderQuad(pts);}
      }
    }
  }
  if(bestQuad){
    // Expansion + corner refinement for alignment: detected quads often
    // sit on the saturated inner bands and crop the pale card margins
    // (back side especially). Try widening the quad, then hill-climb each
    // corner onto the strongest nearby edge. An extra area bonus stops
    // refinement shrinking back to the inner region.
    const objective=q=>{
      const s=scoreQuad(q);if(s<=0)return -1;
      let a2=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];a2+=a.x*b.y-b.x*a.y;}
      return s*Math.pow(Math.abs(a2)/2/(w*h),0.55);
    };
    const cen={x:bestQuad.reduce((s,p)=>s+p.x,0)/4,y:bestQuad.reduce((s,p)=>s+p.y,0)/4};
    let cur=bestQuad.map(p=>({x:p.x,y:p.y})),curScore=objective(cur);
    for(const fx of [0.04,0.08,0.12,0.17])for(const fy of [0,0.04,0.08,0.12]){
      const q=bestQuad.map(p=>({x:cen.x+(p.x-cen.x)*(1+fx),
                                y:cen.y+(p.y-cen.y)*(1+fy)}));
      const s=objective(q)*(1+fx*0.7+fy*0.8);
      if(s>curScore){curScore=s;cur=q;}
    }
    for(const step of [10,6,3,1.5]){
      let improved=true,guard=0;
      while(improved&&guard++<24){
        improved=false;
        for(let i=0;i<4;i++)for(const [dx,dy] of
            [[step,0],[-step,0],[0,step],[0,-step],
             [step,step],[step,-step],[-step,step],[-step,-step]]){
          const q=cur.map((p,j)=>j===i?{x:p.x+dx,y:p.y+dy}:{x:p.x,y:p.y});
          if(q.some(p=>p.x<-8||p.y<-8||p.x>w+8||p.y>h+8))continue;
          const s=objective(q);
          if(s>curScore+0.01){curScore=s;cur=q;improved=true;}
        }
      }
    }
    bestQuad=cpOrderQuad(cur);
  }
  if(!bestQuad)bestQuad=[{x:w*0.04,y:h*0.04},{x:w*0.96,y:h*0.04},
    {x:w*0.96,y:h*0.96},{x:w*0.04,y:h*0.96}];
  // portrait card photo: rotate corner order so long side is horizontal
  const topLen=Math.hypot(bestQuad[1].x-bestQuad[0].x,bestQuad[1].y-bestQuad[0].y);
  const sideLen=Math.hypot(bestQuad[3].x-bestQuad[0].x,bestQuad[3].y-bestQuad[0].y);
  if(!docMode&&sideLen>topLen)bestQuad=[bestQuad[3],bestQuad[0],bestQuad[1],bestQuad[2]];
  return bestQuad.map(p=>({x:p.x/w,y:p.y/h}));
}
function cpSolveHomography(dst,src){
  const A=[],b=[];
  for(let i=0;i<4;i++){
    const x=dst[i].x,y=dst[i].y,u=src[i].x,v=src[i].y;
    A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);
    A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);
  }
  for(let col=0;col<8;col++){
    let piv=col;
    for(let r=col+1;r<8;r++)if(Math.abs(A[r][col])>Math.abs(A[piv][col]))piv=r;
    [A[col],A[piv]]=[A[piv],A[col]];[b[col],b[piv]]=[b[piv],b[col]];
    const div=A[col][col]||1e-9;
    for(let r=0;r<8;r++){
      if(r===col)continue;
      const f=A[r][col]/div;
      for(let c=col;c<8;c++)A[r][c]-=f*A[col][c];
      b[r]-=f*b[col];
    }
  }
  return b.map((v,i)=>v/(A[i][i]||1e-9));
}
function cpBoxBlur(src,W,H,r){
  const tmp=new Float32Array(W*H),out=new Float32Array(W*H),win=2*r+1;
  for(let y=0;y<H;y++){
    let acc=0;const row=y*W;
    for(let x=-r;x<=r;x++)acc+=src[row+Math.min(W-1,Math.max(0,x))];
    for(let x=0;x<W;x++){
      tmp[row+x]=acc/win;
      acc+=src[row+Math.min(W-1,x+r+1)]-src[row+Math.max(0,x-r)];
    }
  }
  for(let x=0;x<W;x++){
    let acc=0;
    for(let y=-r;y<=r;y++)acc+=tmp[Math.min(H-1,Math.max(0,y))*W+x];
    for(let y=0;y<H;y++){
      out[y*W+x]=acc/win;
      acc+=tmp[Math.min(H-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x];
    }
  }
  return out;
}
// Strong print enhance for WhatsApp card photos: white balance, uneven-light
// (dark corner / glare) correction, adaptive brightness+contrast tone curve,
// colour vibrance, then multi-scale text sharpening. Letters/photo/QR are
// protected by highlight/shadow damping and a clamped detail gain.
function cpEnhancePrint(od,W,H){
  const N=W*H,lum=new Float32Array(N),hist=new Float64Array(256);
  for(let i=0,p=0;i<N;i++,p+=4){
    lum[i]=0.299*od[p]+0.587*od[p+1]+0.114*od[p+2];
    hist[Math.max(0,Math.min(255,Math.round(lum[i])))]++;
  }
  const pct=q=>{let acc=0;for(let i=0;i<256;i++){acc+=hist[i];if(acc>=N*q)return i;}return 255;};
  const p01=pct(0.01),p50=pct(0.50),p90=pct(0.90),p99=pct(0.995);
  // white balance from bright, near-neutral pixels (card background)
  let sr=0,sg=0,sb=0,cnt=0;
  const wbLo=Math.max(pct(0.65),90);
  for(let i=0,p=0;i<N;i++,p+=4){
    if(lum[i]<wbLo||lum[i]>p99)continue;
    const mx=Math.max(od[p],od[p+1],od[p+2]),mn=Math.min(od[p],od[p+1],od[p+2]);
    if(mx-mn>48)continue;
    sr+=od[p];sg+=od[p+1];sb+=od[p+2];cnt++;
  }
  let gr=1,gg=1,gb=1;
  if(cnt>N*0.02){
    const ar=sr/cnt,ag=sg/cnt,ab=sb/cnt,avg=(ar+ag+ab)/3;
    const gain=a=>Math.min(1.24,Math.max(0.80,Math.pow(avg/Math.max(a,1),0.9)));
    gr=gain(ar);gg=gain(ag);gb=gain(ab);
  }
  // uneven illumination map: per-cell bright percentile, smoothed
  const cell=80,gw=Math.ceil(W/cell),gh=Math.ceil(H/cell);
  const grid=new Float32Array(gw*gh);
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
    const ch=new Float64Array(256);let cn=0;
    const y1=Math.min(H,(gy+1)*cell),x1=Math.min(W,(gx+1)*cell);
    for(let y=gy*cell;y<y1;y++)for(let x=gx*cell;x<x1;x++){
      ch[Math.max(0,Math.min(255,Math.round(lum[y*W+x])))]++;cn++;
    }
    let acc=0,val=255;
    for(let i=0;i<256;i++){acc+=ch[i];if(acc>=cn*0.85){val=i;break;}}
    grid[gy*gw+gx]=val;
  }
  for(let pass=0;pass<2;pass++){
    const sm=new Float32Array(grid);
    for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
      let s=0,c=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const xx=gx+dx,yy=gy+dy;
        if(xx<0||yy<0||xx>=gw||yy>=gh)continue;
        s+=grid[yy*gw+xx];c++;
      }
      sm[gy*gw+gx]=s/c;
    }
    grid.set(sm);
  }
  const illumAt=(x,y)=>{
    const fx=Math.min(gw-1,Math.max(0,x/cell-0.5)),fy=Math.min(gh-1,Math.max(0,y/cell-0.5));
    const x0=Math.floor(fx),y0=Math.floor(fy);
    const x1=Math.min(gw-1,x0+1),y1=Math.min(gh-1,y0+1),tx=fx-x0,ty=fy-y0;
    return (grid[y0*gw+x0]*(1-tx)+grid[y0*gw+x1]*tx)*(1-ty)+
           (grid[y1*gw+x0]*(1-tx)+grid[y1*gw+x1]*tx)*ty;
  };
  // adaptive tone LUT: auto-levels + gamma lift for dark photos + S-curve
  const lo=Math.min(p01,52),hi=Math.max(p99,205);
  let gamma=0.95;
  if(p50<178)gamma=Math.min(0.95,Math.max(0.60,
    Math.log(178/255)/Math.log(Math.max(p50,24)/255)));
  const lut=new Float32Array(256);
  for(let v=0;v<256;v++){
    let x=(v-lo)/Math.max(hi-lo,1);
    x=Math.min(1,Math.max(0,x));
    x=Math.pow(x,gamma);
    x=0.66*x+0.34*(x*x*(3-2*x));            // contrast S-curve
    if(x>0.90)x=0.90+(x-0.90)*0.72;          // highlight soft knee (glare)
    lut[v]=Math.min(252,Math.max(2,x*255));
  }
  const lutAt=v=>{
    v=Math.min(255,Math.max(0,v));
    const i=Math.floor(v),f=v-i;
    return lut[i]*(1-f)+lut[Math.min(255,i+1)]*f;
  };
  const illumTarget=Math.max(p90,150);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,p=i*4;
    const illum=Math.max(illumAt(x,y),40);
    const gIllum=Math.min(1.42,Math.max(0.86,Math.pow(illumTarget/illum,0.48)));
    let r=lutAt(od[p]*gr*gIllum),g=lutAt(od[p+1]*gg*gIllum),b=lutAt(od[p+2]*gb*gIllum);
    // vibrance: dull colours boosted more, skin tones protected
    const gray=0.299*r+0.587*g+0.114*b;
    const sat=Math.max(r,g,b)-Math.min(r,g,b);
    let vf=1.08+0.10*(1-Math.min(sat,160)/160);
    if(r>g&&g>b&&r-b<95)vf=Math.min(vf,1.06);
    od[p]=gray+(r-gray)*vf;od[p+1]=gray+(g-gray)*vf;od[p+2]=gray+(b-gray)*vf;
  }
  // text clarity: multi-scale unsharp on luminance, applied to all channels
  for(let i=0,p=0;i<N;i++,p+=4)lum[i]=0.299*od[p]+0.587*od[p+1]+0.114*od[p+2];
  const blurFine=cpBoxBlur(cpBoxBlur(lum,W,H,2),W,H,2);
  const blurWide=cpBoxBlur(lum,W,H,11);
  for(let i=0,p=0;i<N;i++,p+=4){
    const detail=lum[i]-blurFine[i],local=blurFine[i]-blurWide[i];
    let delta=0.95*detail+0.42*local;
    if(Math.abs(detail)<3)delta*=0.35;                 // flat-area noise gate
    const textDark=blurWide[i]-lum[i];                 // letters darker than bg
    if(textDark>16)delta-=Math.min(20,(textDark-16)*0.16);
    delta=Math.min(44,Math.max(-44,delta));
    if(lum[i]>233&&delta>0)delta*=0.35;                // protect whites/glare
    if(lum[i]<26&&delta<0)delta*=0.5;                  // protect deep blacks
    od[p]+=delta;od[p+1]+=delta;od[p+2]+=delta;
  }
}
// Document-page enhance for Single Image (passbook / A4 page): flat-field
// shadow removal by dividing out the page background, gentle white
// balance, mild tone curve and text sharpening. Unlike the card enhance
// there is no CLAHE/gamma lift, so text does not wash out and the page
// does not turn yellow.
function cpEnhanceDocument(od,W,H){
  const N=W*H,lum=new Float32Array(N),hist=new Float64Array(256);
  for(let i=0,p=0;i<N;i++,p+=4){
    lum[i]=0.299*od[p]+0.587*od[p+1]+0.114*od[p+2];
    hist[Math.max(0,Math.min(255,Math.round(lum[i])))]++;
  }
  const pct=q=>{let acc=0;for(let i=0;i<256;i++){acc+=hist[i];if(acc>=N*q)return i;}return 255;};
  const p99=pct(0.995);
  // white balance from bright near-neutral page background
  let sr=0,sg=0,sb=0,cnt=0;const wbLo=Math.max(pct(0.65),90);
  for(let i=0,p=0;i<N;i++,p+=4){
    if(lum[i]<wbLo||lum[i]>p99)continue;
    const mx=Math.max(od[p],od[p+1],od[p+2]),mn=Math.min(od[p],od[p+1],od[p+2]);
    if(mx-mn>52)continue;
    sr+=od[p];sg+=od[p+1];sb+=od[p+2];cnt++;
  }
  let gr=1,gg=1,gb=1;
  if(cnt>N*0.02){
    const ar=sr/cnt,ag=sg/cnt,ab=sb/cnt,avg=(ar+ag+ab)/3;
    const gain=a=>Math.min(1.22,Math.max(0.82,Math.pow(avg/Math.max(a,1),0.95)));
    gr=gain(ar);gg=gain(ag);gb=gain(ab);
  }
  // page background grid (bright percentile per cell), smoothed
  const cell=72,gw=Math.ceil(W/cell),gh=Math.ceil(H/cell);
  const grid=new Float32Array(gw*gh);
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
    const ch=new Float64Array(256);let cn=0;
    const y1=Math.min(H,(gy+1)*cell),x1=Math.min(W,(gx+1)*cell);
    for(let y=gy*cell;y<y1;y++)for(let x=gx*cell;x<x1;x++){
      ch[Math.max(0,Math.min(255,Math.round(lum[y*W+x])))]++;cn++;
    }
    let acc=0,val=255;
    for(let i=0;i<256;i++){acc+=ch[i];if(acc>=cn*0.88){val=i;break;}}
    grid[gy*gw+gx]=val;
  }
  for(let pass=0;pass<2;pass++){
    const sm=new Float32Array(grid);
    for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
      let s=0,c=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const xx=gx+dx,yy=gy+dy;
        if(xx<0||yy<0||xx>=gw||yy>=gh)continue;
        s+=grid[yy*gw+xx];c++;
      }
      sm[gy*gw+gx]=s/c;
    }
    grid.set(sm);
  }
  const bgAt=(x,y)=>{
    const fx=Math.min(gw-1,Math.max(0,x/cell-0.5)),fy=Math.min(gh-1,Math.max(0,y/cell-0.5));
    const x0=Math.floor(fx),y0=Math.floor(fy);
    const x1=Math.min(gw-1,x0+1),y1=Math.min(gh-1,y0+1),tx=fx-x0,ty=fy-y0;
    return (grid[y0*gw+x0]*(1-tx)+grid[y0*gw+x1]*tx)*(1-ty)+
           (grid[y1*gw+x0]*(1-tx)+grid[y1*gw+x1]*tx)*ty;
  };
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,p=i*4;
    // flat-field: page background -> near white, shadows removed,
    // ink stays dark because it is far below the local background
    const gFlat=Math.min(2.10,Math.max(0.80,Math.pow(246/Math.max(bgAt(x,y),42),1.0)));
    let r=od[p]*gr*gFlat,g=od[p+1]*gg*gFlat,b=od[p+2]*gb*gFlat;
    // mild tone: black point + soft highlight, no gamma wash
    const tone=v=>{
      let t=(v-14)/241;t=Math.min(1,Math.max(0,t));
      t=0.82*t+0.18*(t*t*(3-2*t));
      if(t>0.93)t=0.93+(t-0.93)*0.65;
      return t*255;
    };
    r=tone(r);g=tone(g);b=tone(b);
    // desaturate bright page areas (kills yellow/brown cast), logo stays
    const gray=0.299*r+0.587*g+0.114*b;
    const satKeep=gray>150?0.62:0.88;
    od[p]=gray+(r-gray)*satKeep;od[p+1]=gray+(g-gray)*satKeep;od[p+2]=gray+(b-gray)*satKeep;
  }
  // text clarity: multi-scale unsharp + letter darkening, clamped
  for(let i=0,p=0;i<N;i++,p+=4)lum[i]=0.299*od[p]+0.587*od[p+1]+0.114*od[p+2];
  const blurFine=cpBoxBlur(cpBoxBlur(lum,W,H,2),W,H,2);
  const blurWide=cpBoxBlur(lum,W,H,11);
  for(let i=0,p=0;i<N;i++,p+=4){
    const detail=lum[i]-blurFine[i],local=blurFine[i]-blurWide[i];
    let delta=0.72*detail+0.38*local;
    if(Math.abs(detail)<5)delta*=0.30;
    const textDark=blurWide[i]-lum[i];
    if(textDark>16)delta-=Math.min(18,(textDark-16)*0.15);
    delta=Math.min(36,Math.max(-36,delta));
    if(lum[i]>236&&delta>0)delta*=0.3;
    if(lum[i]<24&&delta<0)delta*=0.5;
    od[p]+=delta;od[p+1]+=delta;od[p+2]+=delta;
  }
}
function cpWarpEnhance(srcCanvas,quadNorm,opts){
  const W=(opts&&opts.outW)||1600,H=(opts&&opts.outH)||1008;
  let src=quadNorm.map(p=>({x:p.x*srcCanvas.width,y:p.y*srcCanvas.height}));
  // Safety: preview lo top unna side eh output top. Rotate chesina
  // quad order TL,TR,BR,BL kakapothe ikkada reorder cheyyi.
  const ordQ=cpOrderQuad(src);
  if(new Set(ordQ).size===4)src=ordQ;
  const dst=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}];
  const m=cpSolveHomography(dst,src);
  const sctx=srcCanvas.getContext("2d",{willReadFrequently:true});
  const sd=sctx.getImageData(0,0,srcCanvas.width,srcCanvas.height).data;
  const sw=srcCanvas.width,sh=srcCanvas.height;
  const out=document.createElement("canvas");out.width=W;out.height=H;
  const octx=out.getContext("2d",{willReadFrequently:true});
  const img=octx.createImageData(W,H),od=img.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const den=m[6]*x+m[7]*y+1;
    const sx=(m[0]*x+m[1]*y+m[2])/den,sy=(m[3]*x+m[4]*y+m[5])/den;
    const o=(y*W+x)*4;
    if(sx<0||sy<0||sx>=sw-1||sy>=sh-1){od[o]=od[o+1]=od[o+2]=255;od[o+3]=255;continue;}
    const x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0,i=(y0*sw+x0)*4;
    for(let ch=0;ch<3;ch++)
      od[o+ch]=sd[i+ch]*(1-fx)*(1-fy)+sd[i+4+ch]*fx*(1-fy)+
        sd[i+sw*4+ch]*(1-fx)*fy+sd[i+sw*4+4+ch]*fx*fy;
    od[o+3]=255;
  }
  if(opts&&opts.doc)cpEnhanceDocument(od,W,H);else cpEnhancePrint(od,W,H);
  octx.putImageData(img,0,0);
  return out;
}

function cpWarpDoc(src,st,longSide){
  // Preview lo top unna side eh output top: corners TL,TR,BR,BL order,
  // letters edge lo cut avvakkunda chinna margin expand, document aspect
  // alage output (stretch ledu), document enhance.
  let quadOrd=cpOrderQuad(st.quad.map(p=>({x:p.x*src.width,y:p.y*src.height})))
    .map(p=>({x:p.x/src.width,y:p.y/src.height}));
  const qcx=quadOrd.reduce((a,p)=>a+p.x,0)/4,qcy=quadOrd.reduce((a,p)=>a+p.y,0)/4;
  quadOrd=quadOrd.map(p=>({
    x:Math.min(1,Math.max(0,qcx+(p.x-qcx)*1.035)),
    y:Math.min(1,Math.max(0,qcy+(p.y-qcy)*1.025))}));
  const q=quadOrd.map(p=>({x:p.x*src.width,y:p.y*src.height}));
  const qw=(Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)+
            Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y))/2;
  const qh=(Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y)+
            Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y))/2;
  const asp=Math.min(2.2,Math.max(0.45,qw/Math.max(qh,1)));
  const outW=asp>=1?longSide:Math.round(longSide*asp);
  const outH=asp>=1?Math.round(longSide/asp):longSide;
  return cpWarpEnhance(src,quadOrd,{doc:true,outW,outH});
}
async function convertCardPhoto(mode){
  mode=mode||"CP_FB";previewMode=mode;
  const kind=CP_CARDS[mode].kind;
  const fullPageMode=kind==="fullpage";
  const singleMode=kind==="single";
  const aiSel=$("opt-cardphoto-ai-"+mode);
  const aiOn=!aiSel||aiSel.value!=="off";   // built-in offline AI, no internet
  if(kind==="ocr"){
    // Image to Text inside Image to Print: same any-direction OCR pipeline.
    if(!cardPhoto.ocr){
      statusEl.textContent="Image to Text kosam image upload cheyyi buddie.";
      return false;
    }
    statusEl.textContent="OCR library loading... (first time internet kavali)";
    const Tesseract=await loadTesseract(); // before charging: CDN fail = no charge
    const file=cardPhoto.ocr.file;
    statusEl.textContent="Reading text (OCR): "+file.name+" ...";
    const loaded=await loadImageFile(file); // validate before charging
    let text="";
    try{
      let canvas=imageToCanvas(loaded,3500);
      const rot=(cardPhoto.ocr.rot||0)+(cardPhoto.ocr.fine||0);
      if(rot)canvas=cpRotateCanvas(canvas,rot);
      text=await ocrBestText(Tesseract,canvas,file.name,ocrSelectedLangs("opt-cardphoto-ocr-lang"));
    }finally{URL.revokeObjectURL(loaded.url);}
    if(!text)throw new Error(file.name+": text kanipinchaledu. Clear photo try cheyyi. Points deduct avvaledu.");
    await chargeOne("CARDPHOTO"); // 1 point, only after OCR succeeded
    const box=$("opt-cardphoto-ocr-text");
    if(box){box.value=(box.value.trim()?box.value.trim()+"\n\n":"")+"--- "+file.name+" ---\n"+text;box.focus();}
    if(cardPhoto.ocr.url)URL.revokeObjectURL(cardPhoto.ocr.url);
    cardPhoto.ocr=null;renderCardPhotoPreview("ocr");
    return "Done! Image to Text ready. Text edit chesi TXT/DOC/PDF download cheyyi.";
  }
  const warpSide=async(side,docMode)=>{
    const loaded=await loadImageFile(cardPhoto[side].file);
    try{
      const base=imageToCanvas(loaded,2600);
      if(docMode&&!cardPhoto[side].doc){
        // Card mode lo upload chesi Full Page ki switch ayithe, document
        // detection + auto orientation ippudu cheyyi.
        const det=imageToCanvas(loaded,512);
        cardPhoto[side].quad=aiOn?cpAiDetectOffline(det,{doc:true})
                                 :detectCardQuad(det,{doc:true});
        cardPhoto[side].rot=cpDetectOrientation(det);
        cardPhoto[side].fine=0;cardPhoto[side].doc=true;
      }
      const src=cpRotateCanvas(base,(cardPhoto[side].rot||0)+(cardPhoto[side].fine||0));
      if(docMode)return cpWarpDoc(src,cardPhoto[side],2200);
      let card=cpWarpEnhance(src,cardPhoto[side].quad);
      if(aiOn)card=cpAiEnhanceOffline(card);
      return card;
    }finally{URL.revokeObjectURL(loaded.url);}
  };
  const makeA4Layout=(card,side)=>{
    // Preview A4 layout exact ga render: same x/y/w/h fractions + angle.
    const L=(side&&cardPhoto[side])?cpLayoutInit(side,card.width/card.height):null;
    const orient=L?L.orient:"portrait";
    const portrait=orient==="portrait";
    const a4=document.createElement("canvas");
    a4.width=portrait?2480:3508;a4.height=portrait?3508:2480;
    const ax=a4.getContext("2d");
    ax.fillStyle="white";ax.fillRect(0,0,a4.width,a4.height);
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    if(L&&L.quad){
      // Preview quad exact ga A4 meeda warp render.
      cpDrawWarpedQuad(ax,card,
        L.quad.map(p=>({x:p.x*a4.width,y:p.y*a4.height})),16);
    }else if(L){
      const bw=L.w*a4.width,bh=L.h*a4.height;
      ax.translate((L.x+L.w/2)*a4.width,(L.y+L.h/2)*a4.height);
      ax.rotate((L.angle||0)*Math.PI/180);
      ax.drawImage(card,-bw/2,-bh/2,bw,bh);
    }else{
      const fit=Math.min(a4.width/card.width,a4.height/card.height);
      const dw=Math.round(card.width*fit),dh=Math.round(card.height*fit);
      ax.drawImage(card,Math.round((a4.width-dw)/2),Math.round((a4.height-dh)/2),dw,dh);
    }
    return{a4,portrait};
  };
  const a4PdfPage=async(card,side)=>{
    const{a4,portrait}=makeA4Layout(card,side);
    const blob=await canvasJpegBlob(a4,0.95);
    return{a4,jpeg:new Uint8Array(await blob.arrayBuffer()),
      width:a4.width,height:a4.height,
      pageW:portrait?595.28:841.89,pageH:portrait?841.89:595.28,margin:0};
  };
  if(fullPageMode){
    if(!cardPhoto["full-front"]||!cardPhoto["full-back"]){
      statusEl.textContent="Full Page kosam Front photo + Back photo rendu upload cheyyi buddie.";
      return false;
    }
    statusEl.textContent="Image to Print (Full Page Front+Back): crop + align + enhance chestunnanu...";
    const frontCard=await warpSide("full-front",true);
    const backCard=await warpSide("full-back",true);
    // Front left, Back right — side-by-side, rendu okka single A4
    // page lone (top/bottom kadu). Page Orientation: default Portrait,
    // user select chesthe Landscape. Direct full-image preview lo
    // crop chesina quad eh warp ayyi ikkada vastundi.
    const orientSel=$("opt-cardphoto-full-orient");
    const portrait=!orientSel||orientSel.value!=="landscape";
    const a4=document.createElement("canvas");
    a4.width=portrait?2480:3508;a4.height=portrait?3508:2480;
    const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,a4.width,a4.height);
    ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
    // Left/right margins mundu correct eh: margin 80, gap 80 rendu
    // orientations lo alage. Portrait lo matrame top/bottom enlarge:
    // paina/kinda margin 24, image height +20% previous original nunchi (width marchamu),
    // Landscape alage unchanged. Letters cut avvavu.
    const margin=80,gapHalf=80,marginY=portrait?24:80;
    const boxW=(a4.width-margin*2-gapHalf)/2,boxH=a4.height-marginY*2;
    const drawSide=(card,x0)=>{
      // Half-page box loki fit chesi center chestundi. Portrait lo
      // top/bottom height matrame 20% enlarge, boxH cap tho.
      const s=Math.min(boxW/card.width,boxH/card.height);
      const dw=Math.round(card.width*s);
      let dh=Math.round(card.height*s*(portrait?1.20:1));
      if(dh>boxH)dh=boxH;
      ax.drawImage(card,Math.round(x0+(boxW-dw)/2),
        Math.round(marginY+(boxH-dh)/2),dw,dh);
    };
    drawSide(frontCard,margin);
    drawSide(backCard,margin+boxW+gapHalf);
    const a4Blob=await canvasJpegBlob(a4,0.95);
    const pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
      width:a4.width,height:a4.height,pageW:portrait?595.28:841.89,pageH:portrait?841.89:595.28,margin:0}]);
    await chargeOne("CARDPHOTO"); // 1 point total, only after successful generation
    showOutputPreview(a4Blob,"image_to_print_fullpage_front_back_A4.pdf");
    await downloadBlob(new Blob([pdf],{type:"application/pdf"}),
      "image_to_print_fullpage_front_back_A4.pdf");
    for(const side of ["full-front","full-back"]){
      if(cardPhoto[side]&&cardPhoto[side].url)URL.revokeObjectURL(cardPhoto[side].url);
      cardPhoto[side]=null;renderCardPhotoPreview(side);
    }
    return "Done! Full Page Front + Back side-by-side okka "+(portrait?"Portrait":"Landscape")+" A4 page lo PDF ready.";
  }
  if(singleMode){
    if(!cardPhoto.single){
      statusEl.textContent="Single image upload cheyyi buddie.";
      return false;
    }
    statusEl.textContent="Image to Print (Single): crop + align + enhance chestunnanu...";
    const card=await warpSide("single",true);
    // Single image: A4 preview lo set chesina layout exact ga A4 PDF matrame.
    const singlePage=await a4PdfPage(card,"single");
    const singleBlob=await canvasJpegBlob(singlePage.a4,0.95);
    const a4Pdf=buildImagesPdf([singlePage]);
    await chargeOne("CARDPHOTO"); // 1 point, only after successful generation
    showOutputPreview(singleBlob,"image_to_print_single_A4.pdf");
    await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),
      "image_to_print_single_A4.pdf");
    if(cardPhoto.single.url)URL.revokeObjectURL(cardPhoto.single.url);
    cardPhoto.single=null;renderCardPhotoPreview("single");
    return "Done! Image to Print Single A4 PDF ready.";
  }
  if(!cardPhoto["fb-front"]||!cardPhoto["fb-back"]){
    statusEl.textContent="Front photo + Back photo rendu upload cheyyi buddie.";
    return false;
  }
  statusEl.textContent="Image to Print: crop + align + enhance chestunnanu...";
  const cards={};
  for(const side of ["fb-front","fb-back"])cards[side]=await warpSide(side);
  const W=1600,H=1008;
  const a4=document.createElement("canvas");a4.width=2480;a4.height=3508;
  const ax=a4.getContext("2d");ax.fillStyle="white";ax.fillRect(0,0,2480,3508);
  const cw=1016,ch=638,gapA4=24 /* 86x54mm print, 2mm gap */,cx=(2480-cw*2-gapA4)/2,cy=300;
  ax.imageSmoothingEnabled=true;ax.imageSmoothingQuality="high";
  ax.drawImage(cards["fb-front"],cx,cy,cw,ch);
  ax.drawImage(cards["fb-back"],cx+cw+gapA4,cy,cw,ch);
  ax.strokeStyle="#999";ax.lineWidth=2;
  ax.strokeRect(cx,cy,cw,ch);ax.strokeRect(cx+cw+gapA4,cy,cw,ch);
  const a4Blob=await canvasJpegBlob(a4,0.95);
  const a4Pdf=buildImagesPdf([{jpeg:new Uint8Array(await a4Blob.arrayBuffer()),
    width:a4.width,height:a4.height,pageW:595.28,pageH:841.89,margin:0}]);
  await chargeOne("CARDPHOTO"); // 1 point, only after successful generation
  showOutputPreview(a4Blob,"image_to_print_A4.pdf");
  await downloadBlob(new Blob([a4Pdf],{type:"application/pdf"}),"image_to_print_A4.pdf");
  for(const side of ["fb-front","fb-back"]){
    if(cardPhoto[side]&&cardPhoto[side].url)URL.revokeObjectURL(cardPhoto[side].url);
    cardPhoto[side]=null;renderCardPhotoPreview(side);
  }
  return "Done! Image to Print Front + Back A4 PDF ready.";
}
let qrLibPromise=null;
function loadQrLib(){
  if(window.qrcode)return Promise.resolve(window.qrcode);
  if(!qrLibPromise)qrLibPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
    s.onload=()=>window.qrcode?resolve(window.qrcode):reject(new Error("QR library load avvaledu. Internet check cheyyi. Points deduct avvaledu."));
    s.onerror=()=>{qrLibPromise=null;reject(new Error("QR library load avvaledu. Internet check cheyyi. Points deduct avvaledu."));};
    document.head.appendChild(s);
  });
  return qrLibPromise;
}
async function convertQr(){
  const text=$("opt-qr-text").value.trim(),name=$("opt-qr-name").value.trim(),amt=$("opt-qr-amount").value.trim();
  if(!text){statusEl.textContent="QR kosam Text / UPI ID enter cheyyi";return false;}
  let payload=text;
  if(/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(text)){ // looks like a UPI ID
    payload="upi://pay?pa="+encodeURIComponent(text)+(name?"&pn="+encodeURIComponent(name):"")+
      (amt?"&am="+encodeURIComponent(amt):"")+"&cu=INR";
  }
  const qrcode=await loadQrLib(); // before charging
  const qr=qrcode(0,"M");qr.addData(payload);qr.make();
  const n=qr.getModuleCount(),c=document.createElement("canvas");c.width=c.height=800;
  const cx=c.getContext("2d");cx.fillStyle="white";cx.fillRect(0,0,800,800);cx.fillStyle="black";
  const cell=800/(n+4);
  for(let r=0;r<n;r++)for(let col=0;col<n;col++)
    if(qr.isDark(r,col))cx.fillRect((col+2)*cell,(r+2)*cell,Math.ceil(cell),Math.ceil(cell));
  // white card with title under QR
  const card=document.createElement("canvas");card.width=900;card.height=1020;
  const x=card.getContext("2d");x.fillStyle="white";x.fillRect(0,0,900,1020);
  x.drawImage(c,50,30,800,800);
  x.fillStyle="#222";x.textAlign="center";x.font="bold 40px Arial";
  x.fillText(name||text,450,895);
  x.font="30px Arial";x.fillText(amt?("Rs. "+amt+"  •  Scan & Pay"):"Scan & Pay with any UPI App",450,950);
  const blob=await new Promise(r=>card.toBlob(r,"image/png"));
  await chargeOne("QR");
  $("qrResult").innerHTML='<img src="'+URL.createObjectURL(blob)+'" style="width:220px;max-width:90%;background:white;border-radius:12px">';
  await downloadBlob(blob,"qr-code.png");
  return true;
}
function calcAge(){
  const v=$("opt-age-dob").value;
  if(!v){statusEl.textContent="Date of Birth select cheyyi";return false;}
  const dob=new Date(v+"T00:00:00"),now=new Date();
  if(dob>now){$("ageResult").textContent="DOB future date undi, check cheyyi";return false;}
  let y=now.getFullYear()-dob.getFullYear(),m=now.getMonth()-dob.getMonth(),d=now.getDate()-dob.getDate();
  if(d<0){m--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate();}
  if(m<0){y--;m+=12;}
  const totalDays=Math.floor((now-dob)/86400000);
  $("ageResult").innerHTML="Age: "+y+" years, "+m+" months, "+d+" days<br><span class='small'>Total days: "+totalDays+"</span>";
  statusEl.textContent="Age calculated (Free)";
  return true;
}

// Refresh restore only after explicit Login click/Enter in this tab.
// sessionStorage survives refresh, but tab close clears it, so a new tab/open shows login page.
// Typing/autofill never logs in.
if(hasSessionFlag()){
  api("/api/me").then(d=>{me=d.user;enterApp();}).catch(()=>{clearSessionFlag();});
}
