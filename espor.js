const REP_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2reports.json";
const DROP_MAPS={
  Rondo:["Stadium","Jadena City","Yu Lin","Rin Jiang","NEOX Factory","Test Track","Bamboo","Lo Hua Xing","Mey Ran","Tin Long Garden","Hung Shan","Dan Ching"],
  Erangel:["Pochinki","Georgopol","Yasnaya","Military Base","Novorepnoye","School","Rozhok","Mylta","Lipovka","Severny","Primorsk","Quarry"],
  Miramar:["Pecado","Hacienda","Los Leones","San Martin","El Pozo","Chumacera","Monte Nuevo","La Cobreria","Power Grid","Cruz del Valle"],
  Sanhok:["Bootcamp","Paradise Resort","Pai Nan","Ruins","Ha Tinh","Quarry","Sahmee","Kampong"]
};

$("hero-live-link")?.insertAdjacentHTML("afterend",`<button onclick="openDropzone()" class="btn bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">🗺️ Dropzone</button><button onclick="openReportModal()" class="btn bg-red-600/20 text-red-300 border border-red-500/30">🚨 İtiraz / Hile</button>`);
$("mvp-public-box")?.insertAdjacentHTML("afterend",`<div id="season-board-box" class="mt-8"></div>`);
$("adm-teams-list")?.insertAdjacentHTML("afterend",`<div class="pt-4 mt-4 border-t border-white/10 space-y-2"><div class="flex justify-between items-center"><h3 class="font-bold text-sm text-red-300">🚨 Gelen İtiraz & Hile Bildirimleri</h3><button onclick="loadAdminReports()" class="px-2.5 py-1 rounded bg-white/10 text-xs font-bold">Yenile</button></div><div id="adm-reports-list" class="space-y-2 text-xs"></div></div>`);

function playGP2Sound(){try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(880,c.currentTime);o.frequency.setValueAtTime(1175,c.currentTime+0.12);g.gain.setValueAtTime(0.12,c.currentTime);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.35);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+0.35);}catch{}}
if(typeof fireGP2Notif==="function"){const _fn=fireGP2Notif;fireGP2Notif=(t,b)=>{playGP2Sound();_fn(t,b);};}

function openDropzone(evId){
  const ev=state.events.find(e=>e.id===evId)||state.events.find(e=>e.status==="open")||state.events[0];
  if(!ev)return showToast("Aktif scrim yok!");
  let m=$("gp2-dz-modal");if(!m){m=document.createElement("div");m.id="gp2-dz-modal";m.className="fixed inset-0 z-[72] hidden items-center justify-center bg-black/85 p-3";document.body.appendChild(m);}
  const mp=Object.keys(DROP_MAPS).find(k=>ev.map.toLowerCase().includes(k.toLowerCase()))||"Rondo";
  const mine=findMySlot(ev),drops=ev.drops||{};
  m.innerHTML=`<div class="card max-w-xl w-full max-h-[86vh] overflow-y-auto p-5 relative space-y-3"><div class="flex justify-between items-center"><h3 class="font-display font-bold text-2xl">🗺️ Dropzone · ${esc(ev.title)}</h3><button onclick="$('gp2-dz-modal').classList.add('hidden')" class="text-2xl">&times;</button></div>
    <p class="text-xs text-zinc-400">${mine?`Senin Slotun: <strong class="text-amber-300">#${mine[0]} ${esc(mine[1].team)}</strong> — Atlama bölgende tıkla:`:"Bölge seçebilmek için bu scrimde slotun olmalı."}</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${DROP_MAPS[mp].map(z=>{const who=Object.entries(drops).filter(([,v])=>v===z).map(([sl])=>`#${sl} ${ev.slots?.[sl]?.team||""}`);const myPick=mine&&drops[mine[0]]===z;return`<button onclick="pickDropzone('${ev.id}','${esc(z)}')" class="p-2.5 rounded-xl border text-left text-xs ${myPick?"bg-amber-500/20 border-amber-400":"bg-white/5 border-white/10"}"><div class="font-bold text-white">${esc(z)}</div><div class="text-[10px] ${who.length?"text-amber-300":"text-zinc-500"} truncate">${who.length?who.map(esc).join(", "):"Boş"}</div></button>`;}).join("")}</div></div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}
function pickDropzone(evId,zone){
  const ev=state.events.find(e=>e.id===evId),mine=findMySlot(ev);
  if(!mine&&!isAdmin)return showToast("Önce bu scrimden slot almalısın!");
  const sl=mine?mine[0]:prompt("Slot numarası (1-25):");if(!sl)return;
  updateRemote(st=>{const e=st.events.find(x=>x.id===evId);if(!e)return false;e.drops=e.drops||{};e.drops[sl]=zone;showToast(`Slot #${sl} → ${zone} seçildi!`);setTimeout(()=>openDropzone(evId),200);});
}

function renderSeasonBoard(){
  const box=$("season-board-box");if(!box)return;
  const tot={};
  state.events.forEach(ev=>(ev.results||[]).forEach(r=>{const k=r.team;if(!tot[k])tot[k]={team:k,m:0,w:0,k:0,p:0};tot[k].m+=r.matches||0;tot[k].w+=r.wwcd||0;tot[k].k+=r.kills||0;tot[k].p+=(r.kills||0)+(r.placement||0);}));
  const arr=Object.values(tot).sort((a,b)=>b.p-a.p||b.w-a.w).slice(0,10);
  if(!arr.length){box.innerHTML="";return;}
  box.innerHTML=`<div class="card p-5 space-y-3"><div class="flex justify-between items-center"><h3 class="font-display font-bold text-2xl text-amber-300">🏆 Genel Sezon Sıralaması (Top 10)</h3><span class="text-xs text-zinc-400">Tüm Maçlar</span></div><div class="space-y-1.5 text-xs">${arr.map((r,i)=>`<div class="p-2.5 rounded-xl bg-white/5 flex justify-between items-center"><span><strong class="${i<3?"text-amber-400":"text-zinc-400"} mr-2">#${i+1}</strong><strong>${esc(r.team)}</strong></span><span class="text-zinc-300">${r.m} Maç · ${r.w} WWCD · ${r.k} Kill · <strong class="text-amber-400">${r.p} P</strong></span></div>`).join("")}</div></div>`;
}

function openReportModal(){
  let m=$("gp2-rep-modal");if(!m){m=document.createElement("div");m.id="gp2-rep-modal";m.className="fixed inset-0 z-[72] hidden items-center justify-center bg-black/85 p-4";document.body.appendChild(m);}
  m.innerHTML=`<div class="card max-w-md w-full p-5 relative space-y-3"><div class="flex justify-between items-center"><h3 class="font-display font-bold text-2xl text-red-400">🚨 İtiraz / Hile Bildir</h3><button onclick="$('gp2-rep-modal').classList.add('hidden')" class="text-2xl">&times;</button></div><form onsubmit="submitReport(event)" class="space-y-2.5"><input id="rep-from" required placeholder="Senin Takımın / IG *" class="inp text-xs" /><input id="rep-target" required placeholder="Şüpheli Takım veya ID *" class="inp text-xs" /><textarea id="rep-msg" required rows="3" placeholder="Sebep ve varsa ekran kaydı linki (IG/YouTube)..." class="inp text-xs"></textarea><button type="submit" class="btn bg-red-600 text-white w-full py-2.5">Yönetime Gönder</button></form></div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}
function submitReport(e){e.preventDefault();fetch(REP_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({from:$("rep-from").value.trim(),target:$("rep-target").value.trim(),msg:$("rep-msg").value.trim(),t:new Date().toLocaleString("tr-TR")})}).then(()=>{$("gp2-rep-modal").classList.add("hidden");showToast("Bildirimin yöneticilere iletildi!");});}
function loadAdminReports(){const box=$("adm-reports-list");if(!box||!isAdmin)return;box.innerHTML="Yükleniyor...";fetch(REP_URL).then(r=>r.json()).then(d=>{const arr=Object.entries(d||{}).filter(([,v])=>v).reverse();box.innerHTML=arr.length?arr.map(([k,v])=>`<div class="p-2.5 rounded-xl bg-red-600/10 border border-red-500/25 flex justify-between gap-2"><div><strong>${esc(v.from)}</strong> → <strong class="text-red-300">${esc(v.target)}</strong><div class="text-zinc-300">${esc(v.msg)}</div><div class="text-[10px] text-zinc-500">${esc(v.t)}</div></div><button onclick="delReport('${k}')" class="text-red-400 font-bold shrink-0">Sil</button></div>`).join(""):"İtiraz/bildirim yok.";}).catch(()=>{});}
function delReport(k){fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2reports/${k}.json`,{method:"DELETE"}).then(()=>loadAdminReports());}

if(typeof refreshAll==="function"){const _ref2=refreshAll;refreshAll=()=>{_ref2();renderSeasonBoard();if(isAdmin)loadAdminReports();};}
renderSeasonBoard();if(isAdmin)loadAdminReports();
// SON-ESPOR
