function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});}

async function downloadSlotPNG(){
  const ev=state.events.find(e=>e.id===$("slot-event-select").value)||state.events[0];if(!ev)return;
  showToast("Slot görseli hazırlanıyor...");
  try{
    const img=await loadImg("IMG_20261216_173341_729.jpg"),c=$("export-canvas"),ctx=c.getContext("2d");
    const W=c.width=img.naturalWidth,H=c.height=img.naturalHeight;ctx.drawImage(img,0,0,W,H);
    const cols=[0.137,0.325,0.507,0.687,0.867],rows=[0.442,0.526,0.608,0.690,0.771];
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=`800 ${Math.round(W*0.0165)}px Inter,sans-serif`;
    for(let i=1;i<=25;i++){const x=cols[(i-1)%5]*W,y=rows[Math.floor((i-1)/5)]*W,sl=ev.slots[i];ctx.fillStyle=sl?.reserved?"#b45309":(sl?"#111827":"#9ca3af");ctx.fillText(sl?(sl.reserved?`#${i} REZERVE`:`#${i} ${sl.team}`):`#${i} BOŞ`,x,y,W*0.132);}
    const a=document.createElement("a");a.download=`GP2-Slot-${ev.id}.png`;a.href=c.toDataURL("image/png");a.click();
  }catch{showToast("Slot şablon resmi yüklenemedi!");}
}

async function downloadResultPNG(){
  const ev=state.events.find(e=>e.id===$("result-event-select").value)||state.events[0];
  if(!ev||!ev.results.length)return showToast("Result yok.");
  showToast("Result görseli hazırlanıyor...");
  try{
    const img=await loadImg("IMG_20261216_173359_529.jpg"),c=$("export-canvas"),ctx=c.getContext("2d");
    const W=c.width=img.naturalWidth,H=c.height=img.naturalHeight;ctx.drawImage(img,0,0,W,H);
    const s=[...ev.results].map(r=>({...r,total:r.kills+r.placement})).sort((a,b)=>b.total-a.total||b.wwcd-a.wwcd).slice(0,8);
    ctx.textBaseline="middle";
    s.forEach((r,i)=>{const y=(0.456+i*0.0512)*H;ctx.font=`800 ${Math.round(W*0.017)}px Inter,sans-serif`;ctx.textAlign="left";ctx.fillStyle=i===0?"#FFD700":"#ffffff";ctx.fillText(r.team,0.238*W,y,0.34*W);ctx.textAlign="center";ctx.fillStyle="#e4e4e7";ctx.fillText(String(r.matches),0.643*W,y);ctx.fillStyle="#fbbf24";ctx.fillText(`${r.wwcd} - ${r.kills}`,0.742*W,y);ctx.fillStyle="#FFD700";ctx.fillText(String(r.total),0.840*W,y);});
    const a=document.createElement("a");a.download=`GP2-Result-${ev.id}.png`;a.href=c.toDataURL("image/png");a.click();
  }catch{showToast("Result şablon resmi yüklenemedi!");}
}

async function downloadMVPPNG(idx=0){
  const m=(state.mvps||[])[idx];if(!m)return showToast("MVP bulunamadı!");
  showToast("MVP görseli hazırlanıyor...");
  try{
    const img=await loadImg("IMG_20261216_173344_080.jpg"),c=$("export-canvas"),ctx=c.getContext("2d");
    const W=c.width=img.naturalWidth,H=c.height=img.naturalHeight;ctx.drawImage(img,0,0,W,H);
    try{const pImg=await loadImg(m.photo||"IMG-20261204-WA0000.jpg"),fx=0.068*W,fy=0.415*H,fw=0.210*W,fh=0.353*H,sc=Math.max(fw/pImg.width,fh/pImg.height);ctx.save();ctx.beginPath();ctx.rect(fx,fy,fw,fh);ctx.clip();ctx.drawImage(pImg,fx+(fw-pImg.width*sc)/2,fy+(fh-pImg.height*sc)/2,pImg.width*sc,pImg.height*sc);ctx.restore();}catch{}
    ctx.fillStyle="rgba(10,12,14,0.94)";ctx.fillRect(0.31*W,0.793*H,0.38*W,0.056*H);
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#FFD700";ctx.font=`900 ${Math.round(W*0.022)}px Inter,sans-serif`;
    ctx.fillText(`${m.name}${m.team?" · "+m.team:""}`,0.500*W,0.822*H,0.36*W);
    [["K/D",m.kd||"-",0.544],["KILLS",m.kills||"-",0.635],["ADR",m.adr||"-",0.725],["RATING",m.rating||"-",0.822]].forEach(([lbl,val,yf])=>{const y=yf*H;ctx.fillStyle="rgba(10,12,14,0.92)";ctx.fillRect(0.745*W,y-0.024*H,0.195*W,0.048*H);ctx.font=`800 ${Math.round(W*0.013)}px Inter,sans-serif`;ctx.textAlign="left";ctx.fillStyle="#d4d4d8";ctx.fillText(lbl,0.758*W,y);ctx.textAlign="right";ctx.fillStyle="#FFD700";ctx.fillText(String(val),0.930*W,y);});
    const a=document.createElement("a");a.download=`GP2-MVP-${m.saat||"1"}.png`;a.href=c.toDataURL("image/png");a.click();
  }catch{showToast("MVP şablon resmi yüklenemedi!");}
}

async function adminSaveMVP(){
  if(!needP("canResult"))return;const name=$("mvp-name").value.trim().toUpperCase(),saat=$("mvp-saat").value.trim();if(!name)return showToast("Oyuncu adı yaz!");
  let photo="";const f=$("mvp-photo").files[0];if(f)photo=await compressSS(f);
  state.mvps=state.mvps||[];state.mvps.unshift({saat:saat||"SCRİM",name,team:$("mvp-team").value.trim().toUpperCase(),kd:$("mvp-kd").value.trim(),kills:$("mvp-kills").value.trim(),adr:$("mvp-adr").value.trim(),rating:$("mvp-rating").value.trim(),photo});
  ["mvp-saat","mvp-name","mvp-team","mvp-kd","mvp-kills","mvp-adr","mvp-rating","mvp-photo"].forEach(id=>{if($(id))$(id).value="";});
  saveState();refreshAll();showToast("MVP eklendi!");
}
function adminDeleteMVP(idx){if(!needP("canResult"))return;state.mvps=(state.mvps||[]).filter((_,i)=>i!==idx);delete state.mvp;saveState();refreshAll();showToast("MVP silindi!");}
function renderAdminMVP(){const b=$("adm-mvp-list");if(!b)return;const arr=state.mvps||[];b.innerHTML=arr.length?arr.map((m,i)=>`<div class="p-2.5 rounded-xl bg-white/5 flex justify-between items-center text-xs"><span>👑 <strong>${esc(m.saat||"SCRİM")} MVP OYUNCUSU</strong> · ${esc(m.name)} (${esc(m.team||"-")})</span><button onclick="adminDeleteMVP(${i})" class="px-2 py-1 rounded bg-red-600/30 text-red-300 font-bold">Sil</button></div>`).join(""):"Henüz MVP yok.";}

function renderMVPBanner(){
  const box=$("mvp-public-box");if(!box)return;const arr=state.mvps||[];
  if(!arr.length){box.innerHTML="";return;}
  box.innerHTML=`<div class="space-y-3">${arr.map((m,i)=>`<div class="card p-5 border-amber-500/40 bg-gradient-to-r from-amber-500/15 to-transparent flex flex-wrap items-center justify-between gap-4">
    <div class="flex items-center gap-3"><img src="${esc(m.photo||"IMG-20261204-WA0000.jpg")}" class="w-14 h-14 rounded-xl object-cover border border-amber-400/50" /><div><div class="text-[11px] font-bold text-amber-300">👑 ${esc(m.saat||"SCRİM")} MVP OYUNCUSU</div><div class="font-display font-bold text-2xl">${esc(m.name)} <span class="text-sm text-zinc-400">${esc(m.team||"")}</span></div><div class="text-xs text-zinc-300">K/D: <strong>${esc(m.kd||"-")}</strong> · Kills: <strong>${esc(m.kills||"-")}</strong> · ADR: <strong>${esc(m.adr||"-")}</strong> · Rating: <strong class="text-amber-400">${esc(m.rating||"-")}</strong></div></div></div>
    <div class="flex gap-2"><button onclick="downloadMVPPNG(${i})" class="btn bg-amber-500 text-black">MVP PNG</button>${isAdmin?`<button onclick="adminDeleteMVP(${i})" class="btn bg-red-600/30 text-red-300">Sil</button>`:""}</div>
  </div>`).join("")}</div>`;
}
if(typeof refreshAll==="function"){const _oldRef=refreshAll;refreshAll=()=>{_oldRef();renderMVPBanner();if(isAdmin)renderAdminMVP();};}
renderMVPBanner();if(isAdmin)renderAdminMVP();
// SON-SABLON
