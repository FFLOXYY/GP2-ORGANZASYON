const VOTE_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2votes.json";
const SPONS_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2sponsors.json";

document.head.insertAdjacentHTML("beforeend",`<style>.card{transition:transform .2s,border-color .2s,box-shadow .2s}.card:hover{border-color:rgba(255,215,0,.35);box-shadow:0 8px 28px rgba(0,0,0,.35)}.btn:active{transform:scale(.96)}.gp2-conf{position:fixed;top:-12px;width:8px;height:8px;border-radius:2px;z-index:999;pointer-events:none;animation:gp2Fall 1.8s linear forwards}@keyframes gp2Fall{to{transform:translateY(105vh) rotate(520deg);opacity:0}}</style>`);

function boomConfetti(){
  const cols=["#FFD700","#C9A227","#ef4444","#38bdf8","#fff"];
  for(let i=0;i<32;i++){const d=document.createElement("div");d.className="gp2-conf";d.style.left=Math.random()*100+"vw";d.style.background=cols[i%cols.length];d.style.animationDuration=(1.2+Math.random()*1)+"s";document.body.appendChild(d);setTimeout(()=>d.remove(),2300);}
}
if(typeof showToast==="function"){const _st=showToast;showToast=m=>{_st(m);if(/Slot #\d+ alındı|MVP eklendi|ŞAMPİYON/i.test(m))boomConfetti();};}

$("turnuvalar-list")?.insertAdjacentHTML("beforebegin",`<div id="gp2-sched-strip" class="max-w-7xl mx-auto px-4 pt-6"></div>`);
$("events-grid")?.insertAdjacentHTML("afterend",`<div id="gp2-vote-box" class="mt-8"></div>`);
$("result-sec")?.insertAdjacentHTML("afterend",`<section id="gp2-vip-sec" class="max-w-7xl mx-auto px-4 pb-10"></section>`);
$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`<div class="card p-4 border-cyan-500/35 flex flex-wrap justify-between items-center gap-2"><span class="text-xs font-bold text-cyan-300">📋 BOŞ SLOT ÇAĞRI MESAJI</span><button onclick="copyEmptySlotsMsg()" class="btn bg-cyan-500 text-black">Boş Slotları Kopyala</button></div>`);
$("adm-sub-genel")?.insertAdjacentHTML("beforeend",`<div class="pt-4 mt-2 border-t border-white/10 space-y-2.5"><div class="text-xs font-bold text-amber-300">🤝 KURUCU / SPONSOR / VIP EKLE</div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><input id="sp-name" placeholder="İsim / Klan *" class="inp text-xs" /><input id="sp-role" placeholder="Rol (Kurucu / Sponsor)" class="inp text-xs" /><button onclick="addSponsorItem()" class="btn bg-amber-500 text-black">+ Ekle</button></div><div id="adm-sp-list" class="space-y-1.5 text-xs"></div></div>`);

function copyEmptySlotsMsg(){
  const ev=state.events.find(e=>e.status==="open")||state.events[0];if(!ev)return showToast("Açık scrim yok!");
  const empty=[];for(let i=1;i<=ev.maxTeams;i++)if(!ev.slots?.[i])empty.push("#"+i);
  if(!empty.length)return showToast("Tüm slotlar dolu!");
  const txt=`🔥 *GP2 ORGANİZASYON · SON ${empty.length} SLOT!*\n📌 *${ev.title}* (${ev.map})\n🏆 Ödül: ${ev.prize}\n🪑 Boş Slotlar: ${empty.join(", ")}\n\n👉 Hemen kap: https://gp2organizasyon.vercel.app`;
  navigator.clipboard?.writeText(txt).then(()=>showToast(`Son ${empty.length} slot mesajı kopyalandı!`));
}

function renderScheduleStrip(){
  const box=$("gp2-sched-strip");if(!box)return;
  if(!state.events.length){box.innerHTML="";return;}
  box.innerHTML=`<div class="flex items-center gap-2 overflow-x-auto pb-2"><span class="text-xs font-bold text-amber-400 shrink-0">📅 PROGRAM:</span>${state.events.slice(0,6).map(ev=>{
    const f=Object.keys(ev.slots||{}).length,t=new Date(ev.date).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}),b=ev.maxTeams-f;
    return`<button onclick="openSlotPicker('${ev.id}')" class="shrink-0 px-3 py-2 rounded-xl card text-xs flex items-center gap-2 hover:border-amber-400"><strong>${t}</strong><span class="text-zinc-300 truncate max-w-[120px]">${esc(ev.title)}</span><span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${ev.status!=="open"?"bg-zinc-800 text-zinc-400":(b>0?"bg-emerald-500/20 text-emerald-300":"bg-red-600/25 text-red-300")}">${ev.status!=="open"?"Bitti":(b>0?b+" Boş":"Dolu")}</span></button>`;
  }).join("")}</div>`;
}

function renderVoteBox(){
  const box=$("gp2-vote-box"),ev=state.events.find(e=>e.status==="open")||state.events[0];
  if(!box||!ev){if(box)box.innerHTML="";return;}
  const teams=Object.values(ev.slots||{}).filter(s=>s&&!s.reserved).map(s=>s.team);
  if(teams.length<2){box.innerHTML="";return;}
  fetch(VOTE_URL).then(r=>r.json()).then(all=>{
    const v=(all&&all[ev.id])||{},tot=Object.values(v).reduce((a,b)=>a+(Number(b)||0),0),voted=localStorage.getItem("gp2_vote_"+ev.id);
    const top=[...teams].map(t=>({t,c:Number(v[t])||0})).sort((a,b)=>b.c-a.c).slice(0,4);
    box.innerHTML=`<div class="card p-5 space-y-3 border-amber-500/30"><div class="flex flex-wrap justify-between items-center gap-2"><div><div class="text-[11px] font-bold text-amber-400">🔥 TARAFTAR TAHMİNİ (${tot} Oy)</div><h3 class="font-display font-bold text-xl">Bugün Kim Şampiyon Olur? · ${esc(ev.title)}</h3></div>${voted?`<span class="text-xs text-emerald-400 font-bold">✔ Oyun: ${esc(voted)}</span>`:""}</div>
      ${!voted?`<div class="flex flex-wrap gap-1.5">${teams.slice(0,12).map(t=>`<button onclick="castTeamVote('${ev.id}','${esc(t)}')" class="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-500 hover:text-black text-xs font-bold transition">${esc(t)}</button>`).join("")}</div>`:""}
      <div class="space-y-1.5">${top.map(x=>{const p=tot?Math.round(x.c/tot*100):0;return`<div class="text-xs"><div class="flex justify-between mb-0.5"><strong>${esc(x.t)}</strong><span class="text-amber-300">%${p} (${x.c})</span></div><div class="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div class="h-full bg-amber-500" style="width:${p}%"></div></div></div>`;}).join("")}</div></div>`;
  }).catch(()=>{});
}
async function castTeamVote(evId,team){
  if(localStorage.getItem("gp2_vote_"+evId))return showToast("Zaten oy verdin!");
  try{const all=await fetch(VOTE_URL).then(r=>r.json())||{};all[evId]=all[evId]||{};all[evId][team]=(Number(all[evId][team])||0)+1;await fetch(VOTE_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(all)});localStorage.setItem("gp2_vote_"+evId,team);boomConfetti();showToast(`${team} takımına oy verildi!`);renderVoteBox();}catch{showToast("Oy verilemedi.");}
}

$("teams-list-grid")?.addEventListener("click",e=>{const c=e.target.closest(".card"),nm=c?.querySelector(".font-display")?.textContent?.trim();if(nm)openTeamStats(nm);});
function openTeamStats(name){
  let m=0,w=0,k=0,p=0,ch=0;
  state.events.forEach(ev=>{const rs=ev.results||[];if(rs.length){const top=[...rs].sort((a,b)=>(b.kills+b.placement)-(a.kills+a.placement))[0];if(top?.team===name)ch++;}rs.forEach(r=>{if(r.team===name){m+=r.matches||0;w+=r.wwcd||0;k+=r.kills||0;p+=(r.kills||0)+(r.placement||0);}});});
  const tm=state.teams.find(t=>t.name===name);
  let mod=$("gp2-tstat-modal");if(!mod){mod=document.createElement("div");mod.id="gp2-tstat-modal";mod.className="fixed inset-0 z-[72] hidden items-center justify-center bg-black/85 p-4";document.body.appendChild(mod);}
  mod.innerHTML=`<div class="card max-w-sm w-full p-5 relative border-amber-500/40 space-y-3"><button onclick="$('gp2-tstat-modal').classList.add('hidden')" class="absolute top-3 right-4 text-2xl">&times;</button><div class="text-xs font-bold text-amber-400">📊 TAKIM İSTATİSTİK KARTI</div><h3 class="font-display font-bold text-3xl">${esc(name)} ${tm?.verified?"✔":""}</h3><div class="text-xs text-zinc-400">Tag: [${esc(tm?.tag||"-")}] · IG: ${esc(tm?.captain||"-")}</div><div class="grid grid-cols-2 gap-2 text-center text-xs"><div class="p-3 rounded-xl bg-white/5"><div class="text-xl font-bold">${m}</div>Maç</div><div class="p-3 rounded-xl bg-white/5"><div class="text-xl font-bold text-amber-400">${w}</div>WWCD</div><div class="p-3 rounded-xl bg-white/5"><div class="text-xl font-bold">${k}</div>Toplam Kill</div><div class="p-3 rounded-xl bg-white/5"><div class="text-xl font-bold text-red-400">${p}</div>Toplam Puan</div></div><div class="p-2.5 rounded-xl bg-amber-500/15 text-center text-xs font-bold text-amber-300">🏆 ${ch} Turnuva Şampiyonluğu · Ort. ${m?(k/m).toFixed(1):"0"} Kill/Maç</div></div>`;
  mod.classList.remove("hidden");mod.classList.add("flex");
}

function loadSponsors(){
  fetch(SPONS_URL).then(r=>r.json()).then(d=>{
    const arr=Object.entries(d||{}).filter(([,v])=>v&&v.name);
    const pub=$("gp2-vip-sec"),adm=$("adm-sp-list");
    if(pub)pub.innerHTML=arr.length?`<div class="card p-5 space-y-3"><h3 class="font-display font-bold text-2xl text-amber-300">🤝 GP2 Yönetim & VIP Partnerler</h3><div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">${arr.map(([,v])=>`<div class="p-3 rounded-xl bg-white/5 border border-white/10"><div class="font-bold text-sm">${esc(v.name)}</div><div class="text-[11px] text-amber-400">${esc(v.role||"VIP")}</div></div>`).join("")}</div></div>`:"";
    if(adm)adm.innerHTML=arr.map(([k,v])=>`<div class="p-2 rounded bg-white/5 flex justify-between"><span><strong>${esc(v.name)}</strong> (${esc(v.role)})</span><button onclick="delSponsor('${k}')" class="text-red-400 font-bold">Sil</button></div>`).join("");
  }).catch(()=>{});
}
function addSponsorItem(){if(!needP("canSettings"))return;const n=$("sp-name").value.trim(),r=$("sp-role").value.trim()||"VIP Partner";if(!n)return showToast("İsim yaz!");fetch(SPONS_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:n,role:r})}).then(()=>{$("sp-name").value="";$("sp-role").value="";loadSponsors();showToast("Eklendi!");});}
function delSponsor(k){fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2sponsors/${k}.json`,{method:"DELETE"}).then(()=>loadSponsors());}

if(typeof refreshAll==="function"){const _ref3=refreshAll;refreshAll=()=>{_ref3();renderScheduleStrip();renderVoteBox();loadSponsors();};}
renderScheduleStrip();renderVoteBox();loadSponsors();
// SON-PRO
