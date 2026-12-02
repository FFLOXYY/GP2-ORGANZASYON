const NOTIF_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2notif.json";

document.getElementById("nav-admin-badge")?.insertAdjacentHTML("beforebegin",`<button onclick="askNotifPerm()" title="Bildirimleri Aç" class="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">🔔</button>`);

$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`
  <div class="card p-4 border-amber-500/35 space-y-2.5">
    <div class="text-xs font-bold text-amber-300">📣 HERKESE ETİKET & BİLDİRİM AT</div>
    <div class="flex flex-wrap gap-1.5">
      <button onclick="sendGlobalNotif('⏳ Oda Kuruluyor!','@Herkes Scrim saatine az kaldı, oda kuruluyor! Hazır olun.')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">⏳ Oda Kuruluyor</button>
      <button onclick="sendGlobalNotif('🔑 Oda Kodu Geldi!','@Herkes Oda ID & Şifre gelmiştir! Pass yerinden kontrol edin.')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 text-emerald-300 text-xs font-bold">🔑 Oda Kodu Geldi</button>
      <button onclick="sendGlobalNotif('📋 Slotlar Geldi!','@Herkes Yeni scrim slotları açılmıştır / gelmiştir!')" class="px-2.5 py-1.5 rounded-lg bg-red-600/25 text-red-300 text-xs font-bold">📋 Slotlar Geldi</button>
    </div>
    <div class="flex gap-2">
      <input id="custom-notif-inp" placeholder="@Herkes Özel bildirim mesajı yaz..." class="inp text-xs flex-1" />
      <button onclick="sendCustomNotif()" class="btn bg-amber-500 text-black">Gönder</button>
    </div>
  </div>`);

function askNotifPerm(){
  if(!("Notification"in window))return showToast("Tarayıcın bildirim desteklemiyor.");
  Notification.requestPermission().then(p=>showToast(p==="granted"?"🔔 Bildirimler açıldı!":"Bildirim izni verilmedi."));
}

function fireGP2Notif(title,body){
  navigator.vibrate?.([200,100,200]);
  let b=$("gp2-live-alert");
  if(!b){b=document.createElement("div");b.id="gp2-live-alert";b.className="fixed top-3 inset-x-3 max-w-md mx-auto z-[99] card p-3.5 border-amber-500 shadow-2xl flex justify-between items-start gap-2";document.body.appendChild(b);}
  b.innerHTML=`<div><div class="text-xs font-bold text-amber-400">🔔 ${esc(title)}</div><div class="text-xs mt-0.5">${esc(body)}</div></div><button onclick="this.parentElement.remove()" class="text-lg leading-none">&times;</button>`;
  clearTimeout(b._t);b._t=setTimeout(()=>b?.remove(),8000);
  if("Notification"in window&&Notification.permission==="granted"){
    if(navigator.serviceWorker?.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"IMG-20261201-WA0008.jpg"})).catch(()=>{});
    else try{new Notification(title,{body,icon:"IMG-20261201-WA0008.jpg"});}catch{}
  }
}

function sendGlobalNotif(title,body){
  const item={id:Date.now(),title,body};
  localStorage.setItem("gp2_last_notif",String(item.id));
  fetch(NOTIF_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}).then(()=>{fireGP2Notif(title,body);showToast("Bildirim herkese gönderildi!");});
}
function sendCustomNotif(){const v=$("custom-notif-inp").value.trim();if(!v)return showToast("Mesaj yaz!");$("custom-notif-inp").value="";sendGlobalNotif("📣 GP2 Duyuru",v);}

function checkLiveNotifs(){
  fetch(NOTIF_URL).then(r=>r.json()).then(d=>{
    if(d&&d.id&&String(d.id)!==localStorage.getItem("gp2_last_notif")&&(Date.now()-d.id)<600000){
      localStorage.setItem("gp2_last_notif",String(d.id));fireGP2Notif(d.title,d.body);
    }
  }).catch(()=>{});
  state.events.forEach(ev=>{
    const diff=new Date(ev.date).getTime()-Date.now();
    if(ev.status==="open"&&diff>0&&diff<=1800000&&!localStorage.getItem("gp2_soon_"+ev.id)){
      localStorage.setItem("gp2_soon_"+ev.id,"1");
      fireGP2Notif("⏳ Scrim Saatine Az Kaldı!",`${ev.title} başlamak üzere, oda kuruluyor!`);
    }
    const prevRid=localStorage.getItem("gp2_rid_"+ev.id);
    if(ev.roomId&&prevRid!==null&&prevRid!==ev.roomId)fireGP2Notif("🔑 Oda Kodu Geldi!",`${ev.title} oda kodu gelmiştir! Pass yerinden bak.`);
    if(ev.roomId!==undefined)localStorage.setItem("gp2_rid_"+ev.id,ev.roomId||"");
  });
}
setInterval(checkLiveNotifs,5000);setTimeout(checkLiveNotifs,1500);
// SON-BILDIRIM
