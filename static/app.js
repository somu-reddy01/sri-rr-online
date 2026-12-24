const MODES=[["DL","Convert DL"],["RC","Convert RC"],["RC2","RC Side by Side"],["RC3","RC Single Page Type"],["ABHA","Convert ABHA"],["VOTER","Convert Voter"],
["IMG_TEXT","Image to Text"],["IMG_PDF","Image to PDF"],["PDF_DOC","PDF to Document"]];
const MODE_HINTS={IMG_TEXT:"JPG/PNG image • English + Telugu OCR • 1 point / image",
IMG_PDF:"Many images = 1 PDF • 1 point / image",PDF_DOC:"PDF → Word .doc + .txt • 1 point / PDF"};
const IMAGE_MODES=new Set(["IMG_TEXT","IMG_PDF"]);
const queues={DL:[],RC:[],RC2:[],RC3:[],ABHA:[],VOTER:[],IMG_TEXT:[],IMG_PDF:[],PDF_DOC:[]};
let me=null,pendingMode="DL",pendingReplace=true,busy=false;
const $=id=>document.getElementById(id);
const fileInput=$("f"),statusEl=$("s");

$("converters").innerHTML=MODES.map(([m,label])=>
 `<div><button class="btn choose" onclick="pick('${m}',true)">Choose File</button>`+
 `<button class="btn add" onclick="pick('${m}',false)">Add File</button><br>`+
 `<button class="btn convert" onclick="convertOne('${m}')">${label}</button>`+
 (MODE_HINTS[m]?`<div class="small">${MODE_HINTS[m]}</div>`:"")+
 `<div id="list-${m}"></div></div>`).join("");

async function api(path,body){
  const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json"},
    body:body?JSON.stringify(body):undefined});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(data.error||("Error "+r.status)),{data,status:r.status});
  return data;
}
function showPoints(p){$("pts").textContent=p;
  $("low").style.display=(me&&me.role==="retailer"&&p<=10)?"block":"none";}
async function login(){
  try{const d=await api("/api/login",{username:$("username").value.trim(),password:$("password").value});
    me=d.user;enterApp();
  }catch(e){$("loginError").textContent=e.message;}
}
async function logout(){await api("/api/logout",{}).catch(()=>{});location.reload();}
function enterApp(){
  $("loginBox").style.display="none";$("appBox").style.display="block";
  $("who").textContent=me.name||me.username;showPoints(me.points);
  if(me.role==="admin"){$("adminBox").style.display="block";loadAdmin();}
}
function togglePw(id,btn){
  const inp=$(id);if(!inp)return;
  const show=inp.type==="password";
  inp.type=show?"text":"password";
  if(btn){btn.textContent=show?"🙈 Hide":"👁 Show";
    btn.setAttribute("aria-label",(show?"Hide ":"Show ")+"password");}
  inp.focus();
}
function toggleQR(){const q=$("qrBox");q.style.display=q.style.display==="none"?"block":"none";}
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
function pick(mode,replace){pendingMode=mode;pendingReplace=replace;fileInput.value="";
  fileInput.accept=IMAGE_MODES.has(mode)?"image/*":".pdf,application/pdf";fileInput.click();}
fileInput.addEventListener("change",()=>{
  const wantImage=IMAGE_MODES.has(pendingMode);
  const files=[...fileInput.files].filter(x=>wantImage
    ?(x.type.startsWith("image/")||/\.(jpe?g|png|webp|bmp|gif)$/i.test(x.name))
    :(/\.pdf$/i.test(x.name)||x.type==="application/pdf"));
  if(pendingReplace)queues[pendingMode]=files;else queues[pendingMode].push(...files);
  fileInput.value="";renderLists();
  statusEl.textContent=files.length?pendingMode+": "+queues[pendingMode].length+" file(s) ready"
    :(wantImage?"No image selected":"No PDF selected");
});
function renderLists(){for(const [m] of MODES)$("list-"+m).innerHTML=queues[m].map(x=>esc(x.name)).join("<br>");}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function downloadCanvas(canvas,name){
  const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",0.98));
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
async function convertImageToText(){
  const files=[...queues.IMG_TEXT];
  if(!files.length){statusEl.textContent="Choose File first for Image to Text";return false;}
  statusEl.textContent="OCR library loading... (first time internet kavali)";
  const Tesseract=await loadTesseract(); // load BEFORE charging: CDN fail = no charge
  for(const file of files){
    statusEl.textContent="Reading text (OCR): "+file.name+" ...";
    const loaded=await loadImageFile(file); // validate image before charging
    let text="";
    try{
      const canvas=imageToCanvas(loaded,3500);
      const result=await Tesseract.recognize(canvas,"eng+tel",{logger:m=>{
        if(m.status==="recognizing text")
          statusEl.textContent="Reading text (OCR): "+file.name+" "+Math.round((m.progress||0)*100)+"%";
      }});
      text=(result.data.text||"").trim();
    }finally{URL.revokeObjectURL(loaded.url);}
    if(!text)throw new Error(file.name+": text kanipinchaledu. Clear, straight photo try cheyyi. Points deduct avvaledu.");
    await chargeOne("IMG_TEXT"); // charge only after OCR succeeded, before delivering text
    $("ocrBox").style.display="block";
    $("ocrText").value=($("ocrText").value?$("ocrText").value+"\n\n":"")+"--- "+file.name+" ---\n"+text;
    await downloadBlob(new Blob([text+"\n"],{type:"text/plain;charset=utf-8"}),baseName(file.name)+".txt");
    queues.IMG_TEXT=queues.IMG_TEXT.filter(x=>x!==file);renderLists();
  }
  return true;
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
    const pageW=landscape?841.89:595.28,pageH=landscape?595.28:841.89,margin=36;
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
async function convertPdfToDocument(){
  const files=[...queues.PDF_DOC];
  if(!files.length){statusEl.textContent="Choose File first for PDF to Document";return false;}
  for(const file of files){
    statusEl.textContent="Converting PDF to Document: "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate before charging
    const pageTexts=[];
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i);
      const tc=await page.getTextContent();
      pageTexts.push(pdfPageText(tc.items));
    }
    if(pdf.destroy)await pdf.destroy();
    const fullText=pageTexts.join("\n\n").trim();
    if(fullText.length<10){
      queues.PDF_DOC=queues.PDF_DOC.filter(x=>x!==file);renderLists();
      statusEl.textContent=file.name+": ee PDF lo text ledu (scanned PDF). Page ni image ga chesi Image to Text (OCR) try cheyyi. Points deduct avvaledu.";
      continue;
    }
    await chargeOne("PDF_DOC"); // 1 point per PDF, after text extracted
    const base=baseName(file.name);
    const txt=pageTexts.map((t,i)=>"--- Page "+(i+1)+" ---\n"+t).join("\n\n")+"\n";
    const docHtml="<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
      "xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'>"+
      "<title>"+esc(base)+"</title><style>body{font-family:Calibri,Arial;font-size:12pt;line-height:1.5}"+
      ".pagebreak{page-break-before:always}</style></head><body>"+
      pageTexts.map((t,i)=>(i?'<div class="pagebreak"></div>':"")+
        "<p>"+esc(t).replace(/\n/g,"<br>")+"</p>").join("")+"</body></html>";
    await downloadBlob(new Blob(["\ufeff"+docHtml],{type:"application/msword"}),base+".doc");
    await downloadBlob(new Blob([txt],{type:"text/plain;charset=utf-8"}),base+".txt");
    queues.PDF_DOC=queues.PDF_DOC.filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertMode(mode){
  if(mode==="IMG_TEXT")return convertImageToText();
  if(mode==="IMG_PDF")return convertImageToPdf();
  if(mode==="PDF_DOC")return convertPdfToDocument();
  const files=[...queues[mode]];
  if(!files.length){statusEl.textContent="Choose File first for "+mode;return false;}
  for(const file of files){
    statusEl.textContent="Converting "+mode+": "+file.name+" ...";
    const data=await file.arrayBuffer();
    const pdf=await pdfjsLib.getDocument({data}).promise; // validate PDF before charging
    await chargeOne(mode); // 1 point per document; throws if balance is 0
    let parts=[];
    if(mode==="DL"||mode==="RC"){
      const pages=Math.min(2,pdf.numPages);
      for(let i=1;i<=pages;i++){
        const c=await renderPage(pdf,i,6);
        parts.push(trimWhite(c,(mode==="RC"&&i===2)?20:0));
      }
    }else{
      const c=await renderPage(pdf,1,4);let coords;
      if(mode==="RC2")coords=[[0,0,c.width*0.215,c.height*0.19],[c.width*0.498,0,c.width*0.715,c.height*0.19]];
      else if(mode==="RC3")coords=[[c.width*0.115,c.height*0.091,c.width*0.876,c.height*0.452],[c.width*0.115,c.height*0.482,c.width*0.876,c.height*0.843]];
      else if(mode==="ABHA")coords=[[c.width*0.02,c.height*0.02,c.width*0.98,c.height*0.49],[c.width*0.02,c.height*0.51,c.width*0.98,c.height*0.98]];
      else coords=[[c.width*0.05,c.height*0.11,c.width*0.47,c.height*0.30],[c.width*0.545,c.height*0.11,c.width*0.965,c.height*0.30]];
      parts=coords.map(b=>cropCanvas(c,b[0],b[1],b[2],b[3]));
    }
    const base=file.name.replace(/\.pdf$/i,"");
    for(let i=0;i<parts.length;i++)
      await downloadCanvas(toCard(parts[i]),base+(i===0?"_front.jpg":"_back.jpg"));
    if(pdf.destroy)await pdf.destroy();
    queues[mode]=queues[mode].filter(x=>x!==file);renderLists();
  }
  return true;
}
async function convertOne(mode){
  if(busy)return;busy=true;
  try{const ok=await convertMode(mode);if(ok)statusEl.textContent="Done! "+mode;}
  catch(e){console.error(e);statusEl.textContent=e.message;if(e.status===402)alert(e.message);}
  busy=false;
}
async function convertAll(){
  if(busy)return;
  if(!MODES.some(([m])=>queues[m].length)){statusEl.textContent="Choose File first";alert("Choose File first");return;}
  busy=true;
  try{for(const [m] of MODES){if(queues[m].length)await convertMode(m);}statusEl.textContent="Done! All conversions";}
  catch(e){console.error(e);statusEl.textContent=e.message;if(e.status===402)alert(e.message);}
  busy=false;
}
// restore session
api("/api/me").then(d=>{me=d.user;enterApp();}).catch(()=>{});
