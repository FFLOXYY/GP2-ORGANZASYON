const HEAD_DEF="ÖlümAllahınEmri",ADM_DEF="RayzenGp2org";
const ADM_CFG_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2admin.json";
const ALL_PERMS={canEvents:"Scrim Aç/Sil/İptal",canRoom:"Oda ID & Şifre",canSlots:"Slot & Rezerve",canSS:"SS Gör & Sil",canResult:"Result & MVP",canBan:"Takım Banla/Sil",canSettings:"Site Ayarları",canNotif:"@Herkes Bildirim"};
let admCfg={headPass:HEAD_DEF,admPass:ADM_DEF,admins:[],kicked:[],pending:{},active:{},perms:{canEvents:true,canRoom:true,canSlots:true,canSS:true,canResult:true,canBan:true,canSettings:true,canNotif:true}};

function hasPerm(k){if(!isAdmin)return false;if(adminRole==="head")return true;return admCfg?.perms?.[k]!==false;}
function getDev(){const u=navigator.userAgent;return/Android/i.test(u)?"Android":/iPhone|iPad/i.test(u)?"iPhone":"PC";}

async function getAdminCfg(){
  try{
    const d=await fetch(ADM_CFG_URL).then(r=>r.json());
    if(!d||d.headPass===undefined){await saveAdminCfg(admCfg);return admCfg;}
    admCfg={headPass:d.headPass||HEAD_DEF,admPass:d.admPass!==undefined?d.admPass:ADM_DEF,admins:Array.isArray(d.admins)?d.admins:[],kicked:Array.isArray(d.kicked)?d.kicked:[],pending:d.pending||{},active:d.active||{},perms:{...admCfg.perms,...(d.perms||{})}};
    return admCfg;
  }catch{return admCfg;}
}
async function saveAdminCfg(c){admCfg=c;await fetch(ADM_CFG_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(c)});}

function logAdm(status){
  const ig=getMyIg();
  fetch("https://gp2-org-default-rtdb.firebaseio.com/gp2logs.json",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nick:ig?"@"+ig:"Misafir",status,dev:getDev(),time:new Date().toLocaleString("tr-TR")})}).catch(()=>{});
}

function showPendingGate(){
  const g=$("admin-gate-box");if(!g)return;
  g.innerHTML=`<div class="text-center py-4 space-y-3"><div class="text-4xl animate-pulse">⏳</div><h3 class="font-display font-bold text-2xl text-amber-300">Baş Admin Onayı Bekleniyor...</h3><p class="text-xs text-zinc-400">Şifre doğrulandı. Baş Admin girişinizi onayladığında otomatik olarak içeri alınacaksınız.</p><button onclick="cancelPendingAdmin()" class="btn bg-white/10 text-zinc-300">İptal Et</button></div>`;
}
function resetAdminGate(){
  const g=$("admin-gate-box");if(!g)return;
  g.innerHTML=`<div class="text-3xl mb-2">👑</div><h2 class="font-display font-bold text-3xl mb-1">Yönetici Girişi</h2><p class="text-xs text-zinc-400 mb-4">Yönetici şifreni gir.</p><form onsubmit="handleAdminLogin(event)" class="space-y-3"><input id="admin-password-input" required type="password" placeholder="Şifre" class="inp" /><button type="submit" class="btn bg-amber-500 text-black w-full py-3">Giriş Yap</button></form>`;
}
async function cancelPendingAdmin(){
  const psid=localStorage.getItem("gp2_pending_sid");localStorage.removeItem("gp2_pending_sid");
  if(psid){const cfg=await getAdminCfg();delete cfg.pending[psid];await saveAdminCfg(cfg);}
  resetAdminGate();showToast("İptal edildi.");
}

async function verifyAdminLogin(pw){
  const cfg=await getAdminCfg(),dv=getDevId(),myIg=getMyIg(),mySid=localStorage.getItem("gp2_admin_sid")||"";
  if(pw===cfg.headPass){
    localStorage.removeItem("gp2_kicked");localStorage.removeItem("gp2_pending_sid");
    isAdmin=true;adminRole="head";adminName="Baş Admin";
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","head");localStorage.setItem("gp2_admin_name","Baş Admin");
    logAdm("👑 Baş Admin Girişi");if($("admin-password-input"))$("admin-password-input").value="";syncAdminUI();showToast("👑 Baş Admin girişi yapıldı!");return;
  }
  if(cfg.kicked.some(x=>(x.devId&&x.devId===dv)||(mySid&&x.sid===mySid)||(myIg&&x.nick===myIg))){
    localStorage.setItem("gp2_kicked","1");logAdm("🚫 Kovulmuş Giriş Denemesi");return showToast("🚫 Baş Admin tarafından kovuldunuz, giremezsiniz!");
  }
  localStorage.removeItem("gp2_kicked");
  const sub=cfg.admins.find(a=>a.pass===pw);
  if((cfg.admPass&&pw===cfg.admPass)||sub){
    const sid="s-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),nm=sub?sub.name:(myIg?"@"+myIg:"Yönetici");
    cfg.pending[sid]={sid,devId:dv,subId:sub?sub.id:"",name:nm,nick:myIg||"",dev:getDev(),time:new Date().toLocaleString("tr-TR")};
    await saveAdminCfg(cfg);localStorage.setItem("gp2_pending_sid",sid);
    logAdm(`⏳ Onay Bekliyor (${nm})`);showPendingGate();if(typeof startPendingPoll==="function")startPendingPoll();return;
  }
  logAdm("❌ Hatalı Yönetici Şifresi");showToast("Hatalı şifre!");
}

async function renderHeadAdminPanel(){
  const box=$("adm-sub-head");if(!box||adminRole!=="head")return;
  const cfg=await getAdminCfg(),acts=Object.values(cfg.active||{}),pends=Object.values(cfg.pending||{});
  box.innerHTML=`
    <div class="border-b border-white/10 pb-4 space-y-2">
      <div class="text-xs font-bold text-amber-300">⏳ ONAY BEKLEYEN YÖNETİCİLER (${pends.length})</div>
      ${pends.length?pends.map(p=>`<div class="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 flex flex-wrap justify-between items-center gap-2 text-xs"><span>⏳ <strong>${esc(p.name)}</strong> ${p.nick?"(@"+esc(p.nick)+")":""} · ${esc(p.dev)} · ${esc(p.time)}</span><div class="flex gap-1.5"><button onclick="approveSubAdmin('${esc(p.sid)}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">✔ Onayla</button><button onclick="rejectSubAdmin('${esc(p.sid)}',false)" class="px-2.5 py-1 rounded bg-red-600/30 font-bold">✖ Reddet</button><button onclick="rejectSubAdmin('${esc(p.sid)}',true)" class="px-2 py-1 rounded bg-red-600 text-white font-bold">🚫 Kov</button></div></div>`).join(""):"<p class='text-xs text-zinc-500'>Onay bekleyen yönetici yok.</p>"}
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 border-b border-white/10 pb-4">
      <div class="space-y-1"><label class="text-xs font-bold text-amber-300">👑 Baş Admin Şifresi</label><div class="flex gap-2"><input id="new-head-pass" value="${esc(cfg.headPass)}" class="inp text-xs flex-1" /><button onclick="saveHeadPasses()" class="btn bg-amber-500 text-black">Kaydet</button></div></div>
      <div class="space-y-1"><label class="text-xs font-bold text-zinc-300">🛡️ Genel Yönetici Şifresi</label><div class="flex gap-2"><input id="new-adm-pass" value="${esc(cfg.admPass)}" placeholder="Boş=Kapalı" class="inp text-xs flex-1" /><button onclick="saveHeadPasses()" class="btn bg-emerald-600 text-white">Kaydet</button></div></div>
    </div>
    <div class="border-b border-white/10 pb-4">
      <div class="text-xs font-bold text-amber-300 mb-2">⚙️ YÖNETİCİLERE SINIRLAMA VER</div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">${Object.entries(ALL_PERMS).map(([k,lbl])=>`<label class="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer"><input type="checkbox" ${cfg.perms[k]!==false?"checked":""} onchange="toggleAdmPerm('${k}',this.checked)" /><span>${lbl}</span></label>`).join("")}</div>
    </div>
    <div class="border-b border-white/10 pb-4 space-y-2">
      <div class="text-xs font-bold text-emerald-300">🛡️ AKTİF & ÖZEL YÖNETİCİLER (${acts.length} Aktif)</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><input id="sub-adm-name" placeholder="Özel Ad" class="inp text-xs" /><input id="sub-adm-pass" placeholder="Özel Şifre" class="inp text-xs" /><button onclick="adminAddSub()" class="btn bg-emerald-600 text-white">+ Ekle</button></div>
      <div class="space-y-1.5">${acts.map(a=>`<div class="p-2.5 rounded-xl bg-white/5 flex justify-between items-center text-xs"><span>🟢 <strong>${esc(a.name)}</strong> · ${esc(a.dev)} · ${esc(a.time)}</span><button onclick="kickActiveAdmin('${esc(a.sid)}')" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">🚫 Kov</button></div>`).join("")||"<p class='text-xs text-zinc-500'>Aktif yönetici yok.</p>"}</div>
      <div class="space-y-1.5">${cfg.admins.map(a=>`<div class="p-2 rounded-xl bg-white/[0.03] flex justify-between items-center text-xs"><span>🔑 <strong>${esc(a.name)}</strong> (${esc(a.pass)})</span><button onclick="adminKickSub('${a.id}')" class="px-2 py-1 rounded bg-red-600/30 text-red-300 font-bold">Sil</button></div>`).join("")}</div>
      ${cfg.kicked.length?`<div class="pt-1">${cfg.kicked.map((k,i)=>`<span class="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-600/20 text-xs mr-1.5 mb-1">🚫 ${esc(k.name)} <button onclick="forgiveAdmin(${i})" class="text-emerald-300 font-bold">Affet</button></span>`).join("")}</div>`:""}
    </div>
    <div class="space-y-2"><div class="flex justify-between items-center"><span class="text-xs font-bold text-amber-300">📜 GİRİŞ LOGLARI</span><div class="flex gap-2"><button onclick="loadAdminLogs()" class="px-2.5 py-1 rounded bg-emerald-600 text-xs font-bold">Yenile</button><button onclick="clearAdminLogs(this)" class="px-2.5 py-1 rounded bg-red-600/25 text-xs font-bold text-red-300">Temizle</button></div></div><div id="adm-logs-list" class="max-h-44 overflow-y-auto space-y-1.5 text-xs"></div></div>`;
  loadAdminLogs();
}

async function approveSubAdmin(sid){const cfg=await getAdminCfg(),p=cfg.pending?.[sid];if(!p)return;cfg.active[sid]=p;delete cfg.pending[sid];await saveAdminCfg(cfg);logAdm(`✅ Baş Admin Onayladı (${p.name})`);renderHeadAdminPanel();showToast(`${p.name} onaylandı!`);}
async function rejectSubAdmin(sid,kick){const cfg=await getAdminCfg(),p=cfg.pending?.[sid];if(p){if(kick)cfg.kicked.push({sid,devId:p.devId||"",nick:p.nick||"",name:p.name});delete cfg.pending[sid];await saveAdminCfg(cfg);logAdm(`❌ Baş Admin Reddetti (${p.name})`);}renderHeadAdminPanel();showToast(kick?"Reddedildi ve kovuldu!":"Reddedildi!");}
async function saveHeadPasses(){const cfg=await getAdminCfg(),hp=$("new-head-pass").value.trim(),ap=$("new-adm-pass").value.trim();if(hp.length<4)return showToast("En az 4 karakter!");cfg.headPass=hp;cfg.admPass=ap;await saveAdminCfg(cfg);showToast("Şifreler kaydedildi!");}
async function toggleAdmPerm(k,v){const cfg=await getAdminCfg();cfg.perms[k]=v;await saveAdminCfg(cfg);showToast("Yetki güncellendi!");}
async function adminAddSub(){const n=$("sub-adm-name").value.trim(),p=$("sub-adm-pass").value.trim();if(!n||!p)return showToast("Ad ve şifre gir!");const cfg=await getAdminCfg();cfg.admins.push({id:"adm-"+Date.now(),name:n,pass:p});await saveAdminCfg(cfg);renderHeadAdminPanel();showToast(`${n} eklendi!`);}
async function adminKickSub(id){const cfg=await getAdminCfg();cfg.admins=cfg.admins.filter(a=>a.id!==id);Object.entries(cfg.active||{}).forEach(([k,v])=>{if(v.subId===id){cfg.kicked.push({sid:k,devId:v.devId||"",nick:v.nick||"",name:v.name});delete cfg.active[k];}});await saveAdminCfg(cfg);renderHeadAdminPanel();showToast("Silindi ve kovuldu!");}
async function kickActiveAdmin(sid){const cfg=await getAdminCfg(),act=cfg.active?.[sid];if(act){cfg.kicked.push({sid,devId:act.devId||"",nick:(act.nick||"").toLowerCase(),name:act.name||"Yönetici"});if(act.subId)cfg.admins=cfg.admins.filter(a=>a.id!==act.subId);delete cfg.active[sid];await saveAdminCfg(cfg);}renderHeadAdminPanel();showToast(`${act?.name||"Yönetici"} kovuldu!`);}
async function forgiveAdmin(i){const cfg=await getAdminCfg();cfg.kicked.splice(i,1);await saveAdminCfg(cfg);renderHeadAdminPanel();showToast("Affedildi!");}

if(!isAdmin&&localStorage.getItem("gp2_pending_sid"))showPendingGate();
getAdminCfg();
// SON-BASADMIN
