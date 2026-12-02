const NOTIF_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2notif.json";
const ADM_CFG_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2admin.json";

document.getElementById("nav-admin-badge")?.insertAdjacentHTML("beforebegin",`<button onclick="askNotifPerm()" title="Bildirimleri Aç" class="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">🔔</button>`);
$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`<div class="card p-4 border-amber-500/35 space-y-2.5"><div class="text-xs font-bold text-amber-300">📣 HERKESE ETİKET & BİLDİRİM AT</div><div class="flex flex-wrap gap-1.5"><button onclick="sendGlobalNotif('⏳ Oda Kuruluyor!','@Herkes Scrim saatine az kaldı, oda kuruluyor!')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">⏳ Oda Kuruluyor</button><button onclick="sendGlobalNotif('🔑 Oda Kodu Geldi!','@Herkes Oda ID & Şifre geldi! Pass yerinden bak.')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 text-emerald-300 text-xs font-bold">🔑 Oda Kodu Geldi</button><button onclick="sendGlobalNotif('📋 Slotlar Geldi!','@Herkes Yeni scrim slotları açılmıştır!')" class="px-2.5 py-1.5 rounded-lg bg-red-600/25 text-red-300 text-xs font-bold">📋 Slotlar Geldi</button></div><div class="flex gap-2"><input id="custom-notif-inp" placeholder="@Herkes Özel mesaj..." class="inp text-xs flex-1" /><button onclick="sendCustomNotif()" class="btn bg-amber-500 text-black">Gönder</button></div></div>`);

async function getAdminCfg(){try{const d=await fetch(ADM_CFG_URL).then(r=>r.json());return{headPass:d?.headPass||ADMIN_PASSWORD,admins:Array.isArray(d?.admins)?d.admins:[]};}catch{return{headPass:ADMIN_PASSWORD,admins:[]};}}
async function saveAdminCfg(cfg){await fetch(ADM_CFG_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(cfg)});}

async function verifyAdminLogin(pw){
  const cfg=await getAdminCfg();
  if(pw===cfg.headPass){
    isAdmin=true;adminRole="head";adminName="Baş Admin";
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","head");localStorage.setItem("gp2_admin_name","Baş Admin");localStorage.setItem("gp2_admin_id","head");
    if(typeof logAdminTry==="function")logAdminTry(true);
    $("admin-password-input").value="";syncAdminUI();showToast("👑 Baş Admin girişi yapıldı!");return;
  }
  const sub=cfg.admins.find(a=>a.pass===pw);
  if(sub){
    isAdmin=true;adminRole="sub";adminName=sub.name;
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","sub");localStorage.setItem("gp2_admin_name",sub.name);localStorage.setItem("gp2_admin_id",sub.id);
    if(typeof logAdminTry==="function")logAdminTry(true);
    $("admin-password-input").value="";syncAdminUI();showToast(`🛡️ Yönetici girişi (${sub.name})!`);return;
  }
  if(typeof logAdminTry==="function")logAdminTry(false);
  showToast("Hatalı şifre!");
}

async function renderHeadAdminPanel(){
  const box=$("adm-sub-head");if(!box||adminRole!=="head")return;
  const cfg=await getAdminCfg();
  box.innerHTML=`
    <div class="space-y-2 border-b border-white/10 pb-4">
      <h3 class="font-bold text-sm text-amber-300">🔐 Baş Admin Şifreni Değiştir</h3>
      <div class="flex gap-2"><input id="new-head-pass" type="text" placeholder="Yeni Baş Admin Şifresi" class="inp text-xs flex-1" /><button onclick="adminChangeHeadPass()" class="btn bg-amber-500 text-black">Değiştir</button></div>
    </div>
    <div class="space-y-3">
      <h3 class="font-bold text-sm text-emerald-300">🛡️ Yönetici Ekle (Kendi Şifresiyle Girsin)</h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input id="sub-adm-name" placeholder="Yönetici Adı (Örn: Lord)" class="inp text-xs" />
        <input id="sub-adm-pass" placeholder="Giriş Şifresi" class="inp text-xs" />
        <button onclick="adminAddSub()" class="btn bg-emerald-600 text-white">+ Yönetici Yap</button>
      </div>
      <div class="space-y-2 pt-2">${cfg.admins.length?cfg.admins.map(a=>`<div class="p-3 rounded-xl bg-white/5 flex justify-between items-center text-xs"><div><strong>🛡️ ${esc(a.name)}</strong> · Şifre: <span class="text-amber-300">${esc(a.pass)}</span></div><button onclick="adminKickSub('${a.id}')" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">Yöneticilikten At</button></div>`).join(""):"<p class='text-xs text-zinc-500'>Henüz eklediğin yönetici yok.</p>"}</div>
    </div>`;
}

async function adminChangeHeadPass(){const v=$("new-head-pass").value.trim();if(v.length<4)return showToast("En az 4 karakter yaz!");const cfg=await getAdminCfg();cfg.headPass=v;await saveAdminCfg(cfg);$("new-head-pass").value="";showToast("Baş Admin şifresi değiştirildi!");}
async function adminAddSub(){const name=$("sub-adm-name").value.trim(),pass=$("sub-adm-pass").value.trim();if(!name||!pass)return showToast("Ad ve şifre gir!");const cfg=await getAdminCfg();if(pass===cfg.headPass||cfg.admins.some(a=>a.pass===pass))return showToast("Bu şifre zaten kullanılıyor!");cfg.admins.push({id:"adm-"+Date.now(),name,pass});await saveAdminCfg(cfg);renderHeadAdminPanel();showToast(`${name} yönetici yapıldı!`);}
async function adminKickSub(id){const cfg=await getAdminCfg();cfg.admins=cfg.admins.filter(a=>a.id!==id);await saveAdminCfg(cfg);renderHeadAdminPanel();showToast("Yöneticilikten atıldı!");}

function askNotifPerm(){if(!("Notification"in window))return showToast("Tarayıcın bildirim desteklemiyor.");Notification.requestPermission().then(p=>showToast(p==="granted"?"🔔 Bildirimler açıldı!":"İzin verilmedi."));}
function fireGP2Notif(title,body){navigator.vibrate?.([200,100,200]);let b=$("gp2-live-alert");if(!b){b=document.createElement("div");b.id="gp2-live-alert";b.className="fixed top-3 inset-x-3 max-w-md mx-auto z-[99] card p-3.5 border-amber-500 shadow-2xl flex justify-between items-start gap-2";document.body.appendChild(b);}b.innerHTML=`<div><div class="text-xs font-bold text-amber-400">🔔 ${esc(title)}</div><div class="text-xs mt-0.5">${esc(body)}</div></div><button onclick="this.parentElement.remove()" class="text-lg leading-none">&times;</button>`;clearTimeout(b._t);b._t=setTimeout(()=>b?.remove(),8000);if("Notification"in window&&Notification.permission==="granted"){if(navigator.serviceWorker?.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"IMG-20261201-WA0008.jpg"})).catch(()=>{});else try{new Notification(title,{body,icon:"IMG-20261201-WA0008.jpg"});}catch{}}}
function sendGlobalNotif(title,body){const item={id:Date.now(),title,body};localStorage.setItem("gp2_last_notif",String(item.id));fetch(NOTIF_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}).then(()=>{fireGP2Notif(title,body);showToast("Bildirim gönderildi!");});}
function sendCustomNotif(){const v=$("custom-notif-inp").value.trim();if(!v)return showToast("Mesaj yaz!");$("custom-notif-inp").value="";sendGlobalNotif("📣 GP2 Duyuru",v);}

async function checkLiveNotifs(){
  if(isAdmin&&adminRole==="sub"){const cfg=await getAdminCfg(),myId=localStorage.getItem("gp2_admin_id");if(!cfg.admins.some(a=>a.id===myId)){logoutAdmin();showToast("Yönetici yetkiniz Baş Admin tarafından alındı!");}}
  fetch(NOTIF_URL).then(r=>r.json()).then(d=>{if(d&&d.id&&String(d.id)!==localStorage.getItem("gp2_last_notif")&&(Date.now()-d.id)<600000){localStorage.setItem("gp2_last_notif",String(d.id));fireGP2Notif(d.title,d.body);}}).catch(()=>{});
  state.events.forEach(ev=>{const diff=new Date(ev.date).getTime()-Date.now();if(ev.status==="open"&&diff>0&&diff<=1800000&&!localStorage.getItem("gp2_soon_"+ev.id)){localStorage.setItem("gp2_soon_"+ev.id,"1");fireGP2Notif("⏳ Scrim Saatine Az Kaldı!",`${ev.title} başlamak üzere, oda kuruluyor!`);}const prevRid=localStorage.getItem("gp2_rid_"+ev.id);if(ev.roomId&&prevRid!==null&&prevRid!==ev.roomId)fireGP2Notif("🔑 Oda Kodu Geldi!",`${ev.title} oda kodu gelmiştir!`);if(ev.roomId!==undefined)localStorage.setItem("gp2_rid_"+ev.id,ev.roomId||"");});
}
if(isAdmin&&adminRole==="head")renderHeadAdminPanel();
setInterval(checkLiveNotifs,5000);setTimeout(checkLiveNotifs,1500);
// SON-BILDIRIM
