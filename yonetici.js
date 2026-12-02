const LOGS_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2logs.json";

$("view-yonetici").innerHTML=`
  <div id="admin-gate-box" class="max-w-md mx-auto card p-6 border-amber-500/30">
    <div class="text-3xl mb-2">👑</div><h2 class="font-display font-bold text-3xl mb-1">Yönetici Girişi</h2>
    <p class="text-xs text-zinc-400 mb-4">Yönetici şifresini girerek siteyi yönetebilirsin.</p>
    <form onsubmit="handleAdminLogin(event)" class="space-y-3"><input id="admin-password-input" required type="password" placeholder="Yönetici Şifresi" class="inp" /><button type="submit" class="btn bg-amber-500 text-black w-full py-3">Giriş Yap</button></form>
  </div>
  <div id="admin-dashboard-box" class="hidden space-y-5">
    <div class="card p-5 border-amber-500/30 flex flex-wrap justify-between items-center gap-3">
      <div><div class="text-xs font-bold text-amber-300">👑 YÖNETİCİ PANELİ</div><h2 class="font-display font-bold text-2xl">Hoş Geldin!</h2></div>
      <div class="flex gap-2"><button onclick="copyGitHubExport()" class="btn bg-white text-black">Yedek</button><button onclick="logoutAdmin()" class="btn bg-red-600 text-white">Çıkış</button></div>
    </div>
    <div class="flex flex-wrap gap-2">
      <button onclick="switchAdminSubTab('genel',this)" class="adm-sub-btn btn bg-amber-500 text-black">Genel</button>
      <button onclick="switchAdminSubTab('etkinlik',this)" class="adm-sub-btn btn bg-white/5">Scrim & Oda</button>
      <button onclick="switchAdminSubTab('slot',this)" class="adm-sub-btn btn bg-white/5">Slotlar</button>
      <button onclick="switchAdminSubTab('ss',this)" class="adm-sub-btn btn bg-white/5 text-emerald-300">📸 SS'ler</button>
      <button onclick="switchAdminSubTab('basvuru',this)" class="adm-sub-btn btn bg-white/5">Başvuru (<span id="adm-app-count">0</span>)</button>
      <button onclick="switchAdminSubTab('result',this)" class="adm-sub-btn btn bg-white/5">Result</button>
      <button onclick="switchAdminSubTab('takimlar',this)" class="adm-sub-btn btn bg-white/5">Takımlar & Ban</button>
      <button onclick="switchAdminSubTab('log',this)" class="adm-sub-btn btn bg-white/5 text-amber-300">📜 Loglar</button>
    </div>
    <div id="adm-sub-genel" class="adm-sub-panel card p-5 space-y-3">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><label class="text-xs text-zinc-400">Duyuru Bandı</label><input id="cfg-announcement" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">WhatsApp No</label><input id="cfg-wp-num" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">WhatsApp Link</label><input id="cfg-wp-link" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">Instagram Link</label><input id="cfg-ig-link" class="inp mt-1" /></div>
        <div class="md:col-span-2"><label class="text-xs text-zinc-400">📺 Canlı Yayın Linki</label><input id="cfg-live-link" placeholder="https://..." class="inp mt-1" /></div>
      </div>
      <div class="flex gap-2"><button onclick="saveSiteSettings()" class="btn bg-emerald-600 text-white">Kaydet</button><button onclick="resetAllDemoData(this)" class="btn bg-red-600/20 text-red-300">Sıfırla</button></div>
    </div>
    <div id="adm-sub-etkinlik" class="adm-sub-panel hidden space-y-4">
      <div class="card p-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5"><input id="adm-ev-title" placeholder="Başlık" class="inp" /><input id="adm-ev-map" placeholder="Harita" class="inp" /><input id="adm-ev-prize" placeholder="Ödül" class="inp" /><input id="adm-ev-date" type="datetime-local" class="inp" /><select id="adm-ev-type" class="inp"><option value="scrim">Daily Scrim</option><option value="tournament">Ödüllü</option></select><button onclick="adminCreateEvent()" class="btn bg-red-600 text-white">+ Ekle</button></div>
      <div id="adm-events-list" class="space-y-3"></div>
    </div>
    <div id="adm-sub-slot" class="adm-sub-panel hidden card p-5 space-y-3"><div class="flex flex-wrap justify-between gap-2"><select id="adm-slot-event-select" onchange="renderAdminSlots()" class="inp !w-auto"></select><button onclick="adminClearAllSlots(this)" class="btn bg-red-600/20 text-red-300">Boşalt</button></div><div id="adm-slots-editor" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"></div></div>
    <div id="adm-sub-ss" class="adm-sub-panel hidden card p-5 space-y-4"><div class="flex flex-wrap justify-between items-center gap-2"><select id="adm-ss-event-select" onchange="renderAdminSS()" class="inp !w-auto"></select><button onclick="if(typeof renderAdminSS==='function')renderAdminSS()" class="btn bg-emerald-600 text-white">Yenile</button></div><div id="adm-ss-list" class="space-y-4"></div></div>
    <div id="adm-sub-basvuru" class="adm-sub-panel hidden card p-5"><div id="adm-applications-list" class="space-y-2.5"></div></div>
    <div id="adm-sub-result" class="adm-sub-panel hidden card p-5 space-y-4"><div class="grid grid-cols-2 sm:grid-cols-6 gap-2"><select id="adm-res-event-select" onchange="renderAdminResults()" class="col-span-2 inp"></select><input id="adm-res-team" placeholder="Takım" class="col-span-2 sm:col-span-1 inp" /><input id="adm-res-rank" type="number" min="1" max="25" placeholder="Sıra" class="inp" /><input id="adm-res-kills" type="number" min="0" placeholder="Kill" class="inp" /><button onclick="adminAddResult()" class="btn bg-amber-500 text-black">+ Ekle</button></div><div id="adm-results-list" class="space-y-2"></div></div>
    <div id="adm-sub-takimlar" class="adm-sub-panel hidden card p-5 space-y-3"><h3 class="font-bold text-sm text-zinc-300">Kayıtlı Takımlar & Ban Yönetimi</h3><div id="adm-teams-list" class="space-y-2.5"></div></div>
    <div id="adm-sub-log" class="adm-sub-panel hidden card p-5 space-y-3"><div class="flex justify-between items-center"><h3 class="font-bold text-sm">Yönetici Giriş Kayıtları</h3><div class="flex gap-2"><button onclick="loadAdminLogs()" class="btn bg-emerald-600 text-white">Yenile</button><button onclick="clearAdminLogs(this)" class="btn bg-red-600/20 text-red-300">Temizle</button></div></div><div id="adm-logs-list" class="space-y-2 text-xs"></div></div>
  </div>`;

function logAdminTry(ok){
  const u=navigator.userAgent,dev=/Android/i.test(u)?"Android":/iPhone|iPad/i.test(u)?"iPhone":"PC";
  const item={nick:currentUser?`${currentUser.nick} (ID:${currentUser.pubgId})`:"Misafir (Giriş Yapmamış)",status:ok?"✅ Başarılı Giriş":"❌ Hatalı Şifre",dev,time:new Date().toLocaleString("tr-TR")};
  fetch(LOGS_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}).catch(()=>{});
}
function loadAdminLogs(){
  const box=$("adm-logs-list");if(!box)return;box.innerHTML="Yükleniyor...";
  fetch(LOGS_URL).then(r=>r.json()).then(d=>{
    const arr=Object.values(d||{}).filter(Boolean).reverse();
    box.innerHTML=arr.length?arr.map(x=>`<div class="p-2.5 rounded-xl bg-white/5 flex flex-wrap justify-between gap-2"><div><strong>${esc(x.status)}</strong> · <span class="text-white">${esc(x.nick)}</span></div><div class="text-zinc-400">${esc(x.dev)} · ${esc(x.time)}</div></div>`).join(""):"Henüz giriş kaydı yok.";
  }).catch(()=>{box.innerHTML="Loglar yüklenemedi.";});
}
function clearAdminLogs(btn){if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Temizle";}},3000);return;}fetch(LOGS_URL,{method:"DELETE"}).then(()=>{loadAdminLogs();showToast("Loglar temizlendi!");});}

function syncAdminUI(){$("admin-active-ribbon").classList.toggle("hidden",!isAdmin);$("nav-admin-badge").classList.toggle("hidden",!isAdmin);$("nav-admin-badge").classList.toggle("flex",isAdmin);$("admin-gate-box").classList.toggle("hidden",isAdmin);$("admin-dashboard-box").classList.toggle("hidden",!isAdmin);$("bnav-admin-label").textContent=isAdmin?"Yönetici 👑":"Yönetici";if(isAdmin){$("cfg-announcement").value=state.settings.announcement;$("cfg-wp-num").value=state.settings.whatsappNumber;$("cfg-wp-link").value=state.settings.whatsappGroup;$("cfg-ig-link").value=state.settings.instagramLink;$("cfg-live-link").value=state.settings.liveLink||"";renderAdminAll();}renderEvents();renderSlots();}
function handleAdminLogin(e){e.preventDefault();const ok=$("admin-password-input").value.trim()===ADMIN_PASSWORD;logAdminTry(ok);if(ok){isAdmin=true;localStorage.setItem("gp2_is_admin","true");$("admin-password-input").value="";syncAdminUI();showToast("Giriş yapıldı!");}else showToast("Hatalı şifre!");}
function logoutAdmin(){isAdmin=false;localStorage.removeItem("gp2_is_admin");syncAdminUI();showToast("Çıkış yapıldı.");}
function switchAdminSubTab(n,btn){document.querySelectorAll(".adm-sub-panel").forEach(p=>p.classList.add("hidden"));$("adm-sub-"+n).classList.remove("hidden");document.querySelectorAll(".adm-sub-btn").forEach(b=>b.className="adm-sub-btn btn bg-white/5");if(btn)btn.className="adm-sub-btn btn bg-amber-500 text-black";if(n==="ss"&&typeof renderAdminSS==="function")renderAdminSS();if(n==="log")loadAdminLogs();}
function saveSiteSettings(){state.settings={...state.settings,announcement:$("cfg-announcement").value.trim(),whatsappNumber:$("cfg-wp-num").value.trim(),whatsappGroup:$("cfg-wp-link").value.trim(),instagramLink:$("cfg-ig-link").value.trim(),liveLink:$("cfg-live-link").value.trim()};saveState();applySettings();showToast("Ayarlar kaydedildi!");}

function renderAdminAll(){
  if(!isAdmin)return;populateSelects();
  $("adm-events-list").innerHTML=state.events.map(ev=>`<div class="card p-4 space-y-2"><div class="flex flex-wrap justify-between gap-2"><strong>${esc(ev.title)}</strong><div class="flex flex-wrap gap-1.5"><button onclick="adminToggleStatus('${ev.id}')" class="px-2 py-1 rounded bg-white/10 text-xs text-amber-300 font-bold">${ev.status==="open"?"Bitir":"Aç"}</button><button onclick="adminCancelEvent('${ev.id}')" class="px-2 py-1 rounded bg-orange-500/20 text-xs text-orange-300 font-bold">${ev.status==="cancelled"?"Aç":"İptal Et"}</button><button onclick="adminDeleteEvent('${ev.id}',this)" class="px-2 py-1 rounded bg-red-600/25 text-xs text-red-300 font-bold">Sil</button></div></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><input id="rid-${ev.id}" value="${esc(ev.roomId||"")}" placeholder="Oda ID" class="inp text-xs" /><input id="rps-${ev.id}" value="${esc(ev.roomPass||"")}" placeholder="Şifre" class="inp text-xs" /><div class="flex gap-2"><button onclick="adminSaveRoom('${ev.id}')" class="btn bg-emerald-600 text-white flex-1">Kaydet</button><button onclick="adminCopyRoomMsg('${ev.id}')" class="btn bg-amber-500 text-black">Kopyala</button></div></div></div>`).join("");
  renderAdminSlots();$("adm-app-count").textContent=state.applications.length;
  $("adm-applications-list").innerHTML=state.applications.length?state.applications.map(a=>`<div class="p-3 rounded-xl bg-white/5 flex flex-wrap justify-between gap-2 text-xs"><div><strong>${esc(a.team)}</strong> · ${esc(a.eventTitle)} · #${esc(a.slot||"Oto")}</div><div class="flex gap-1.5"><button onclick="adminApproveApp('${a.id}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">Onayla</button><button onclick="adminRejectApp('${a.id}')" class="px-2.5 py-1 rounded bg-red-600/30 font-bold">Reddet</button></div></div>`).join(""):"Bekleyen başvuru yok.";
  renderAdminResults();
  $("adm-teams-list").innerHTML=state.teams.map(t=>{const b=isBanned(t);return`<div class="p-3 rounded-xl bg-white/5 space-y-2 text-xs"><div class="flex flex-wrap justify-between items-center gap-2"><div><strong>${esc(t.name)} [${esc(t.tag)}]</strong> · Kaptan: ${esc(t.captain)} ${b?`<span class="px-2 py-0.5 rounded bg-red-600 text-white font-bold ml-1">🚫 BANLI (${banLeft(t)})</span>`:""}</div><div class="flex gap-1.5"><button onclick="adminToggleVerifyTeam('${t.id}')" class="px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-bold">${t.verified?"Onayı Al":"Onayla"}</button><button onclick="adminDeleteTeam('${t.id}')" class="px-2 py-1 rounded bg-red-600/20 text-red-300 font-bold">Sil</button></div></div><div class="flex flex-wrap gap-1.5 items-center pt-1 border-t border-white/10"><select id="ban-dur-${t.id}" class="inp !w-auto !py-1 !px-2 text-xs"><option value="1">1 Gün</option><option value="2">2 Gün</option><option value="3">3 Gün</option><option value="7">7 Gün</option><option value="14">14 Gün</option><option value="perma">Perma Ban</option></select><button onclick="adminBanTeam('${t.id}')" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">🚫 Banla</button>${b?`<button onclick="adminUnbanTeam('${t.id}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">✔ Ban Kaldır</button>`:""}</div></div>`;}).join("");
  if(typeof renderAdminSS==="function")renderAdminSS();loadAdminLogs();
}

function adminBanTeam(id){const t=state.teams.find(x=>x.id===id);if(!t)return;const d=$("ban-dur-"+id).value;t.banUntil=d==="perma"?"perma":Date.now()+parseInt(d,10)*86400000;saveState();refreshAll();showToast(`${t.name} banlandı!`);}
function adminUnbanTeam(id){const t=state.teams.find(x=>x.id===id);if(!t)return;delete t.banUntil;saveState();refreshAll();showToast(`${t.name} banı kaldırıldı!`);}
function adminCreateEvent(){const t=$("adm-ev-title").value.trim();if(!t)return showToast("Başlık girin!");state.events.unshift({id:"gp2-"+Date.now(),title:t,type:$("adm-ev-type").value,status:"open",map:$("adm-ev-map").value.trim()||"RONDO",prize:$("adm-ev-prize").value.trim()||"Ücretsiz",date:$("adm-ev-date").value?new Date($("adm-ev-date").value).toISOString():new Date(Date.now()+86400000).toISOString(),maxTeams:25,roomId:"",roomPass:"",slots:{},results:[]});$("adm-ev-title").value="";saveState();refreshAll();showToast("Eklendi!");}
function adminDeleteEvent(id,btn){if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Sil";}},3000);return;}state.events=state.events.filter(e=>e.id!==id);saveState();refreshAll();showToast("Silindi!");}
function adminCancelEvent(id){const e=state.events.find(x=>x.id===id);if(!e)return;e.status=e.status==="cancelled"?"open":"cancelled";saveState();refreshAll();showToast(e.status==="cancelled"?"İptal!":"Açıldı!");}
function adminToggleStatus(id){const e=state.events.find(x=>x.id===id);if(e){e.status=e.status==="open"?"completed":"open";e.type=e.status==="completed"?"completed":"scrim";saveState();refreshAll();}}
function adminSaveRoom(id){const e=state.events.find(x=>x.id===id);if(e){e.roomId=$("rid-"+id).value;e.roomPass=$("rps-"+id).value;saveState();showToast("Kaydedildi!");}}
function adminCopyRoomMsg(id){const e=state.events.find(x=>x.id===id);if(e)navigator.clipboard?.writeText(`🔥 GP2 ODA\n${e.title}\nID: ${$("rid-"+id).value}\nŞifre: ${$("rps-"+id).value}`).then(()=>showToast("Kopyalandı!"));}
function quickAdminEditSlot(evId){switchMainTab('yonetici');switchAdminSubTab('slot');$("adm-slot-event-select").value=evId;renderAdminSlots();}
function renderAdminSlots(){const e=state.events.find(x=>x.id===$("adm-slot-event-select").value)||state.events[0];if(!e)return;let h="";for(let i=1;i<=e.maxTeams;i++){const sl=e.slots[i],rsv=sl?.reserved;h+=`<div class="flex gap-1.5 p-2 rounded-xl ${rsv?"bg-amber-500/15 border border-amber-500/40":"bg-white/5"} items-center"><span class="text-amber-400 font-bold w-6 text-xs">#${i}</span><input id="admsl-${i}" value="${esc(sl?.team||"")}" class="inp !py-1 !px-2 text-xs flex-1 min-w-0" /><button onclick="adminSaveSlotItem('${e.id}',${i})" class="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold">Kaydet</button><button onclick="adminToggleReserve('${e.id}',${i})" class="px-2 py-1 rounded ${rsv?"bg-orange-500 text-black":"bg-amber-500/20 text-amber-300"} text-[11px] font-bold">${rsv?"Aç":"🔒"}</button></div>`;}$("adm-slots-editor").innerHTML=h;}
function adminToggleReserve(id,n){const e=state.events.find(x=>x.id===id);if(!e)return;if(e.slots[n]?.reserved)delete e.slots[n];else e.slots[n]={team:"REZERVE",tag:"RSV",reserved:true};saveState();refreshAll();showToast(e.slots[n]?.reserved?`Slot #${n} rezerve!`:`Slot #${n} açıldı!`);}
function adminSaveSlotItem(id,n){const e=state.events.find(x=>x.id===id);if(!e)return;const v=$("admsl-"+n).value.trim().toUpperCase();if(!v)delete e.slots[n];else if(v==="REZERVE")e.slots[n]={team:"REZERVE",tag:"RSV",reserved:true};else e.slots[n]={team:v,tag:v.slice(0,3)};saveState();refreshAll();showToast(`Slot #${n} kaydedildi!`);}
function adminClearAllSlots(btn){if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Boşalt";}},3000);return;}const e=state.events.find(x=>x.id===$("adm-slot-event-select").value);if(e){e.slots={};saveState();refreshAll();showToast("Boşaltıldı!");}}
function adminApproveApp(id){const a=state.applications.find(x=>x.id===id);if(!a)return;const e=state.events.find(x=>x.id===a.eventId);if(e){let s=parseInt(a.slot,10);if(isNaN(s)||s<1||s>e.maxTeams||e.slots[s]){s=null;for(let i=1;i<=e.maxTeams;i++)if(!e.slots[i]){s=i;break;}}if(!s)return showToast("Boş slot yok!");e.slots[s]={team:a.team,tag:a.tag,owner:a.userNick||"",pubgId:a.pubgId||""};}state.applications=state.applications.filter(x=>x.id!==id);saveState();refreshAll();showToast("Onaylandı ve listeden temizlendi!");}
function adminRejectApp(id){state.applications=state.applications.filter(x=>x.id!==id);saveState();refreshAll();showToast("Reddedildi ve listeden silindi!");}
function adminAddResult(){const e=state.events.find(x=>x.id===$("adm-res-event-select").value),t=$("adm-res-team").value.trim().toUpperCase(),r=parseInt($("adm-res-rank").value,10),k=parseInt($("adm-res-kills").value,10)||0;if(!e||!t||isNaN(r))return showToast("Eksik bilgi!");const p=PLACEMENT_POINTS[r]||0,w=r===1?1:0,ex=e.results.find(x=>x.team===t);if(ex){ex.matches++;ex.wwcd+=w;ex.kills+=k;ex.placement+=p;}else e.results.push({team:t,matches:1,wwcd:w,kills:k,placement:p});e.status="completed";e.type="completed";saveState();refreshAll();showToast("Puan eklendi!");}
function renderAdminResults(){const e=state.events.find(x=>x.id===$("adm-res-event-select").value);$("adm-results-list").innerHTML=e&&e.results.length?e.results.map((r,i)=>`<div class="p-2 rounded bg-white/5 flex justify-between text-xs"><span>${esc(r.team)} · ${r.kills+r.placement} P</span><button onclick="adminDelRes('${e.id}',${i})" class="text-red-400 font-bold">Sil</button></div>`).join(""):"Kayıt yok.";}
function adminDelRes(id,i){const e=state.events.find(x=>x.id===id);if(e){e.results.splice(i,1);saveState();refreshAll();}}
function adminToggleVerifyTeam(id){const t=state.teams.find(x=>x.id===id);if(t){t.verified=!t.verified;saveState();refreshAll();}}
function adminDeleteTeam(id){state.teams=state.teams.filter(x=>x.id!==id);saveState();refreshAll();}
function copyGitHubExport(){navigator.clipboard?.writeText(JSON.stringify(state,null,2)).then(()=>showToast("Kopyalandı!"));}
function resetAllDemoData(btn){if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Sıfırla";}},3000);return;}state=structuredClone(DEFAULT_STATE);saveState();refreshAll();showToast("Sıfırlandı!");}
syncAdminUI();
