$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`
  <div class="card p-4 border-purple-500/40 space-y-2.5">
    <div class="text-xs font-bold text-purple-300">🤖 AI İLE TEK CÜMLEYLE SCRİM & DUYURU OLUŞTUR</div>
    <div class="flex gap-2"><input id="ai-scrim-inp" placeholder="Örn: Bu akşam 22:00'de 2000 TL Rondo scrim aç" class="inp text-xs flex-1" /><button id="ai-scrim-btn" onclick="runAIScrim()" class="btn bg-purple-600 text-white">Oluştur</button></div>
    <div id="ai-scrim-out" class="hidden p-3 rounded-xl bg-white/5 text-xs space-y-2"></div>
  </div>`);

$("adm-sub-result")?.insertAdjacentHTML("beforeend",`
  <div class="card p-4 border-purple-500/40 space-y-2.5">
    <div class="flex justify-between items-center"><span class="text-xs font-bold text-purple-300">🏅 AI ŞAMPİYON & MVP ÖZETİ YAZ</span><button id="ai-recap-btn" onclick="runAIRecap()" class="btn bg-purple-600 text-white">Özet Yaz</button></div>
    <div id="ai-recap-out" class="hidden p-3 rounded-xl bg-white/5 text-xs space-y-2"></div>
  </div>`);

async function runAIScrim(){
  if(!needP("canEvents"))return;const txt=$("ai-scrim-inp").value.trim();if(!txt)return showToast("Bir talimat yaz!");
  const btn=$("ai-scrim-btn");btn.disabled=true;btn.textContent="Hazırlıyor...";
  try{
    const r=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"scrim",text:txt})});
    const d=await r.json();
    if(!r.ok||!d.ok||!d.data)return showToast(d.error||"AI oluşturamadı!");
    const x=d.data;
    state.events.unshift({id:"gp2-"+Date.now(),title:x.title||"GP2 SCRIM",type:x.type==="tournament"?"tournament":"scrim",status:"open",map:x.map||"RONDO",prize:x.prize||"Ücretsiz",date:x.dateISO?new Date(x.dateISO).toISOString():new Date(Date.now()+3600000*3).toISOString(),maxTeams:25,roomId:"",roomPass:"",slots:{},results:[]});
    saveState();refreshAll();$("ai-scrim-inp").value="";
    const out=$("ai-scrim-out");out.classList.remove("hidden");
    out.innerHTML=`<div class="text-emerald-300 font-bold">✔ Scrim eklendi! Hazır duyuru:</div><div class="whitespace-pre-wrap text-zinc-200">${esc(x.postText||"")}</div><button onclick="navigator.clipboard?.writeText(this.previousElementSibling.textContent);showToast('Duyuru kopyalandı!')" class="btn bg-amber-500 text-black">Duyuruyu Kopyala</button>`;
  }catch{showToast("Bağlantı hatası!");}finally{btn.disabled=false;btn.textContent="Oluştur";}
}

async function runAIRecap(){
  const ev=state.events.find(e=>e.id===$("adm-res-event-select")?.value)||state.events[0];
  if(!ev||!ev.results.length)return showToast("Önce bu etkinlikte Result ekli olmalı!");
  const btn=$("ai-recap-btn");btn.disabled=true;btn.textContent="Yazıyor...";
  try{
    const top=[...ev.results].map(r=>({...r,total:r.kills+r.placement})).sort((a,b)=>b.total-a.total).slice(0,5).map((r,i)=>`#${i+1} ${r.team}: ${r.total} P (${r.wwcd} WWCD, ${r.kills} Kill)`).join("; ");
    const mvp=state.mvps?.[0]?`${state.mvps[0].name} (${state.mvps[0].kills} Kill, ${state.mvps[0].adr} ADR)`:"Belirtilmedi";
    const r=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"recap",text:`Etkinlik: ${ev.title}. İlk 5: ${top}. MVP: ${mvp}`})});
    const d=await r.json();if(!r.ok||!d.ok)return showToast(d.error||"Yazılamadı!");
    const out=$("ai-recap-out");out.classList.remove("hidden");
    out.innerHTML=`<div class="whitespace-pre-wrap text-zinc-200">${esc(d.text)}</div><button onclick="navigator.clipboard?.writeText(this.previousElementSibling.textContent);showToast('Özet kopyalandı!')" class="btn bg-amber-500 text-black">Özeti Kopyala</button>`;
  }catch{showToast("Bağlantı hatası!");}finally{btn.disabled=false;btn.textContent="Özet Yaz";}
}
// SON-AIADMIN
