const NOTIF_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2notif.json";

document.getElementById("nav-admin-badge")?.insertAdjacentHTML("beforebegin",`<button id="gp2-notif-btn" onclick="askNotifPerm()" title="Bildirimleri Aç" class="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">🔔</button>`);
$("adm-sub-etkinlik")?.insertAdjacentHTML("afterbegin",`<div class="card p-4 border-amber-500/35 space-y-2.5"><div class="text-xs font-bold text-amber-300">📣 HERKESE ETİKET & BİLDİRİM AT</div><div class="flex flex-wrap gap-1.5"><button onclick="sendGlobalNotif('⏳ Oda Kuruluyor!','@Herkes Scrim saatine az kaldı, oda kuruluyor!')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">⏳ Oda Kuruluyor</button><button onclick="sendGlobalNotif('🔑 Oda Kodu Geldi!','@Herkes Oda ID & Şifre geldi! Pass yerinden bak.')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600/25 text-emerald-300 text-xs font-bold">🔑 Oda Kodu Geldi</button><button onclick="sendGlobalNotif('📋 Slotlar Geldi!','@Herkes Yeni scrim slotları açılmıştır!')" class="px-2.5 py-1.5 rounded-lg bg-red-600/25 text-red-300 text-xs font-bold">📋 Slotlar Geldi</button></div><div class="flex gap-2"><input id="custom-notif-inp" placeholder="@Herkes Özel mesaj..." class="inp text-xs flex-1" /><button onclick="sendCustomNotif()" class="btn bg-amber-500 text-black">Gönder</button></div></div>`);

function syncNotifBtn(){const b=$("gp2-notif-btn");if(!b||!("Notification"in window))return;if(Notification.permission==="granted"){b.textContent="🔔 Açık";b.className="px-2 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold";}}
syncNotifBtn();

function adminBanTeam(id){if(!needP("canBan"))return;const t=state.teams.find(x=>x.id===id);if(!t)return;const d=$("ban-dur-"+id).value;t.banUntil=d==="perma"?"perma":Date.now()+parseInt(d,10)*86400000;saveState();refreshAll();showToast(`${t.name} banlandı!`);}
function adminUnbanTeam(id){if(!needP("canBan"))return;const t=state.teams.find(x=>x.id===id);if(!t)return;delete t.banUntil;saveState();refreshAll();showToast(`${t.name} banı kalktı!`);}
function adminCreateEvent(){if(!needP("canEvents"))return;const t=$("adm-ev-title").value.trim();if(!t)return showToast("Başlık girin!");state.events.unshift({id:"gp2-"+Date.now(),title:t,type:$("adm-ev-type").value,status:"open",map:$("adm-ev-map").value.trim()||"RONDO",prize:$("adm-ev-prize").value.trim()||"Ücretsiz",date:$("adm-ev-date").value?new Date($("adm-ev-date").value).toISOString():new Date(Date.now()+86400000).toISOString(),maxTeams:25,roomId:"",roomPass:"",slots:{},results:[]});$("adm-ev-title").value="";saveState();refreshAll();showToast("Eklendi!");}
function adminDeleteEvent(id,btn){if(!needP("canEvents"))return;if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Sil";}},3000);return;}state.events=state.events.filter(e=>e.id!==id);saveState();refreshAll();showToast("Silindi!");}
function adminCancelEvent(id){if(!needP("canEvents"))return;const e=state.events.find(x=>x.id===id);if(!e)return;e.status=e.status==="cancelled"?"open":"cancelled";saveState();refreshAll();showToast(e.status==="cancelled"?"İptal!":"Açıldı!");}
function adminToggleStatus(id){if(!needP("canEvents"))return;const e=state.events.find(x=>x.id===id);if(e){e.status=e.status==="open"?"completed":"open";e.type=e.status==="completed"?"completed":"scrim";saveState();refreshAll();}}
function adminSaveRoom(id){if(!needP("canRoom"))return;const e=state.events.find(x=>x.id===id);if(e){e.roomId=$("rid-"+id).value;e.roomPass=$("rps-"+id).value;saveState();showToast("Kaydedildi!");}}
function adminCopyRoomMsg(id){if(!needP("canRoom"))return;const e=state.events.find(x=>x.id===id);if(e)navigator.clipboard?.writeText(`🔥 GP2 ODA\n${e.title}\nID: ${$("rid-"+id).value}\nŞifre: ${$("rps-"+id).value}`).then(()=>showToast("Kopyalandı!"));}
function quickAdminEditSlot(evId){if(!needP("canSlots"))return;switchMainTab('yonetici');switchAdminSubTab('slot');$("adm-slot-event-select").value=evId;renderAdminSlots();}
function renderAdminSlots(){const e=state.events.find(x=>x.id===$("adm-slot-event-select").value)||state.events[0];if(!e)return;let h="";for(let i=1;i<=e.maxTeams;i++){const sl=e.slots[i],rsv=sl?.reserved;h+=`<div class="flex gap-1.5 p-2 rounded-xl ${rsv?"bg-amber-500/15 border border-amber-500/40":"bg-white/5"} items-center"><span class="text-amber-400 font-bold w-6 text-xs">#${i}</span><input id="admsl-${i}" value="${esc(sl?.team||"")}" class="inp !py-1 !px-2 text-xs flex-1 min-w-0" /><button onclick="adminSaveSlotItem('${e.id}',${i})" class="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold">Kaydet</button><button onclick="adminToggleReserve('${e.id}',${i})" class="px-2 py-1 rounded ${rsv?"bg-orange-500 text-black":"bg-amber-500/20 text-amber-300"} text-[11px] font-bold">${rsv?"Aç":"🔒"}</button></div>`;}$("adm-slots-editor").innerHTML=h;}
function adminToggleReserve(id,n){if(!needP("canSlots"))return;const e=state.events.find(x=>x.id===id);if(!e)return;if(e.slots[n]?.reserved)delete e.slots[n];else e.slots[n]={team:"REZERVE",tag:"RSV",reserved:true};saveState();refreshAll();showToast(e.slots[n]?.reserved?`Slot #${n} rezerve!`:`Slot #${n} açıldı!`);}
function adminSaveSlotItem(id,n){if(!needP("canSlots"))return;const e=state.events.find(x=>x.id===id);if(!e)return;const v=$("admsl-"+n).value.trim().toUpperCase();if(!v)delete e.slots[n];else if(v==="REZERVE")e.slots[n]={team:"REZERVE",tag:"RSV",reserved:true};else e.slots[n]={team:v,tag:v.slice(0,3)};saveState();refreshAll();showToast(`Slot #${n} kaydedildi!`);}
function adminClearAllSlots(btn){if(!needP("canSlots"))return;if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Boşalt";}},3000);return;}const e=state.events.find(x=>x.id===$("adm-slot-event-select").value);if(e){e.slots={};saveState();refreshAll();showToast("Boşaltıldı!");}}
function adminApproveApp(id){if(!needP("canApps"))return;const a=state.applications.find(x=>x.id===id);if(!a)return;const e=state.events.find(x=>x.id===a.eventId);if(e){let s=parseInt(a.slot,10);if(isNaN(s)||s<1||s>e.maxTeams||e.slots[s]){s=null;for(let i=1;i<=e.maxTeams;i++)if(!e.slots[i]){s=i;break;}}if(!s)return showToast("Boş slot yok!");e.slots[s]={team:a.team,tag:a.tag,contact:a.contact||"",deviceId:a.deviceId||""};}state.applications=state.applications.filter(x=>x.id!==id);saveState();refreshAll();showToast("Onaylandı!");}
function adminRejectApp(id){if(!needP("canApps"))return;state.applications=state.applications.filter(x=>x.id!==id);saveState();refreshAll();showToast("Reddedildi!");}
function adminAddResult(){if(!needP("canResult"))return;const e=state.events.find(x=>x.id===$("adm-res-event-select").value),t=$("adm-res-team").value.trim().toUpperCase(),r=parseInt($("adm-res-rank").value,10),k=parseInt($("adm-res-kills").value,10)||0;if(!e||!t||isNaN(r))return showToast("Eksik bilgi!");const p=PLACEMENT_POINTS[r]||0,w=r===1?1:0,ex=e.results.find(x=>x.team===t);if(ex){ex.matches++;ex.wwcd+=w;ex.kills+=k;ex.placement+=p;}else e.results.push({team:t,matches:1,wwcd:w,kills:k,placement:p});e.status="completed";e.type="completed";saveState();refreshAll();showToast("Puan eklendi!");}
function renderAdminResults(){const e=state.events.find(x=>x.id===$("adm-res-event-select").value);$("adm-results-list").innerHTML=e&&e.results.length?e.results.map((r,i)=>`<div class="p-2 rounded bg-white/5 flex justify-between text-xs"><span>${esc(r.team)} · ${r.kills+r.placement} P</span><button onclick="adminDelRes('${e.id}',${i})" class="text-red-400 font-bold">Sil</button></div>`).join(""):"Kayıt yok.";}
function adminDelRes(id,i){if(!needP("canResult"))return;const e=state.events.find(x=>x.id===id);if(e){e.results.splice(i,1);saveState();refreshAll();}}
function adminToggleVerifyTeam(id){if(!needP("canBan"))return;const t=state.teams.find(x=>x.id===id);if(t){t.verified=!t.verified;saveState();refreshAll();}}
function adminDeleteTeam(id){if(!needP("canBan"))return;state.teams=state.teams.filter(x=>x.id!==id);saveState();refreshAll();}
function copyGitHubExport(){navigator.clipboard?.writeText(JSON.stringify(state,null,2)).then(()=>showToast("Kopyalandı!"));}
function resetAllDemoData(btn){if(!needP("canSettings"))return;if(btn&&btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="Sıfırla";}},3000);return;}state=structuredClone(DEFAULT_STATE);saveState();refreshAll();showToast("Sıfırlandı!");}

function askNotifPerm(){
  if(!("Notification"in window))return fireGP2Notif("🔔 Site İçi Bildirim Açık","Chrome'dan açarsan telefon bildirim çubuğuna da düşer!");
  if(Notification.permission==="granted")return fireGP2Notif("🔔 Bildirimler Zaten Açık!","Yeni duyuru ve oda kodları telefonuna düşecek.");
  if(Notification.permission==="denied")return fireGP2Notif("🔒 Tarayıcı İzni Engelli","Adres çubuğunun solundaki ayar simgesinden Bildirimler → İzin Ver yap.");
  Notification.requestPermission().then(p=>{syncNotifBtn();if(p==="granted")fireGP2Notif("🔔 Bildirimler Açıldı!","Artık oda kodu ve slot bildirimleri telefonuna düşecek.");else showToast("Bildirim izni verilmedi.");}).catch(()=>showToast("Chrome tarayıcısından açıp dene."));
}
function fireGP2Notif(title,body){
  navigator.vibrate?.([200,100,200]);
  let b=$("gp2-live-alert");if(!b){b=document.createElement("div");b.id="gp2-live-alert";b.className="fixed top-3 inset-x-3 max-w-md mx-auto z-[99] card p-3.5 border-amber-500 shadow-2xl flex justify-between items-start gap-2";document.body.appendChild(b);}
  b.innerHTML=`<div><div class="text-xs font-bold text-amber-400">🔔 ${esc(title)}</div><div class="text-xs mt-0.5">${esc(body)}</div></div><button onclick="this.parentElement.remove()" class="text-lg leading-none">&times;</button>`;
  clearTimeout(b._t);b._t=setTimeout(()=>b?.remove(),8000);
  if("Notification"in window&&Notification.permission==="granted"){
    if("serviceWorker"in navigator)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"IMG_20261203_164137_281.jpg",vibrate:[200,100,200]})).catch(()=>{try{new Notification(title,{body,icon:"IMG_20261203_164137_281.jpg"});}catch{}});
    else try{new Notification(title,{body,icon:"IMG_20261203_164137_281.jpg"});}catch{}
  }
}
function sendGlobalNotif(title,body){if(!needP("canNotif"))return;const item={id:Date.now(),title,body};localStorage.setItem("gp2_last_notif",String(item.id));fetch(NOTIF_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}).then(()=>{fireGP2Notif(title,body);showToast("Bildirim gönderildi!");});}
function sendCustomNotif(){const v=$("custom-notif-inp").value.trim();if(!v)return showToast("Mesaj yaz!");$("custom-notif-inp").value="";sendGlobalNotif("📣 GP2 Duyuru",v);}

async function checkLiveNotifs(){
  if(isAdmin&&adminRole==="sub"){
    const cfg=await getAdminCfg(),sid=localStorage.getItem("gp2_admin_sid")||"",ig=getMyIg(),dv=getDevId();
    if(!cfg.active?.[sid]||cfg.kicked.some(k=>(k.devId&&k.devId===dv)||k.sid===sid||(ig&&k.nick===ig))){
      localStorage.setItem("gp2_kicked","1");logoutAdmin();showToast("🚫 Yönetici yetkiniz Baş Admin tarafından alındı!");
    }
  }
  fetch(NOTIF_URL).then(r=>r.json()).then(d=>{if(d&&d.id&&String(d.id)!==localStorage.getItem("gp2_last_notif")&&(Date.now()-d.id)<600000){localStorage.setItem("gp2_last_notif",String(d.id));fireGP2Notif(d.title,d.body);}}).catch(()=>{});
  state.events.forEach(ev=>{const diff=new Date(ev.date).getTime()-Date.now();if(ev.status==="open"&&diff>0&&diff<=1800000&&!localStorage.getItem("gp2_soon_"+ev.id)){localStorage.setItem("gp2_soon_"+ev.id,"1");fireGP2Notif("⏳ Scrim Saatine Az Kaldı!",`${ev.title} başlamak üzere, oda kuruluyor!`);}const prevRid=localStorage.getItem("gp2_rid_"+ev.id);if(ev.roomId&&prevRid!==null&&prevRid!==ev.roomId)fireGP2Notif("🔑 Oda Kodu Geldi!",`${ev.title} oda kodu gelmiştir!`);if(ev.roomId!==undefined)localStorage.setItem("gp2_rid_"+ev.id,ev.roomId||"");});
}
setInterval(checkLiveNotifs,5000);setTimeout(checkLiveNotifs,1500);
// SON-BILDIRIM
