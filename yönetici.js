$("view-yonetici").innerHTML=`
  <div id="admin-gate-box" class="max-w-md mx-auto card p-6 border-amber-500/30">
    <div class="text-3xl mb-2">👑</div><h2 class="font-display font-bold text-3xl mb-1">Yönetici Girişi</h2>
    <p class="text-xs text-zinc-400 mb-4">Yönetici şifreni gir.</p>
    <form onsubmit="handleAdminLogin(event)" class="space-y-3"><input id="admin-password-input" required type="password" placeholder="Şifre" class="inp" /><button type="submit" class="btn bg-amber-500 text-black w-full py-3">Giriş Yap</button></form>
  </div>
  <div id="admin-dashboard-box" class="hidden space-y-5">
    <div class="card p-5 border-amber-500/30 flex flex-wrap justify-between items-center gap-3">
      <div><div class="text-xs font-bold text-amber-300" id="adm-role-title">👑 YÖNETİCİ</div><h2 class="font-display font-bold text-2xl" id="adm-role-sub">Hoş Geldin!</h2></div>
      <div class="flex gap-2"><button onclick="copyGitHubExport()" class="btn bg-white text-black">Yedek</button><button onclick="logoutAdmin()" class="btn bg-red-600 text-white">Çıkış</button></div>
    </div>
    <div class="flex flex-wrap gap-2">
      <button onclick="switchAdminSubTab('genel',this)" class="adm-sub-btn btn bg-amber-500 text-black">Genel</button>
      <button onclick="switchAdminSubTab('etkinlik',this)" class="adm-sub-btn btn bg-white/5">Scrim & Oda</button>
      <button onclick="switchAdminSubTab('slot',this)" class="adm-sub-btn btn bg-white/5">Slotlar</button>
      <button onclick="switchAdminSubTab('ss',this)" class="adm-sub-btn btn bg-white/5 text-emerald-300">📸 SS'ler</button>
      <button onclick="switchAdminSubTab('basvuru',this)" class="adm-sub-btn btn bg-white/5">Başvuru (<span id="adm-app-count">0</span>)</button>
      <button onclick="switchAdminSubTab('result',this)" class="adm-sub-btn btn bg-white/5">Result & MVP</button>
      <button onclick="switchAdminSubTab('takimlar',this)" class="adm-sub-btn btn bg-white/5">Takımlar & Ban</button>
      <button id="btn-sub-head" onclick="switchAdminSubTab('head',this)" class="hidden adm-sub-btn btn bg-amber-500/20 text-amber-300 border border-amber-500/40">👑 Baş Admin</button>
    </div>
    <div id="adm-sub-genel" class="adm-sub-panel card p-5 space-y-3">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div><label class="text-xs text-zinc-400">Duyuru Bandı</label><input id="cfg-announcement" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">WhatsApp No</label><input id="cfg-wp-num" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">WhatsApp Link</label><input id="cfg-wp-link" class="inp mt-1" /></div>
        <div><label class="text-xs text-zinc-400">Instagram Link</label><input id="cfg-ig-link" class="inp mt-1" /></div>
        <div class="md:col-span-2"><label class="text-xs text-zinc-400">📺 Canlı Yayın Linki (YouTube/Kick)</label><input id="cfg-live-link" placeholder="https://..." class="inp mt-1" /></div>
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
    <div id="adm-sub-result" class="adm-sub-panel hidden space-y-5">
      <div class="card p-5 space-y-4"><div class="grid grid-cols-2 sm:grid-cols-6 gap-2"><select id="adm-res-event-select" onchange="renderAdminResults()" class="col-span-2 inp"></select><input id="adm-res-team" placeholder="Takım" class="col-span-2 sm:col-span-1 inp" /><input id="adm-res-rank" type="number" min="1" max="25" placeholder="Sıra" class="inp" /><input id="adm-res-kills" type="number" min="0" placeholder="Kill" class="inp" /><button onclick="adminAddResult()" class="btn bg-amber-500 text-black">+ Ekle</button></div><div id="adm-results-list" class="space-y-2"></div></div>
      <div class="card p-5 space-y-3 border-amber-500/30"><h3 class="font-bold text-sm text-amber-300">👑 MVP Belirle & Şablona Yaz</h3><div class="grid grid-cols-2 sm:grid-cols-3 gap-2"><input id="mvp-name" placeholder="Oyuncu Adı *" class="inp text-xs" /><input id="mvp-team" placeholder="Takım" class="inp text-xs" /><input id="mvp-kd" placeholder="K/D (4.5)" class="inp text-xs" /><input id="mvp-kills" placeholder="Kills (18)" class="inp text-xs" /><input id="mvp-adr" placeholder="ADR (850)" class="inp text-xs" /><input id="mvp-rating" placeholder="Rating (98.5)" class="inp text-xs" /></div><input id="mvp-photo" type="file" accept="image/*" class="inp text-xs" /><div class="flex gap-2"><button onclick="adminSaveMVP()" class="btn bg-emerald-600 text-white flex-1">MVP Kaydet</button><button onclick="downloadMVPPNG()" class="btn bg-amber-500 text-black">MVP PNG İndir</button></div></div>
    </div>
    <div id="adm-sub-takimlar" class="adm-sub-panel hidden card p-5 space-y-3"><h3 class="font-bold text-sm text-zinc-300">Kayıtlı Takımlar & Ban</h3><div id="adm-teams-list" class="space-y-2.5"></div></div>
    <div id="adm-sub-head" class="adm-sub-panel hidden card p-5 space-y-5"></div>
  </div>`;

let adminRole=localStorage.getItem("gp2_admin_role")||"sub",adminName=localStorage.getItem("gp2_admin_name")||"Yönetici";
const needP=k=>{if(typeof hasPerm==="function"&&!hasPerm(k)){showToast("🔒 Bu işlem Baş Admin tarafından kısıtlandı!");return false;}return true;};

function syncAdminUI(){
  const isHead=isAdmin&&adminRole==="head";
  $("admin-active-ribbon").classList.toggle("hidden",!isAdmin);$("nav-admin-badge").classList.toggle("hidden",!isAdmin);$("nav-admin-badge").classList.toggle("flex",isAdmin);
  $("admin-gate-box").classList.toggle("hidden",isAdmin);$("admin-dashboard-box").classList.toggle("hidden",!isAdmin);
  $("nav-admin-badge").textContent=isHead?"👑 Baş Admin":"🛡️";$("bnav-admin-label").textContent=!isAdmin?"Yönetici":(isHead?"Baş Admin 👑":"Yönetici 🛡️");
  $("btn-sub-head")?.classList.toggle("hidden",!isHead);
  if(!isHead&&$("adm-sub-head")&&!$("adm-sub-head").classList.contains("hidden"))switchAdminSubTab("genel");
  const rib=$("admin-active-ribbon").querySelector("span");if(rib)rib.textContent=isHead?"👑 BAŞ ADMİN MODU AKTİF":`🛡️ YÖNETİCİ AKTİF (${adminName})`;
  if(isAdmin){$("adm-role-title").textContent=isHead?"👑 BAŞ ADMİN YETKİSİ":"🛡️ YARDIMCI YÖNETİCİ";$("adm-role-sub").textContent=isHead?"Hoş Geldin, Baş Admin!":`Hoş Geldin, ${adminName}`;$("cfg-announcement").value=state.settings.announcement;$("cfg-wp-num").value=state.settings.whatsappNumber;$("cfg-wp-link").value=state.settings.whatsappGroup;$("cfg-ig-link").value=state.settings.instagramLink;$("cfg-live-link").value=state.settings.liveLink||"";renderAdminAll();if(isHead&&typeof renderHeadAdminPanel==="function")renderHeadAdminPanel();}
  renderEvents();renderSlots();
}

function handleAdminLogin(e){e.preventDefault();const pw=$("admin-password-input").value.trim();if(typeof verifyAdminLogin==="function")verifyAdminLogin(pw);else showToast("Yükleniyor, tekrar dene.");}
function logoutAdmin(){isAdmin=false;localStorage.removeItem("gp2_is_admin");localStorage.removeItem("gp2_admin_role");localStorage.removeItem("gp2_admin_name");localStorage.removeItem("gp2_admin_sid");syncAdminUI();showToast("Çıkış yapıldı.");}
function switchAdminSubTab(n,btn){if(n==="head"&&adminRole!=="head")return;document.querySelectorAll(".adm-sub-panel").forEach(p=>p.classList.add("hidden"));$("adm-sub-"+n).classList.remove("hidden");document.querySelectorAll(".adm-sub-btn").forEach(b=>b.className="adm-sub-btn btn bg-white/5");if(btn)btn.className="adm-sub-btn btn bg-amber-500 text-black";if(n==="ss"&&typeof renderAdminSS==="function")renderAdminSS();if(n==="head"&&typeof renderHeadAdminPanel==="function")renderHeadAdminPanel();}
function saveSiteSettings(){if(!needP("canSettings"))return;state.settings={...state.settings,announcement:$("cfg-announcement").value.trim(),whatsappNumber:$("cfg-wp-num").value.trim(),whatsappGroup:$("cfg-wp-link").value.trim(),instagramLink:$("cfg-ig-link").value.trim(),liveLink:$("cfg-live-link").value.trim()};saveState();applySettings();showToast("Kaydedildi!");}

function renderAdminAll(){
  if(!isAdmin)return;populateSelects();
  $("adm-events-list").innerHTML=state.events.map(ev=>`<div class="card p-4 space-y-2"><div class="flex flex-wrap justify-between gap-2"><strong>${esc(ev.title)}</strong><div class="flex flex-wrap gap-1.5"><button onclick="adminToggleStatus('${ev.id}')" class="px-2 py-1 rounded bg-white/10 text-xs text-amber-300 font-bold">${ev.status==="open"?"Bitir":"Aç"}</button><button onclick="adminCancelEvent('${ev.id}')" class="px-2 py-1 rounded bg-orange-500/20 text-xs text-orange-300 font-bold">${ev.status==="cancelled"?"Aç":"İptal Et"}</button><button onclick="adminDeleteEvent('${ev.id}',this)" class="px-2 py-1 rounded bg-red-600/25 text-xs text-red-300 font-bold">Sil</button></div></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><input id="rid-${ev.id}" value="${esc(ev.roomId||"")}" placeholder="Oda ID" class="inp text-xs" /><input id="rps-${ev.id}" value="${esc(ev.roomPass||"")}" placeholder="Şifre" class="inp text-xs" /><div class="flex gap-2"><button onclick="adminSaveRoom('${ev.id}')" class="btn bg-emerald-600 text-white flex-1">Kaydet</button><button onclick="adminCopyRoomMsg('${ev.id}')" class="btn bg-amber-500 text-black">Kopyala</button></div></div></div>`).join("");
  renderAdminSlots();$("adm-app-count").textContent=state.applications.length;
  $("adm-applications-list").innerHTML=state.applications.length?state.applications.map(a=>`<div class="p-3 rounded-xl bg-white/5 flex flex-wrap justify-between gap-2 text-xs"><div><strong>${esc(a.team)}</strong> · ${esc(a.eventTitle)} · #${esc(a.slot||"Oto")}</div><div class="flex gap-1.5"><button onclick="adminApproveApp('${a.id}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">Onayla</button><button onclick="adminRejectApp('${a.id}')" class="px-2.5 py-1 rounded bg-red-600/30 font-bold">Reddet</button></div></div>`).join(""):"Bekleyen başvuru yok.";
  renderAdminResults();
  $("adm-teams-list").innerHTML=state.teams.map(t=>{const b=isBanned(t);return`<div class="p-3 rounded-xl bg-white/5 space-y-2 text-xs"><div class="flex flex-wrap justify-between gap-2"><div><strong>${esc(t.name)} [${esc(t.tag)}]</strong> · ${esc(t.captain)} ${b?`<span class="px-2 py-0.5 rounded bg-red-600 text-white font-bold">🚫 ${banLeft(t)}</span>`:""}</div><div class="flex gap-1.5"><button onclick="adminToggleVerifyTeam('${t.id}')" class="px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-bold">${t.verified?"Kaldır":"Onayla"}</button><button onclick="adminDeleteTeam('${t.id}')" class="px-2 py-1 rounded bg-red-600/20 text-red-300 font-bold">Sil</button></div></div><div class="flex flex-wrap gap-1.5 items-center pt-1 border-t border-white/10"><select id="ban-dur-${t.id}" class="inp !w-auto !py-1 !px-2 text-xs"><option value="1">1 Gün</option><option value="2">2 Gün</option><option value="3">3 Gün</option><option value="7">7 Gün</option><option value="14">14 Gün</option><option value="perma">Perma Ban</option></select><button onclick="adminBanTeam('${t.id}')" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">🚫 Banla</button>${b?`<button onclick="adminUnbanTeam('${t.id}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">✔ Kaldır</button>`:""}</div></div>`;}).join("");
  if(typeof renderAdminSS==="function")renderAdminSS();
}
syncAdminUI();
