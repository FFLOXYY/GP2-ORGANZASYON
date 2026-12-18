const SS_BASE="https://gp2-org-default-rtdb.firebaseio.com/gp2ss";
const LOGS_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2logs.json";

function loadAdminLogs(){const box=$("adm-logs-list");if(!box)return;box.innerHTML="Yükleniyor...";fetch(LOGS_URL).then(r=>r.json()).then(d=>{const arr=Object.values(d||{}).filter(Boolean).reverse();box.innerHTML=arr.length?arr.map(x=>`<div class="p-2.5 rounded-xl bg-white/5 flex flex-wrap justify-between gap-2"><div><strong>${esc(x.status)}</strong> · ${esc(x.nick)}</div><div class="text-zinc-400">${esc(x.dev)} · ${esc(x.time)}</div></div>`).join(""):"Henüz kayıt yok.";}).catch(()=>{box.innerHTML="Yüklenemedi.";});}
function clearAdminLogs(btn){if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Temizle";}},3000);return;}fetch(LOGS_URL,{method:"DELETE"}).then(()=>{loadAdminLogs();showToast("Temizlendi!");});}

function compressSS(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>{const img=new Image();img.onload=()=>{const sc=Math.min(1,900/img.width),c=document.createElement("canvas");c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext("2d").drawImage(img,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",0.6));};img.onerror=rej;img.src=e.target.result;};r.onerror=rej;r.readAsDataURL(file);});}
function getImgHash(src){return new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=9;c.height=8;const x=c.getContext("2d");x.drawImage(i,0,0,9,8);const d=x.getImageData(0,0,9,8).data;let h="";for(let y=0;y<8;y++)for(let k=0;k<8;k++){const p=(y*9+k)*4;h+=(d[p]+d[p+1]+d[p+2])>(d[p+4]+d[p+5]+d[p+6])?"1":"0";}res("h"+parseInt(h.slice(0,32),2).toString(36)+parseInt(h.slice(32),2).toString(36));};i.src=src;});}
function zoomSS(src){let z=$("gp2-zoom-modal");if(!z){z=document.createElement("div");z.id="gp2-zoom-modal";z.className="fixed inset-0 z-[70] hidden items-center justify-center bg-black/90 p-3";z.onclick=()=>z.classList.add("hidden");document.body.appendChild(z);}z.innerHTML=`<img src="${src}" class="max-h-[90vh] max-w-full rounded-xl border border-white/20" />`;z.classList.remove("hidden");z.classList.add("flex");}

function openSSModal(evId){
  const ev=state.events.find(e=>e.id===evId);if(!ev)return;
  let m=$("gp2-ss-modal");if(!m){m=document.createElement("div");m.id="gp2-ss-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/85 p-3";document.body.appendChild(m);}
  const ok=canViewPass(ev),mine=findMySlot(ev),defTeam=mine?mine[1].team:"";
  m.innerHTML=`<div class="card max-w-lg w-full max-h-[88vh] overflow-y-auto p-5 relative border-emerald-500/40"><button onclick="$('gp2-ss-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button><div class="text-xs font-bold text-emerald-400 mb-1">📸 MAÇ SONU SS ALANI</div><h3 class="font-display font-bold text-2xl mb-3">${esc(ev.title)}</h3>${ok?`<form onsubmit="uploadMySS(event,'${ev.id}')" class="space-y-2.5 mb-5 p-3.5 rounded-xl bg-white/[0.03] border border-white/10"><input id="ss-team-inp" required value="${esc(defTeam)}" placeholder="Takım Adı *" class="inp uppercase" /><input id="ss-note-inp" placeholder="Maç / Kill Notu" class="inp text-xs" /><input id="ss-file-inp" required type="file" accept="image/*" class="inp text-xs" /><button id="ss-send-btn" type="submit" class="btn bg-emerald-600 text-white w-full py-2.5">📸 SS Yükle</button></form><div class="text-xs font-bold text-zinc-300 mb-2">Kendi Takımının SS'leri</div><div id="my-ss-list" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-400">Yükleniyor...</div>`:`<div class="p-4 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200 mb-3">🔒 Sadece bu turnuvada slotu olan takımlar SS yükleyebilir.</div><form onsubmit="verifyPassIg(event,'${ev.id}',true)" class="space-y-2"><input id="pass-ig-inp" required placeholder="Takım Adı veya Instagram" class="inp text-xs" /><button type="submit" class="btn bg-emerald-600 text-white w-full">Kontrol Et & SS Aç</button></form>`}</div>`;
  m.classList.remove("hidden");m.classList.add("flex");if(ok)loadMySS(ev.id);
}

async function uploadMySS(e,evId){
  e.preventDefault();const f=$("ss-file-inp").files[0];if(!f)return;
  const btn=$("ss-send-btn");btn.disabled=true;btn.textContent="Kontrol ediliyor...";
  try{
    const img=await compressSS(f),hash=await getImgHash(img),team=$("ss-team-inp").value.trim().toUpperCase();
    const dup=await fetch(`${SS_BASE}/_hashes/${hash}.json`).then(r=>r.json()).catch(()=>null);
    if(dup&&!isAdmin){btn.disabled=false;btn.textContent="📸 SS Yükle";return showToast(`🚫 Bu SS daha önce kullanılmış (${dup.team})! Sahte/tekrar SS yasaktır!`);}
    const hrs=Math.round((Date.now()-(f.lastModified||Date.now()))/3600000),oldWarn=hrs>=3?`⏰ Dosya ${hrs} saat öncesinden!`:"";
    const item={team,note:$("ss-note-inp").value.trim(),img,hash,oldWarn,deviceId:getDevId(),ig:getMyIg(),time:new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})};
    await fetch(`${SS_BASE}/_hashes/${hash}.json`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({team,evId,t:item.time})});
    await fetch(`${SS_BASE}/${evId}.json`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)});
    $("ss-file-inp").value="";$("ss-note-inp").value="";showToast("SS gönderildi!");loadMySS(evId);if(isAdmin)renderAdminSS();
  }catch{showToast("Hata, tekrar dene.");}
  btn.disabled=false;btn.textContent="📸 SS Yükle";
}

function loadMySS(evId){fetch(`${SS_BASE}/${evId}.json`).then(r=>r.json()).then(d=>{const box=$("my-ss-list");if(!box)return;const dv=getDevId(),ig=getMyIg(),ev=state.events.find(x=>x.id===evId),mine=ev?findMySlot(ev):null,myT=mine?mine[1].team:"";const items=Object.entries(d||{}).filter(([,v])=>v&&(isAdmin||v.deviceId===dv||(ig&&v.ig===ig)||(myT&&v.team===myT)));box.innerHTML=items.length?items.map(([k,v])=>`<div class="card p-2 space-y-1.5"><img src="${v.img}" onclick="zoomSS(this.src)" class="w-full h-36 object-cover rounded-lg cursor-pointer" /><div class="flex justify-between items-center px-1"><div><div class="font-bold text-white">${esc(v.team)}</div><div class="text-[10px] text-zinc-400">${esc(v.note||"")} · ${esc(v.time||"")}</div></div><button onclick="deleteSS('${evId}','${k}',false,'${esc(v.hash||"")}')" class="text-red-400 font-bold text-[11px]">Sil</button></div></div>`).join(""):"Henüz SS yok.";}).catch(()=>{});}
function deleteSS(evId,key,fromAdm,hash){if(hash)fetch(`${SS_BASE}/_hashes/${hash}.json`,{method:"DELETE"}).catch(()=>{});fetch(`${SS_BASE}/${evId}/${key}.json`,{method:"DELETE"}).then(()=>{showToast("Silindi.");if(fromAdm)renderAdminSS();else loadMySS(evId);});}

async function ocrReadSS(key){
  const imgEl=$("ss-img-"+key),btn=$("ss-ocr-"+key),emuEl=$("ss-emu-"+key);if(!imgEl||!btn)return;
  btn.disabled=true;btn.textContent="AI İnceliyor...";
  try{
    const res=await fetch("/api/ocr",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({img:imgEl.src})});
    const d=await res.json();
    if(!res.ok||!d.ok){showToast(d.error||"AI okuyamadı!");}
    else{
      $("ss-r-"+key).value=d.rank;$("ss-k-"+key).value=d.kills;
      if(emuEl){emuEl.className=`text-[10px] p-1.5 rounded space-y-0.5 ${(d.emu||d.fake)?"bg-red-600/25 text-red-200":"bg-emerald-500/15 text-emerald-300"}`;emuEl.innerHTML=`<div><strong>${d.fake?"🚨 SAHTE ŞÜPHESİ: "+esc(d.fakeNote):"✅ Doğal SS"}</strong> · ${d.emu?"⚠️ "+esc(d.emuNote):"📱 Mobil"}</div><div class="text-zinc-300">👥 ${esc(d.players)} · 🗺️ ${esc(d.mapInfo)}</div>`;}
      showToast(`🤖 AI Okudu: #${d.rank} · ${d.kills} Kill`);
    }
  }catch{showToast("Bağlantı hatası!");}
  btn.disabled=false;btn.textContent="🤖 AI Oku";
}

function addSSScore(evId,team,key){if(!needP("canResult"))return;const e=state.events.find(x=>x.id===evId),r=parseInt($("ss-r-"+key).value,10),k=parseInt($("ss-k-"+key).value,10)||0;if(!e||isNaN(r))return showToast("Sıra girin!");const p=PLACEMENT_POINTS[r]||0,w=r===1?1:0,ex=e.results.find(x=>x.team===team);if(ex){ex.matches++;ex.wwcd+=w;ex.kills+=k;ex.placement+=p;}else e.results.push({team,matches:1,wwcd:w,kills:k,placement:p});e.status="completed";e.type="completed";saveState();refreshAll();showToast(`${team}: +${p+k} Puan!`);}

function renderAdminSS(){
  if(!needP("canSS")){if($("adm-ss-list"))$("adm-ss-list").innerHTML="🔒 Yetkiniz kısıtlı.";return;}
  const sel=$("adm-ss-event-select");if(!sel)return;const evId=sel.value||state.events[0]?.id;if(!evId)return;
  const box=$("adm-ss-list");box.innerHTML="Yükleniyor...";
  fetch(`${SS_BASE}/${evId}.json`).then(r=>r.json()).then(d=>{
    const grp={};Object.entries(d||{}).forEach(([k,v])=>{if(!v)return;const t=(v.team||"TAKIM").toUpperCase();(grp[t]=grp[t]||[]).push({k,...v});});
    const teams=Object.keys(grp);if(!teams.length){box.innerHTML="SS yok.";return;}
    box.innerHTML=teams.map(t=>`<div class="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3"><div class="flex justify-between border-b border-white/10 pb-2"><div class="font-display font-bold text-xl text-amber-400">🛡️ ${esc(t)}</div><span class="text-xs font-bold text-emerald-300">${grp[t].length} SS</span></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${grp[t].map(v=>`<div class="card p-2.5 space-y-2"><img id="ss-img-${v.k}" src="${v.img}" onclick="zoomSS(this.src)" class="w-full h-40 object-cover rounded-lg cursor-pointer" /><div class="flex justify-between items-center text-xs"><div><strong class="block">${esc(v.team)}</strong><span class="text-[10px] text-zinc-400">${esc(v.note||"")} · ${esc(v.time||"")}</span></div><button onclick="deleteSS('${evId}','${v.k}',true,'${esc(v.hash||"")}')" class="text-red-400 font-bold">Sil</button></div>${v.oldWarn?`<div class="text-[10px] font-bold text-orange-300 bg-orange-500/15 px-2 py-1 rounded">${esc(v.oldWarn)}</div>`:""}<div id="ss-emu-${v.k}" class="text-[10px]"></div><div class="flex gap-1 pt-1 border-t border-white/10"><button id="ss-ocr-${v.k}" onclick="ocrReadSS('${v.k}')" class="px-2 py-1 rounded bg-purple-600/30 text-purple-200 text-[10px] font-bold">🤖 AI Oku</button><input id="ss-r-${v.k}" type="number" min="1" max="25" placeholder="Sıra" class="inp !py-1 !px-1.5 text-[11px] !w-14" /><input id="ss-k-${v.k}" type="number" min="0" placeholder="Kill" class="inp !py-1 !px-1.5 text-[11px] !w-14" /><button onclick="addSSScore('${evId}','${esc(v.team)}','${v.k}')" class="px-2 py-1 rounded bg-amber-500 text-black text-[10px] font-bold">+Ekle</button></div></div>`).join("")}</div></div>`).join("");
  }).catch(()=>{box.innerHTML="Hata.";});
}
if(isAdmin){renderAdminSS();}
