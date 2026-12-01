const SS_BASE="https://gp2-org-default-rtdb.firebaseio.com/gp2ss";

function compressSS(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=e=>{
      const img=new Image();
      img.onload=()=>{
        const sc=Math.min(1,900/img.width),c=document.createElement("canvas");
        c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        res(c.toDataURL("image/jpeg",0.6));
      };img.onerror=rej;img.src=e.target.result;
    };r.onerror=rej;r.readAsDataURL(file);
  });
}

function zoomSS(src){
  let z=$("gp2-zoom-modal");
  if(!z){z=document.createElement("div");z.id="gp2-zoom-modal";z.className="fixed inset-0 z-[70] hidden items-center justify-center bg-black/90 p-3";z.onclick=()=>z.classList.add("hidden");document.body.appendChild(z);}
  z.innerHTML=`<img src="${src}" class="max-h-[90vh] max-w-full rounded-xl border border-white/20" />`;
  z.classList.remove("hidden");z.classList.add("flex");
}

function openSSModal(evId){
  const ev=state.events.find(e=>e.id===evId);if(!ev)return;
  let m=$("gp2-ss-modal");
  if(!m){m=document.createElement("div");m.id="gp2-ss-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/85 p-3";document.body.appendChild(m);}
  const ok=typeof canViewPass==="function"?canViewPass(ev):isAdmin;
  const mine=findMySlot(ev),defTeam=mine?mine[1].team:"";
  m.innerHTML=`<div class="card max-w-lg w-full max-h-[88vh] overflow-y-auto p-5 relative border-emerald-500/40">
    <button onclick="$('gp2-ss-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button>
    <div class="text-xs font-bold text-emerald-400 mb-1">📸 MAÇ SONU SS ALANI</div>
    <h3 class="font-display font-bold text-2xl mb-3">${esc(ev.title)}</h3>
    ${ok?`<form onsubmit="uploadMySS(event,'${ev.id}')" class="space-y-2.5 mb-5 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
      <input id="ss-team-inp" required value="${esc(defTeam)}" placeholder="Takım Adı (SS altında yazacak) *" class="inp uppercase" />
      <input id="ss-note-inp" placeholder="Maç / Kill Notu (Örn: 1. Maç - 14 Kill)" class="inp text-xs" />
      <input id="ss-file-inp" required type="file" accept="image/*" class="inp text-xs" />
      <button id="ss-send-btn" type="submit" class="btn bg-emerald-600 text-white w-full py-2.5">📸 SS Yükle</button>
    </form>
    <div class="text-xs font-bold text-zinc-300 mb-2">Kendi Takımının SS'leri</div>
    <div id="my-ss-list" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-400">Yükleniyor...</div>`
    :`<div class="p-4 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200">${!currentUser?"🔒 SS yüklemek için önce Giriş Yap sekmesinden giriş yap!":"⏳ Sadece bu turnuvada onaylı/slotlu takımlar SS yükleyebilir."}</div>${!currentUser?`<button onclick="$('gp2-ss-modal').classList.add('hidden');switchMainTab('giris')" class="btn bg-red-600 text-white w-full mt-3">Giriş Yap</button>`:""}`}
  </div>`;
  m.classList.remove("hidden");m.classList.add("flex");
  if(ok)loadMySS(ev.id);
}

async function uploadMySS(e,evId){
  e.preventDefault();
  const f=$("ss-file-inp").files[0];if(!f)return;
  const btn=$("ss-send-btn");btn.disabled=true;btn.textContent="Yükleniyor...";
  try{
    const img=await compressSS(f);
    const item={team:$("ss-team-inp").value.trim().toUpperCase(),note:$("ss-note-inp").value.trim(),img,owner:currentUser?currentUser.nick:"Admin",time:new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})};
    await fetch(`${SS_BASE}/${evId}.json`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)});
    $("ss-file-inp").value="";$("ss-note-inp").value="";showToast("SS başarıyla gönderildi!");
    loadMySS(evId);if(isAdmin)renderAdminSS();
  }catch{showToast("SS yüklenemedi, tekrar dene.");}
  btn.disabled=false;btn.textContent="📸 SS Yükle";
}

function loadMySS(evId){
  fetch(`${SS_BASE}/${evId}.json`).then(r=>r.json()).then(d=>{
    const box=$("my-ss-list");if(!box)return;
    const un=(currentUser?.nick||"").toLowerCase();
    const myT=state.teams.filter(t=>(t.owner||"").toLowerCase()===un||(t.captain||"").toLowerCase()===un).map(t=>t.name.toUpperCase());
    const ev=state.events.find(x=>x.id===evId),mine=ev?findMySlot(ev):null;if(mine)myT.push(mine[1].team);
    const items=Object.entries(d||{}).filter(([,v])=>v&&(isAdmin||(v.owner||"").toLowerCase()===un||myT.includes(v.team)));
    box.innerHTML=items.length?items.map(([k,v])=>`<div class="card p-2 space-y-1.5"><img src="${v.img}" onclick="zoomSS(this.src)" class="w-full h-36 object-cover rounded-lg cursor-pointer" /><div class="flex justify-between items-center px-1"><div><div class="font-bold text-white">${esc(v.team)}</div><div class="text-[10px] text-zinc-400">${esc(v.note||"")} · ${esc(v.time||"")}</div></div><button onclick="deleteSS('${evId}','${k}',false)" class="text-red-400 font-bold text-[11px]">Sil</button></div></div>`).join(""):"Henüz SS göndermedin.";
  }).catch(()=>{});
}

function deleteSS(evId,key,fromAdm){
  fetch(`${SS_BASE}/${evId}/${key}.json`,{method:"DELETE"}).then(()=>{showToast("SS silindi.");if(fromAdm)renderAdminSS();else loadMySS(evId);});
}

function renderAdminSS(){
  const sel=$("adm-ss-event-select");if(!sel)return;
  const evId=sel.value||state.events[0]?.id;if(!evId)return;
  const box=$("adm-ss-list");box.innerHTML=`<p class="text-xs text-zinc-400">SS'ler yükleniyor...</p>`;
  fetch(`${SS_BASE}/${evId}.json`).then(r=>r.json()).then(d=>{
    const grp={};
    Object.entries(d||{}).forEach(([k,v])=>{if(!v)return;const t=(v.team||"BİLİNMEYEN").toUpperCase();(grp[t]=grp[t]||[]).push({k,...v});});
    const teams=Object.keys(grp);
    if(!teams.length){box.innerHTML=`<p class="text-xs text-zinc-500">Bu turnuvada henüz gönderilmiş SS yok.</p>`;return;}
    box.innerHTML=teams.map(t=>`
      <div class="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
        <div class="flex items-center justify-between border-b border-white/10 pb-2">
          <div class="font-display font-bold text-xl text-amber-400">🛡️ ${esc(t)}</div>
          <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold">${grp[t].length} SS</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${grp[t].map(v=>`<div class="card p-2 space-y-1.5"><img src="${v.img}" onclick="zoomSS(this.src)" class="w-full h-44 object-cover rounded-lg cursor-pointer" /><div class="flex justify-between items-center px-1 text-xs"><div><strong class="text-white block">${esc(v.team)}</strong><span class="text-[10px] text-zinc-400">${esc(v.note||"")} · ${esc(v.time||"")}</span></div><button onclick="deleteSS('${evId}','${v.k}',true)" class="px-2 py-1 rounded bg-red-600/25 text-red-300 font-bold text-[11px]">Sil</button></div></div>`).join("")}
        </div>
      </div>`).join("");
  }).catch(()=>{box.innerHTML=`<p class="text-xs text-red-400">SS'ler yüklenemedi.</p>`;});
}

if(isAdmin)renderAdminSS();
