const HEAD_DEF="ÖlümAllahınEmri",ADM_DEF="RayzenGp2org";
const ADM_CFG_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2admin.json";
const ALL_PERMS={canEvents:"Scrim Aç/Sil/İptal",canRoom:"Oda ID & Şifre",canSlots:"Slot & Rezerve",canSS:"SS Gör & Sil",canApps:"Başvuru Onay/Red",canResult:"Result & Puan",canBan:"Takım Banla/Sil",canSettings:"Site Ayarları",canNotif:"@Herkes Bildirim"};
let admCfg={headPass:HEAD_DEF,admPass:ADM_DEF,admins:[],kicked:[],active:{},perms:{canEvents:true,canRoom:true,canSlots:true,canSS:true,canApps:true,canResult:true,canBan:true,canSettings:true,canNotif:true}};

function hasPerm(k){if(!isAdmin)return false;if(adminRole==="head")return true;return admCfg?.perms?.[k]!==false;}
function getDev(){const u=navigator.userAgent;return/Android/i.test(u)?"Android":/iPhone|iPad/i.test(u)?"iPhone":"PC";}

async function getAdminCfg(){
  try{
    const d=await fetch(ADM_CFG_URL).then(r=>r.json());
    if(!d||!d.admPass){await saveAdminCfg(admCfg);return admCfg;}
    admCfg={headPass:d.headPass||HEAD_DEF,admPass:d.admPass||ADM_DEF,admins:Array.isArray(d.admins)?d.admins:[],kicked:Array.isArray(d.kicked)?d.kicked:[],active:d.active||{},perms:{...admCfg.perms,...(d.perms||{})}};
    return admCfg;
  }catch{return admCfg;}
}
async function saveAdminCfg(c){admCfg=c;await fetch(ADM_CFG_URL,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(c)});}

function logAdm(status){
  const url="https://gp2-org-default-rtdb.firebaseio.com/gp2logs.json";
  fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nick:currentUser?`${currentUser.nick} (ID:${currentUser.pubgId})`:"Misafir",status,dev:getDev(),time:new Date().toLocaleString("tr-TR")})}).catch(()=>{});
}

async function verifyAdminLogin(pw){
  const cfg=await getAdminCfg();
  if(pw===cfg.headPass){
    isAdmin=true;adminRole="head";adminName="Baş Admin";
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","head");localStorage.setItem("gp2_admin_name","Baş Admin");
    logAdm("👑 Baş Admin Girişi");$("admin-password-input").value="";syncAdminUI();showToast("👑 Baş Admin girişi yapıldı!");return;
  }
  const myNick=(currentUser?.nick||"").toLowerCase(),mySid=localStorage.getItem("gp2_admin_sid")||"";
  if(cfg.kicked.some(x=>x.sid===mySid||(myNick&&x.nick===myNick))){logAdm("🚫 Kovulmuş Giriş Denemesi");return showToast("🚫 Baş Admin tarafından yöneticilikten kovuldunuz!");}
  const sub=cfg.admins.find(a=>a.pass===pw);
  if((cfg.admPass&&pw===cfg.admPass)||sub){
    const sid="s-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),nm=sub?sub.name:(currentUser?.nick||"Yönetici");
    cfg.active[sid]={sid,name:nm,nick:currentUser?currentUser.nick:"Misafir",dev:getDev(),time:new Date().toLocaleString("tr-TR")};
    await saveAdminCfg(cfg);
    isAdmin=true;adminRole="sub";adminName=nm;
    localStorage.setItem("gp2_is_admin","true");localStorage.setItem("gp2_admin_role","sub");localStorage.setItem("gp2_admin_name",nm);localStorage.setItem("gp2_admin_sid",sid);
    logAdm(`🛡️ Yönetici Girişi (${nm})`);$("admin-password-input").value="";syncAdminUI();showToast(`🛡️ Hoş geldin ${nm}`);return;
  }
  logAdm("❌ Hatalı Yönetici Şifresi");showToast("Hatalı şifre!");
}

async function unlockHeadTab(e){
  e.preventDefault();const pw=$("head-unlock-inp").value.trim(),cfg=await getAdminCfg();
  if(pw===cfg.headPass){adminRole="head";adminName="Baş Admin";localStorage.setItem("gp2_admin_role","head");localStorage.setItem("gp2_admin_name","Baş Admin");logAdm("👑 Baş Admin Alanına Geçti");syncAdminUI();showToast("👑 Baş Admin yetkisi açıldı!");}
  else{logAdm("❌ Hatalı Baş Admin Şifresi");showToast("Baş Admin şifresi yanlış!");}
}

async function renderHeadAdminPanel(){
  const box=$("adm-sub-head");if(!box)return;
  if(adminRole!=="head"){
    box.innerHTML=`<div class="max-w-sm mx-auto py-4 space-y-3 text-center"><div class="text-3xl">🔐</div><h3 class="font-display font-bold text-2xl text-amber-300">Baş Admin Özel Girişi</h3><p class="text-xs text-zinc-400">Bu alan sadece Baş Admin şifresiyle açılır.</p><form onsubmit="unlockHeadTab(event)" class="space-y-2.5"><input id="head-unlock-inp" required type="password" placeholder="Baş Admin Şifresi" class="inp" /><button type="submit" class="btn bg-amber-500 text-black w-full py-2.5">Baş Admin'e Geç</button></form></div>`;
    return;
  }
  const cfg=await getAdminCfg(),acts=Object.values(cfg.active||{}),users=state.users||[];
  box.innerHTML=`
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 border-b border-white/10 pb-4">
      <div class="space-y-1.5"><label class="text-xs font-bold text-amber-300">👑 Baş Admin Şifresi</label><div class="flex gap-2"><input id="new-head-pass" value="${esc(cfg.headPass)}" class="inp text-xs flex-1" /><button onclick="saveHeadPasses()" class="btn bg-amber-500 text-black">Kaydet</button></div></div>
      <div class="space-y-1.5"><label class="text-xs font-bold text-zinc-300">🛡️ Genel Yönetici Şifresi</label><div class="flex gap-2"><input id="new-adm-pass" value="${esc(cfg.admPass)}" placeholder="Boş=Kapalı" class="inp text-xs flex-1" /><button onclick="saveHeadPasses()" class="btn bg-emerald-600 text-white">Kaydet</button></div></div>
    </div>
    <div class="border-b border-white/10 pb-4">
      <div class="text-xs font-bold text-amber-300 mb-2">⚙️ YÖNETİCİLERE SINIRLAMA / YETKİ VER</div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">${Object.entries(ALL_PERMS).map(([k,lbl])=>`<label class="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer"><input type="checkbox" ${cfg.perms[k]!==false?"checked":""} onchange="toggleAdmPerm('${k}',this.checked)" /><span>${lbl}</span></label>`).join("")}</div>
    </div>
    <div class="border-b border-white/10 pb-4 space-y-2.5">
      <div class="text-xs font-bold text-emerald-300">🛡️ AKTİF & ÖZEL YÖNETİCİLER (${acts.length} Aktif)</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><input id="sub-adm-name" placeholder="Özel Yönetici Adı" class="inp text-xs" /><input id="sub-adm-pass" placeholder="Özel Şifresi" class="inp text-xs" /><button onclick="adminAddSub()" class="btn bg-emerald-600 text-white">+ Özel Yönetici Ekle</button></div>
      <div class="space-y-1.5">${acts.map(a=>`<div class="p-2.5 rounded-xl bg-white/5 flex justify-between items-center text-xs"><span>🟢 <strong>${esc(a.name)}</strong> (${esc(a.nick)}) · ${esc(a.dev)} · ${esc(a.time)}</span><button onclick="kickActiveAdmin('${esc(a.sid)}','${esc((a.nick||"").toLowerCase())}','${esc(a.name)}')" class="px-2.5 py-1 rounded bg-red-600 text-white font-bold">🚫 Kov</button></div>`).join("")||"<p class='text-xs text-zinc-500'>Şu an aktif yardımcı yönetici yok.</p>"}</div>
      <div class="space-y-1.5">${cfg.admins.map(a=>`<div class="p-2 rounded-xl bg-white/[0.03] flex justify-between items-center text-xs"><span>🔑 Özel: <strong>${esc(a.name)}</strong> (Şifre: ${esc(a.pass)})</span><button onclick="adminKickSub('${a.id}')" class="px-2 py-1 rounded bg-red-600/30 text-red-300 font-bold">Sil</button></div>`).join("")}</div>
      ${cfg.kicked.length?`<div class="pt-2"><div class="text-[11px] text-red-400 font-bold mb-1">🚫 Kovulan Yöneticiler:</div>${cfg.kicked.map((k,i)=>`<span class="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-600/20 text-xs mr-1.5 mb-1">${esc(k.name)} <button onclick="forgiveAdmin(${i})" class="text-emerald-300 font-bold">Affet</button></span>`).join("")}</div>`:""}
    </div>
    <div class="border-b border-white/10 pb-4 space-y-2">
      <div class="text-xs font-bold text-white">👥 KAYITLI ÜYELER (${users.length})</div>
      <div class="max-h-40 overflow-y-auto space-y-1.5 text-xs">${users.length?users.map((u,i)=>`<div class="p-2 rounded bg-white/5 flex justify-between items-center"><span><strong>${esc(u.nick)}</strong> · ID:${esc(u.pubgId)} · ${esc(u.role)} (${esc(u.contact||"-")})</span><button onclick="delRegUser(${i})" class="text-red-400 font-bold">Sil</button></div>`).join(""):"Kayıtlı üye yok."}</div>
    </div>
    <div class="space-y-2">
      <div class="flex justify-between items-center"><span class="text-xs font-bold text-amber-300">📜 GİRİŞ LOGLARI (Sadece Baş Admin)</span><div class="flex gap-2"><button onclick="loadAdminLogs()" class="px-2.5 py-1 rounded bg-emerald-600 text-xs font-bold">Yenile</button><button onclick="clearAdminLogs(this)" class="px-2.5 py-1 rounded bg-red-600/25 text-xs font-bold text-red-300">Temizle</button></div></div>
      <div id="adm-logs-list" class="max-h-48 overflow-y-auto space-y-1.5 text-xs"></div>
    </div>`;
  loadAdminLogs();
}

async function saveHeadPasses(){const cfg=await getAdminCfg();const hp=$("new-head-pass").value.trim(),ap=$("new-adm-pass").value.trim();if(hp.length<4)return showToast("Baş Admin şifresi en az 4 karakter!");cfg.headPass=hp;cfg.admPass=ap;await saveAdminCfg(cfg);showToast("Şifreler kaydedildi!");}
async function toggleAdmPerm(k,v){const cfg=await getAdminCfg();cfg.perms[k]=v;await saveAdminCfg(cfg);showToast("Yetki güncellendi!");}
async function adminAddSub(){const n=$("sub-adm-name").value.trim(),p=$("sub-adm-pass").value.trim();if(!n||!p)return showToast("Ad ve şifre gir!");const cfg=await getAdminCfg();cfg.admins.push({id:"adm-"+Date.now(),name:n,pass:p});await saveAdminCfg(cfg);renderHeadAdminPanel();showToast(`${n} eklendi!`);}
async function adminKickSub(id){const cfg=await getAdminCfg();cfg.admins=cfg.admins.filter(a=>a.id!==id);await saveAdminCfg(cfg);renderHeadAdminPanel();showToast("Silindi!");}
async function kickActiveAdmin(sid,nick,name){const cfg=await getAdminCfg();delete cfg.active[sid];cfg.kicked.push({sid,nick,name});await saveAdminCfg(cfg);renderHeadAdminPanel();showToast(`${name} kovuldu!`);}
async function forgiveAdmin(i){const cfg=await getAdminCfg();cfg.kicked.splice(i,1);await saveAdminCfg(cfg);renderHeadAdminPanel();showToast("Yönetici affedildi!");}
function delRegUser(i){state.users.splice(i,1);saveState();renderHeadAdminPanel();showToast("Üye silindi!");}

getAdminCfg();
// SON-BASADMIN
