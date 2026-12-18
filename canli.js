document.getElementById("nav-admin-badge")?.insertAdjacentHTML("beforebegin",`<button id="gp2-notif-btn" onclick="askNotifPerm()" title="Bildirimleri Aç" class="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">🔔</button>`);
$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`<div class="card p-4 border-amber-500/35 space-y-2.5"><div class="text-xs font-bold text-amber-300">📣 HERKESE ETİKET & BİLDİRİM AT</div><div class="flex flex-wrap gap-1.5"><button onclick="sendGlobalNotif('⏳ Oda Kuruluyor!','@Herkes Scrim saatine az kaldı, oda kuruluyor!')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">⏳ Oda Kuruluyor</button><button onclick="sendGlobalNotif('🔑 Oda Kodu Geldi!','@Herkes Oda ID & Şifre geldi! Pass yerinden bak.')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 text-emerald-300 text-xs font-bold">🔑 Oda Kodu Geldi</button><button onclick="sendGlobalNotif('📋 Slotlar Geldi!','@Herkes Yeni scrim slotları açılmıştır!')" class="px-2.5 py-1.5 rounded-lg bg-red-600/25 text-red-300 text-xs font-bold">📋 Slotlar Geldi</button></div><div class="flex gap-2"><input id="custom-notif-inp" placeholder="@Herkes Özel mesaj..." class="inp text-xs flex-1" /><button onclick="sendCustomNotif()" class="btn bg-amber-500 text-black">Gönder</button></div></div>`);

function syncNotifBtn(){const b=$("gp2-notif-btn");if(!b||!("Notification"in window))return;if(Notification.permission==="granted"){b.textContent="🔔 Açık";b.className="px-2 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold";}}
syncNotifBtn();

function updateLiveBanner(){const u=fixUrl(state.settings.liveLink);let bar=$("gp2-live-strip");if(!u){bar?.remove();return;}if(!bar){bar=document.createElement("div");bar.id="gp2-live-strip";bar.className="bg-red-600/25 border-b border-red-500/40 px-4 py-1.5 text-center text-xs";document.querySelector("header")?.insertAdjacentElement("afterend",bar);}bar.innerHTML=`<button onclick="openLivePlayer()" class="inline-flex items-center gap-2 font-bold text-red-200"><span class="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>🔴 ŞU AN CANLI YAYINDAYIZ — SİTE İÇİNDE İZLE 📺</button>`;}
function openLivePlayer(){const u=fixUrl(state.settings.liveLink);if(!u)return;const yt=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/|embed\/))([a-zA-Z0-9_-]{11})/);if(!yt){window.open(u,"_blank");return;}let m=$("gp2-live-modal");if(!m){m=document.createElement("div");m.id="gp2-live-modal";m.className="fixed inset-0 z-[75] hidden items-center justify-center bg-black/90 p-3";document.body.appendChild(m);}m.innerHTML=`<div class="card max-w-2xl w-full p-4 relative space-y-3"><div class="flex justify-between items-center"><span class="text-xs font-bold text-red-400">🔴 GP2 CANLI YAYIN</span><button onclick="$('gp2-live-modal').innerHTML='';$('gp2-live-modal').classList.add('hidden')" class="text-2xl">&times;</button></div><div class="aspect-video w-full rounded-xl overflow-hidden bg-black"><iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1" class="w-full h-full" allowfullscreen></iframe></div><a href="${esc(u)}" target="_blank" class="btn bg-red-600 text-white w-full block text-center">YouTube'da Aç</a></div>`;m.classList.remove("hidden");m.classList.add("flex");}

function askNotifPerm(){if(!("Notification"in window))return fireGP2Notif("🔔 Site İçi Bildirim Açık","Chrome'dan açarsan telefon çubuğuna da düşer!");if(Notification.permission==="granted")return fireGP2Notif("🔔 Bildirimler Açık!","Oda kodu ve duyurular telefonuna düşecek.");if(Notification.permission==="denied")return fireGP2Notif("🔒 Tarayıcı İzni Engelli","Adres çubuğunun solundaki ayar simgesinden Bildirimler → İzin Ver yap.");Notification.requestPermission().then(p=>{syncNotifBtn();if(p==="granted")fireGP2Notif("🔔 Bildirimler Açıldı!","Duyurular telefonuna gelecek.");else showToast("İzin verilmedi.");}).catch(()=>showToast("Chrome'dan dene."));}
function fireGP2Notif(title,body){navigator.vibrate?.([200,100,200]);let b=$("gp2-live-alert");if(!b){b=document.createElement("div");b.id="gp2-live-alert";b.className="fixed top-3 inset-x-3 max-w-md mx-auto z-[99] card p-3.5 border-amber-500 shadow-2xl flex justify-between items-start gap-2";document.body.appendChild(b);}b.innerHTML=`<div><div class="text-xs font-bold text-amber-400">🔔 ${esc(title)}</div><div class="text-xs mt-0.5">${esc(body)}</div></div><button onclick="this.parentElement.remove()" class="text-lg leading-none">&times;</button>`;clearTimeout(b._t);b._t=setTimeout(()=>b?.remove(),8000);if("Notification"in window&&Notification.permission==="granted"){if("serviceWorker"in navigator)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"IMG-20261204-WA0000.jpg",vibrate:[200,100,200]})).catch(()=>{try{new Notification(title,{body,icon:"IMG-20261204-WA0000.jpg"});}catch{}});else try{new Notification(title,{body,icon:"IMG-20261204-WA0000.jpg"});}catch{}}}
function sendGlobalNotif(title,body){if(!needP("canNotif"))return;const item={id:Date.now(),title,body};localStorage.setItem("gp2_last_notif",String(item.id));fetch(NOTIF_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}).then(()=>{fireGP2Notif(title,body);showToast("Bildirim gönderildi!");});}
function sendCustomNotif(){const v=$("custom-notif-inp").value.trim();if(!v)return showToast("Mesaj yaz!");$("custom-notif-inp").value="";sendGlobalNotif("📣 GP2 Duyuru",v);}

let _pendTm=null;
function startPendingPoll(){clearInterval(_pendTm);_pendTm=setInterval(checkPendingAdmin,3000);}
async function checkPendingAdmin(){
  const psid=localStorage.getItem("gp2_pending_sid");if(!psid||isAdmin){clearInterval(_pendTm);return;}
  const cfg=await getAdminCfg();
  if(cfg.active?.[psid]){
    clearInterval(_pendTm);localStorage.removeItem("gp2_pending_sid");
    isAdmin=true;adminRole="sub";adminName=cfg.active[psid].name;
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","sub");localStorage.setItem("gp2_admin_name",adminName);localStorage.setItem("gp2_admin_sid",psid);
    resetAdminGate();syncAdminUI();showToast(`👑 Baş Admin onayladı! Hoş geldin ${adminName}`);
  }else if(!cfg.pending?.[psid]){
    clearInterval(_pendTm);localStorage.removeItem("gp2_pending_sid");resetAdminGate();showToast("❌ Giriş isteğiniz Baş Admin tarafından reddedildi!");
  }
}

async function checkLiveNotifs(){
  updateLiveBanner();
  if(!isAdmin&&localStorage.getItem("gp2_pending_sid"))checkPendingAdmin();
  if(isAdmin&&adminRole==="head"){
    const cfg=await getAdminCfg();
    Object.values(cfg.pending||{}).forEach(p=>{if(!localStorage.getItem("gp2_pseen_"+p.sid)){localStorage.setItem("gp2_pseen_"+p.sid,"1");fireGP2Notif("⏳ Yönetici Onayı Bekliyor!",`${p.name} (${p.dev}) giriş onayı istiyor!`);if(!$("adm-sub-head")?.classList.contains("hidden"))renderHeadAdminPanel();}});
  }
  if(isAdmin&&adminRole==="sub"){
    const cfg=await getAdminCfg(),sid=localStorage.getItem("gp2_admin_sid")||"",ig=getMyIg(),dv=getDevId();
    if(!cfg.active?.[sid]||cfg.kicked.some(k=>(k.devId&&k.devId===dv)||k.sid===sid||(ig&&k.nick===ig))){localStorage.setItem("gp2_kicked","1");logoutAdmin();showToast("🚫 Yönetici yetkiniz Baş Admin tarafından alındı!");}
  }
  fetch(NOTIF_URL).then(r=>r.json()).then(d=>{if(d&&d.id&&String(d.id)!==localStorage.getItem("gp2_last_notif")&&(Date.now()-d.id)<600000){localStorage.setItem("gp2_last_notif",String(d.id));fireGP2Notif(d.title,d.body);}}).catch(()=>{});
  state.events.forEach(ev=>{const diff=new Date(ev.date).getTime()-Date.now();if(ev.status==="open"&&diff>0&&diff<=1800000&&!localStorage.getItem("gp2_soon_"+ev.id)){localStorage.setItem("gp2_soon_"+ev.id,"1");fireGP2Notif("⏳ Scrim Saatine Az Kaldı!",`${ev.title} başlamak üzere, oda kuruluyor!`);}const prevRid=localStorage.getItem("gp2_rid_"+ev.id);if(ev.roomId&&prevRid!==null&&prevRid!==ev.roomId)fireGP2Notif("🔑 Oda Kodu Geldi!",`${ev.title} oda kodu gelmiştir!`);if(ev.roomId!==undefined)localStorage.setItem("gp2_rid_"+ev.id,ev.roomId||"");});
}
if(isAdmin){renderAdminAll();if(adminRole==="head"&&typeof renderHeadAdminPanel==="function")renderHeadAdminPanel();}
if(!isAdmin&&localStorage.getItem("gp2_pending_sid"))startPendingPoll();
setInterval(checkLiveNotifs,5000);setTimeout(checkLiveNotifs,1500);
// SON-CANLI
