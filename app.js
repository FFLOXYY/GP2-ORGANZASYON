const DB_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2state.json";
const ADMIN_PASSWORD="Rayzensenikratosözledi";
const PLACEMENT_POINTS={1:10,2:6,3:5,4:4,5:3,6:2,7:1,8:1};
const STORAGE_KEY="gp2_org_state_v2";
const DEFAULT_STATE={
  _inited:true,
  settings:{announcement:"GP2 ORGANİZASYON · 25 Slotlu Günlük Scrim Kayıtları Açık!",whatsappNumber:"905550000000",whatsappGroup:"https://chat.whatsapp.com/",instagramLink:"https://www.instagram.com/channel/RfyzMisGaxn8ZuzX/"},
  events:[{id:"gp2-rondo",title:"GP2 DAILY · RONDO",type:"scrim",status:"open",map:"RONDO · SQUAD",date:new Date(Date.now()+86400000).toISOString(),prize:"Ücretsiz",maxTeams:25,roomId:"",roomPass:"",slots:{1:{team:"GP2 ESPORTS",tag:"GP2",owner:"GP2xKratos"}},results:[]}],
  teams:[{id:"tm-1",name:"GP2 ESPORTS",tag:"GP2",captain:"@gp2_org",owner:"GP2xKratos",color:"from-red-600 to-red-900",roster:["Kratos","Rayzen","Vortex","Ghost"],verified:true}],
  applications:[],users:[]
};

function fixSlots(sl){const o={};if(sl)Object.entries(sl).forEach(([k,v])=>{if(v&&(v.team||v.reserved))o[k]=v;});return o;}
function normState(p){p=p||{};const evs=p.events?p.events:(p._inited?[]:DEFAULT_STATE.events);return{_inited:true,settings:{...DEFAULT_STATE.settings,...(p.settings||{})},events:evs.map(e=>({...e,maxTeams:25,slots:fixSlots(e.slots),results:e.results||[]})),teams:(p.teams||DEFAULT_STATE.teams).map(t=>({...t,roster:t.roster||[]})),applications:p.applications||[],users:p.users||[]};}

let state=(()=>{try{const r=localStorage.getItem(STORAGE_KEY);return r?normState(JSON.parse(r)):structuredClone(DEFAULT_STATE);}catch{return structuredClone(DEFAULT_STATE);}})();
let lastRaw="",isAdmin=localStorage.getItem("gp2_is_admin")==="true";
let currentUser=JSON.parse(localStorage.getItem("gp2_current_user")||"null");
let currentFilter="all";
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const $=id=>document.getElementById(id);

function pushRemote(){state._inited=true;const b=JSON.stringify(state);lastRaw=b;fetch(DB_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:b}).catch(()=>{});}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));pushRemote();}
function pullRemote(){fetch(DB_URL).then(r=>r.json()).then(d=>{if(d===null){pushRemote();return;}const raw=JSON.stringify(d);if(raw===lastRaw)return;lastRaw=raw;if(["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName))return;state=normState(d);localStorage.setItem(STORAGE_KEY,JSON.stringify(state));refreshAll();}).catch(()=>{});}

function showToast(m){let t=$("gp2-toast");if(!t){t=document.createElement("div");t.id="gp2-toast";t.className="fixed top-20 left-1/2 -translate-x-1/2 z-[99] px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs shadow-xl text-center max-w-[90vw]";document.body.appendChild(t);}t.textContent=m;t.style.display="block";clearTimeout(t._t);t._t=setTimeout(()=>t.style.display="none",2800);}
function drawRoundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function switchMainTab(tab){document.querySelectorAll(".main-view").forEach(v=>v.classList.add("hidden"));$("view-"+tab)?.classList.remove("hidden");document.querySelectorAll(".bnav-btn").forEach(b=>b.className="bnav-btn flex flex-col items-center justify-center gap-0.5 text-zinc-400");const b=$("bnav-"+tab);if(b)b.className=`bnav-btn flex flex-col items-center justify-center gap-0.5 font-bold ${tab==="yonetici"?"text-amber-400":"text-red-400"}`;if(isAdmin)$("bnav-yonetici").classList.add("text-amber-400");window.scrollTo({top:0,behavior:"smooth"});}
function applySettings(){$("announcement-text").textContent=state.settings.announcement;$("hero-ig-link").href=state.settings.instagramLink||"#";$("hero-wp-link").href=state.settings.whatsappGroup||"#";}
function filterEvents(t,btn){currentFilter=t;document.querySelectorAll(".filter-btn").forEach(b=>b.className="filter-btn btn bg-white/5 text-zinc-300");if(btn)btn.className="filter-btn btn bg-red-600 text-white";renderEvents();}
function fmtCD(iso){const d=new Date(iso)-Date.now();if(d<=0)return"Bitti";const g=Math.floor(d/86400000),h=Math.floor(d%86400000/3600000),m=Math.floor(d%3600000/60000),s=Math.floor(d%60000/1000);return`${g>0?g+"g ":""}${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;}

function findMySlot(ev){if(!currentUser)return null;const un=currentUser.nick.trim().toLowerCase(),pid=currentUser.pubgId;const f=Object.entries(ev.slots||{}).find(([,v])=>v&&!v.reserved&&((v.owner||"").toLowerCase()===un||(pid&&v.pubgId===pid)));if(f)return f;const lk=localStorage.getItem("gp2_lock_"+ev.id);return(lk&&ev.slots?.[lk]&&!ev.slots[lk].reserved)?[lk,ev.slots[lk]]:null;}
function claimSlotClick(evId,slot){
  const ev=state.events.find(e=>e.id===evId);if(!ev)return;
  if(ev.status!=="open")return showToast("Bu turnuvada kayıtlar kapalı!");
  if(ev.slots[slot]?.reserved)return showToast("Bu slot yönetici tarafından REZERVE edilmiş!");
  if(!currentUser&&!isAdmin){$("gp2-slot-modal")?.classList.add("hidden");showToast("Slot almak için önce Giriş Yap!");switchMainTab("giris");return;}
  if(!isAdmin){const m=findMySlot(ev);if(m)return showToast(`Zaten #${m[0]} slotunu aldın! Hesap başına 1 slot.`);}
  $("gp2-slot-modal")?.classList.add("hidden");openApplyModal(evId,slot);
}

function openSlotPicker(evId){
  const ev=state.events.find(e=>e.id===evId);if(!ev)return;
  let m=$("gp2-slot-modal");if(!m){m=document.createElement("div");m.id="gp2-slot-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/85 p-3";document.body.appendChild(m);}
  const mine=findMySlot(ev),filled=Object.keys(ev.slots||{}).length;let g="";
  for(let i=1;i<=ev.maxTeams;i++){
    const s=ev.slots[i];
    if(s?.reserved)g+=`<div class="p-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs flex justify-between items-center"><span class="font-bold text-amber-300">#${i} REZERVE</span><span class="text-[10px] text-amber-400 font-bold">🔒</span></div>`;
    else if(s)g+=`<div class="p-2 rounded-xl bg-zinc-900 border border-white/10 text-xs flex justify-between items-center"><span class="truncate"><strong class="text-red-400">#${i}</strong> ${esc(s.team)}</span><span class="text-[10px] text-zinc-500">DOLU</span></div>`;
    else g+=`<button onclick="claimSlotClick('${ev.id}',${i})" class="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs flex justify-between items-center"><span class="font-bold text-emerald-300">#${i} BOŞ</span><span class="text-[10px] font-bold text-white bg-red-600 px-1.5 py-0.5 rounded">AL</span></button>`;
  }
  m.innerHTML=`<div class="card max-w-2xl w-full max-h-[88vh] overflow-y-auto p-5 relative"><button onclick="$('gp2-slot-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button><div class="text-xs font-bold text-red-400">${esc(ev.map)} · ${filled}/${ev.maxTeams} DOLU</div><h3 class="font-display font-bold text-2xl mb-1">${esc(ev.title)}</h3><p class="text-xs text-zinc-400 mb-3">${mine?`<span class="text-amber-300 font-bold">✔ Slotun: #${mine[0]} (${esc(mine[1].team)})</span>`:"Boş slota tıkla ve takım bilgilerini gir (Hesap başına 1 slot)."}</p><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${g}</div></div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}

function renderEvents(){
  $("stat-active-events").textContent=state.events.filter(e=>e.status==="open").length;$("stat-total-teams").textContent=state.teams.length;
  $("events-grid").innerHTML=state.events.filter(e=>currentFilter==="all"?true:e.type===currentFilter).map(ev=>{
    const f=Object.keys(ev.slots||{}).length,pct=Math.min(100,Math.round(f/ev.maxTeams*100)),comp=ev.status==="completed",canc=ev.status==="cancelled";
    const bg=canc?`<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-red-600/25 text-red-400">İptal</span>`:(comp?`<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-zinc-800 text-zinc-300">Bitti</span>`:`<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-400">Açık</span>`);
    const ab=canc?`<span class="btn !px-2 bg-zinc-800 text-zinc-500 text-center">İptal</span>`:(comp?`<button onclick="jumpToResult('${ev.id}')" class="btn !px-2 bg-amber-500 text-black">Result</button>`:`<button onclick="openSlotPicker('${ev.id}')" class="btn !px-2 bg-red-600 text-white">Slot Al</button>`);
    return`<div class="card p-5 flex flex-col justify-between ${isAdmin?"!border-amber-500/40":""}"><div onclick="openSlotPicker('${ev.id}')" class="cursor-pointer"><div class="flex justify-between mb-2">${bg}<span class="text-xs font-bold text-amber-400">${esc(ev.prize)}</span></div><div class="text-[11px] text-red-400 font-semibold">${esc(ev.map)}</div><h3 class="font-display font-bold text-2xl mb-2">${esc(ev.title)}</h3><div class="text-xs text-zinc-400 mb-3">Süre: <strong class="text-amber-300 countdown-el" data-date="${ev.date}">${canc?"İptal":fmtCD(ev.date)}</strong> · ${f}/${ev.maxTeams}</div><div class="w-full h-1.5 bg-zinc-800 rounded-full mb-4 overflow-hidden"><div class="h-full bg-red-500" style="width:${pct}%"></div></div></div><div class="space-y-2"><div class="grid grid-cols-2 gap-1.5"><button onclick="jumpToSlots('${ev.id}')" class="btn !px-2 bg-white/5 text-white">Slot Listesi</button>${ab}<button onclick="openRoomPass('${ev.id}')" class="btn !px-2 bg-amber-500/20 text-amber-300 border border-amber-500/30">🔑 Pass</button><button onclick="openSSModal('${ev.id}')" class="btn !px-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">📸 SS At</button></div>${isAdmin?`<div class="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10"><button onclick="switchMainTab('yonetici');switchAdminSubTab('etkinlik')" class="py-1 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">👑 Oda</button><button onclick="adminCancelEvent('${ev.id}')" class="py-1 rounded bg-orange-500/20 text-orange-300 text-[11px] font-bold">İptal</button><button onclick="adminDeleteEvent('${ev.id}',this)" class="py-1 rounded bg-red-600/25 text-red-300 text-[11px] font-bold">Sil</button></div>`:""}</div></div>`;
  }).join("");
}

function populateSelects(){["slot-event-select","result-event-select","apply-event-id","adm-slot-event-select","adm-res-event-select","adm-ss-event-select"].forEach(id=>{const el=$(id);if(!el)return;const prev=el.value;el.innerHTML=state.events.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join("");if(id==="result-event-select"&&!prev){const c=state.events.find(x=>x.results.length);if(c)el.value=c.id;}else if(prev&&state.events.some(x=>x.id===prev))el.value=prev;});}
function jumpToSlots(id){$("slot-event-select").value=id;renderSlots();$("slotlar-sec").scrollIntoView({behavior:"smooth"});}
function jumpToResult(id){$("result-event-select").value=id;renderResults();$("result-sec").scrollIntoView({behavior:"smooth"});}

function renderSlots(){
  const ev=state.events.find(e=>e.id===$("slot-event-select").value)||state.events[0],q=$("slot-search").value.trim().toLowerCase();if(!ev)return;let h="";
  for(let i=1;i<=ev.maxTeams;i++){const sl=ev.slots[i],nm=sl?(sl.reserved?"🔒 REZERVE":sl.team):"BOŞ SLOT";if(q&&!nm.toLowerCase().includes(q)&&!String(i).includes(q))continue;
    h+=`<div class="flex items-center justify-between p-2.5 rounded-xl border ${sl?.reserved?"bg-amber-500/10 border-amber-500/35":(sl?"card":"border-dashed border-white/10")}"><div class="flex items-center gap-2 truncate"><span class="w-7 h-7 rounded ${sl?.reserved?"bg-amber-500/20 text-amber-300":"bg-red-600/20 text-red-400"} font-display font-bold flex items-center justify-center text-xs">#${i}</span><span class="text-xs font-bold truncate ${sl?.reserved?"text-amber-300":(sl?"text-white":"text-zinc-600")}">${esc(nm)}</span></div>${isAdmin?`<button onclick="quickAdminEditSlot('${ev.id}')" class="text-[11px] text-amber-400 font-bold">Düzenle</button>`:(sl?"":`<button onclick="claimSlotClick('${ev.id}',${i})" class="text-[11px] text-red-400 font-bold">Al</button>`)}</div>`;}
  $("slots-grid").innerHTML=h;
}

function renderResults(){const ev=state.events.find(e=>e.id===$("result-event-select").value)||state.events[0];if(!ev||!ev.results.length){$("champion-banner").innerHTML="";$("result-tbody").innerHTML=`<tr><td colspan="7" class="p-6 text-center text-zinc-500">Henüz Result yok.</td></tr>`;return;}const s=[...ev.results].map(r=>({...r,total:r.kills+r.placement})).sort((a,b)=>b.total-a.total||b.wwcd-a.wwcd);$("champion-banner").innerHTML=`<div class="card p-4 border-amber-500/40 bg-amber-500/10 flex justify-between items-center"><div><div class="text-[11px] text-amber-300 font-bold">🏆 ŞAMPİYON</div><div class="font-display font-bold text-2xl">${esc(s[0].team)}</div></div><div class="font-display font-bold text-2xl text-red-400">${s[0].total} P</div></div>`;$("result-tbody").innerHTML=s.map((r,i)=>`<tr><td class="p-3 font-bold ${i===0?"text-amber-400":"text-zinc-400"}">#${i+1}</td><td class="p-3 font-bold">${esc(r.team)}</td><td class="p-3 text-center">${r.matches}</td><td class="p-3 text-center text-amber-400">${r.wwcd}</td><td class="p-3 text-center">${r.kills}</td><td class="p-3 text-center">${r.placement}</td><td class="p-3 text-right font-bold">${r.total}</td></tr>`).join("");}
function openApplyModal(evId,slot){populateSelects();if(evId)$("apply-event-id").value=evId;if(slot)$("apply-slot").value=slot;if(currentUser){const mt=state.teams.find(t=>(t.owner||"").toLowerCase()===currentUser.nick.toLowerCase());if(mt&&!$("apply-team").value){$("apply-team").value=mt.name;$("apply-tag").value=mt.tag;$("apply-contact").value=mt.captain;$("apply-roster").value=mt.roster.join(", ");}else if(!$("apply-contact").value)$("apply-contact").value=currentUser.contact||currentUser.nick;}$("apply-modal").classList.remove("hidden");$("apply-modal").classList.add("flex");}
function closeApplyModal(){$("apply-modal").classList.add("hidden");$("apply-modal").classList.remove("flex");}
function submitApplication(e){
  e.preventDefault();if(!currentUser&&!isAdmin){closeApplyModal();showToast("Önce Giriş Yap!");switchMainTab("giris");return;}
  const evId=$("apply-event-id").value,slot=parseInt($("apply-slot").value,10);if(isNaN(slot)||slot<1||slot>25){closeApplyModal();openSlotPicker(evId);return showToast("1-25 arası boş bir slot seç!");}
  const team=$("apply-team").value.trim().toUpperCase(),tag=$("apply-tag").value.trim().toUpperCase(),contact=$("apply-contact").value.trim(),roster=$("apply-roster").value.trim();if(team.includes("REZERVE")&&!isAdmin)return showToast("Bu isim kullanılamaz!");
  fetch(DB_URL).then(r=>r.json()).then(d=>{if(d)state=normState(d);const ev=state.events.find(x=>x.id===evId);if(!ev)return;if(ev.slots[slot]?.reserved){refreshAll();return showToast("Bu slot REZERVE edilmiş!");}if(ev.slots[slot]){refreshAll();return showToast("Bu slot az önce alındı!");}if(!isAdmin){const m=findMySlot(ev);if(m)return showToast(`Zaten #${m[0]} slotunu aldın!`);}ev.slots[slot]={team,tag,owner:currentUser?currentUser.nick:"Admin",pubgId:currentUser?currentUser.pubgId:"",contact};if(!isAdmin)localStorage.setItem("gp2_lock_"+ev.id,String(slot));state.applications.unshift({id:"app-"+Date.now(),eventId:ev.id,eventTitle:ev.title,team,tag,contact,slot:String(slot),roster,userNick:currentUser?currentUser.nick:"",status:"approved"});saveState();refreshAll();closeApplyModal();showToast(`Slot #${slot} alındı! 🔑 Pass ve 📸 SS açıldı.`);}).catch(()=>showToast("Bağlantı hatası."));
}
function sendApplyToWhatsApp(){const ev=state.events.find(x=>x.id===$("apply-event-id").value);window.open(`https://wa.me/${state.settings.whatsappNumber}?text=${encodeURIComponent(`*GP2 BAŞVURU*\nEtkinlik: ${ev?.title||"-"}\nTakım: ${$("apply-team").value} [${$("apply-tag").value}]\nSlot: #${$("apply-slot").value||"Oto"}\nİletişim: ${$("apply-contact").value}`)}`,"_blank");}
function downloadSlotPNG(){const ev=state.events.find(e=>e.id===$("slot-event-select").value)||state.events[0];if(!ev)return;const c=$("export-canvas"),ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1920,1080);ctx.fillStyle="#ef4444";ctx.fillRect(0,150,1920,4);ctx.fillStyle="#fff";ctx.font="bold 52px sans-serif";ctx.fillText("GP2 · SLOT LİSTESİ (25 SLOT)",70,76);ctx.fillStyle="#fbbf24";ctx.font="bold 26px sans-serif";ctx.fillText(ev.title,70,124);for(let i=1;i<=25;i++){const x=i<=13?70:990,y=185+((i-1)%13)*65,sl=ev.slots[i];ctx.fillStyle="#14141b";drawRoundRect(ctx,x,y,860,52,10);ctx.fill();ctx.fillStyle=sl?.reserved?"#f59e0b":"#ef4444";drawRoundRect(ctx,x+8,y+6,70,40,7);ctx.fill();ctx.fillStyle=sl?.reserved?"#000":"#fff";ctx.font="bold 22px sans-serif";ctx.fillText("#"+i,x+22,y+34);ctx.fillStyle=sl?.reserved?"#fbbf24":"#fff";ctx.fillText(sl?(sl.reserved?"🔒 REZERVE":sl.team):"BOŞ",x+100,y+34);}const a=document.createElement("a");a.download=`GP2-Slot.png`;a.href=c.toDataURL("image/png");a.click();}
function downloadResultPNG(){const ev=state.events.find(e=>e.id===$("result-event-select").value)||state.events[0];if(!ev||!ev.results.length)return showToast("Result yok.");const s=[...ev.results].map(r=>({...r,total:r.kills+r.placement})).sort((a,b)=>b.total-a.total);const c=$("export-canvas"),ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1920,1080);ctx.fillStyle="#f59e0b";ctx.fillRect(0,160,1920,4);ctx.fillStyle="#fff";ctx.font="bold 54px sans-serif";ctx.fillText("GP2 · RESULT",70,80);s.slice(0,14).forEach((r,i)=>{const y=210+i*56;ctx.fillStyle="#14141b";drawRoundRect(ctx,70,y,1780,46,8);ctx.fill();ctx.fillStyle="#fff";ctx.font="bold 23px sans-serif";ctx.fillText(`#${i+1} ${r.team} | Kill:${r.kills} | Sıra:${r.placement} | TOPLAM:${r.total}`,100,y+31);});const a=document.createElement("a");a.download=`GP2-Result.png`;a.href=c.toDataURL("image/png");a.click();}

function refreshAll(){applySettings();populateSelects();renderEvents();renderSlots();renderResults();if(typeof renderTeams==="function")renderTeams();if(typeof syncUserUI==="function")syncUserUI();if(isAdmin&&typeof renderAdminAll==="function")renderAdminAll();}
setInterval(()=>document.querySelectorAll(".countdown-el").forEach(el=>{if(el.textContent!=="İptal")el.textContent=fmtCD(el.dataset.date);}),1000);
setInterval(pullRemote,5000);refreshAll();pullRemote();
