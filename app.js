const MODES=[["DL","Convert DL"],["RC","Convert RC"],["RC2","RC Side by Side"],["RC3","RC Single Page Type"],["ABHA","Convert ABHA"],["VOTER","Convert Voter"]];
const queues={DL:[],RC:[],RC2:[],RC3:[],ABHA:[],VOTER:[]};
let me=null,pendingMode="DL",pendingReplace=true,busy=false;
const $=id=>document.getElementById(id);
const fileInput=$("f"),statusEl=$("s");

$("converters").innerHTML=MODES.map(([m,label])=>
 `<div><button class="btn choose" onclick="pick('${m}',true)">Choose File</button>`+
 `<button class="btn add" onclick="pick('${m}',false)">Add File</button><br>`+
 `<button class="btn convert" onclick="convertOne('${m}')">${label}</button>`+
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
function pick(mode,replace){pendingMode=mode;pendingReplace=replace;fileInput.value="";fileInput.click();}
fileInput.addEventListener("change",()=>{
  const files=[...fileInput.files].filter(x=>/\.pdf$/i.test(x.name)||x.type==="application/pdf");
  if(pendingReplace)queues[pendingMode]=files;else queues[pendingMode].push(...files);
  fileInput.value="";renderLists();
  statusEl.textContent=files.length?pendingMode+": "+queues[pendingMode].length+" file(s) ready":"No PDF selected";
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
async function convertMode(mode){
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
