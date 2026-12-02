$("view-giris").innerHTML=`
  <h2 class="font-display font-bold text-3xl mb-4">Hesap & Profilim</h2>
  <div id="user-auth-box" class="card p-5 space-y-3">
    <div class="grid grid-cols-2 gap-2"><button type="button" id="tab-btn-login" onclick="switchAuthMode('login')" class="btn bg-red-600 text-white">Giriş Yap</button><button type="button" id="tab-btn-reg" onclick="switchAuthMode('reg')" class="btn bg-white/5 text-zinc-300">Kayıt Ol</button></div>
    <form id="auth-login-form" onsubmit="handleUserLogin(event)" class="space-y-2.5"><input id="l-id" required placeholder="Kayıtlı Nick veya PUBG ID *" class="inp" /><input id="l-pass" required type="password" placeholder="Şifre *" class="inp" /><button type="submit" class="btn bg-red-600 text-white w-full py-3">Hesaba Giriş Yap</button></form>
    <form id="auth-reg-form" onsubmit="handleUserRegister(event)" class="hidden space-y-2.5"><input id="r-nick" required placeholder="Oyun İçi Nick *" class="inp" /><input id="r-pubgid" required placeholder="PUBG Mobile ID *" class="inp" /><div class="grid grid-cols-2 gap-2"><input id="r-contact" placeholder="Instagram / Tel" class="inp" /><select id="r-role" class="inp"><option>IGL (Kaptan)</option><option>Fragger</option><option>Sniper</option><option>Support</option></select></div><input id="r-pass" required type="password" placeholder="Şifre Belirle *" class="inp" /><button type="submit" class="btn bg-amber-500 text-black w-full py-3">Kayıt Ol (Tek Seferlik)</button></form>
  </div>
  <div id="user-profile-box" class="hidden space-y-4">
    <div class="card p-5 flex flex-wrap items-center justify-between gap-3 border-red-500/30">
      <div class="flex items-center gap-3"><div id="prof-avatar" class="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center font-display font-bold text-2xl">G</div><div><div id="prof-nick" class="font-display font-bold text-2xl"></div><div id="prof-meta" class="text-xs text-zinc-400"></div></div></div>
      <div class="flex gap-2"><button onclick="switchMainTab('takim')" class="btn bg-white text-black">Takımım</button><button onclick="logoutUser()" class="btn bg-white/10 text-white">Çıkış</button></div>
    </div>
    <div class="card p-5"><h3 class="font-bold mb-2">Slotlarım</h3><div id="user-applications-list" class="space-y-2 text-xs text-zinc-400"></div></div>
  </div>`;

$("view-takim").innerHTML=`
  <h2 class="font-display font-bold text-3xl mb-4">Takım Oluştur</h2>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
    <div class="card p-5">
      <div id="team-limit-box" class="hidden space-y-3 text-sm"></div>
      <form id="team-create-form" onsubmit="createTeam(event)" class="space-y-3">
        <input id="t-name" oninput="updateTeamPreview()" required placeholder="Takım Adı *" class="inp" />
        <input id="t-tag" oninput="updateTeamPreview()" required maxlength="5" placeholder="Takım Tagı *" class="inp uppercase" />
        <input id="t-captain" oninput="updateTeamPreview()" required placeholder="Instagram (@kullaniciadi) *" class="inp" />
        <button type="submit" class="btn bg-amber-500 text-black w-full py-3">Takımı Kaydet (1 Hesap = 1 Takım)</button>
      </form>
    </div>
    <div class="card p-5 flex flex-col justify-between">
      <div><div class="text-xs text-zinc-400 mb-2">ÖNİZLEME</div><div id="team-preview-card" class="rounded-2xl p-5 bg-gradient-to-br from-red-600 to-red-900 border border-white/20"><span id="prev-tag" class="px-2 py-0.5 rounded bg-black/40 text-xs font-bold text-white">[TAG]</span><div id="prev-name" class="font-display font-bold text-3xl mt-2 text-white">TAKIM ADINIZ</div><div id="prev-captain" class="text-xs text-white/80">Instagram: -</div></div></div>
      <p class="text-xs text-zinc-400 mt-3">Her hesap sadece 1 takım oluşturabilir. Kaydettikten sonra tek tıkla 25 slottan birini alabilirsin.</p>
    </div>
  </div>
  <h3 class="font-display font-bold text-2xl mb-3">Kayıtlı Takımlar</h3>
  <div id="teams-list-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>`;

function myTeamOfUser(list){if(!currentUser)return null;const un=currentUser.nick.trim().toLowerCase(),pid=currentUser.pubgId;return(list||state.teams).find(t=>(t.owner||"").toLowerCase()===un||(pid&&t.ownerId===pid));}
function switchAuthMode(m){$("auth-login-form").classList.toggle("hidden",m!=="login");$("auth-reg-form").classList.toggle("hidden",m!=="reg");$("tab-btn-login").className=`btn ${m==="login"?"bg-red-600 text-white":"bg-white/5 text-zinc-300"}`;$("tab-btn-reg").className=`btn ${m==="reg"?"bg-amber-500 text-black":"bg-white/5 text-zinc-300"}`;}
function handleUserLogin(e){e.preventDefault();const id=$("l-id").value.trim().toLowerCase(),pw=$("l-pass").value,u=(state.users||[]).find(x=>(x.nick.toLowerCase()===id||x.pubgId===id)&&x.pass===pw);if(!u)return showToast("Hesap bulunamadı veya şifre yanlış!");currentUser={nick:u.nick,pubgId:u.pubgId,contact:u.contact,role:u.role};localStorage.setItem("gp2_current_user",JSON.stringify(currentUser));syncUserUI();renderTeams();showToast("Hoş geldin "+u.nick);}
function handleUserRegister(e){e.preventDefault();const nick=$("r-nick").value.trim(),pid=$("r-pubgid").value.trim(),ct=$("r-contact").value.trim(),role=$("r-role").value,pass=$("r-pass").value;updateRemote(st=>{st.users=st.users||[];if(st.users.some(x=>x.nick.toLowerCase()===nick.toLowerCase()||x.pubgId===pid)){switchAuthMode("login");showToast("Bu hesap zaten kayıtlı! Giriş Yap.");return false;}st.users.push({nick,pubgId:pid,contact:ct,role,pass});currentUser={nick,pubgId:pid,contact:ct,role};localStorage.setItem("gp2_current_user",JSON.stringify(currentUser));showToast("Kayıt tamamlandı!");});}
function logoutUser(){currentUser=null;localStorage.removeItem("gp2_current_user");syncUserUI();renderTeams();showToast("Çıkış yapıldı.");}

function canViewPass(ev){if(isAdmin)return true;if(!currentUser)return false;const un=currentUser.nick.trim().toLowerCase(),uc=(currentUser.contact||"").trim().toLowerCase(),pid=currentUser.pubgId;const myT=state.teams.filter(t=>(t.owner||"").toLowerCase()===un||(pid&&t.ownerId===pid)||(t.captain||"").toLowerCase()===un||(uc&&(t.captain||"").toLowerCase()===uc)).map(t=>t.name.toUpperCase());return Object.values(ev.slots||{}).some(s=>!s.reserved&&((s.owner||"").toLowerCase()===un||(pid&&s.pubgId===pid)||myT.includes(s.team)));}
function openRoomPass(evId){const ev=state.events.find(e=>e.id===evId);if(!ev)return;let m=$("gp2-pass-modal");if(!m){m=document.createElement("div");m.id="gp2-pass-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4";document.body.appendChild(m);}const ok=canViewPass(ev);m.innerHTML=`<div class="card max-w-sm w-full p-6 relative border-amber-500/40"><button onclick="$('gp2-pass-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button><div class="text-xs font-bold text-amber-400 mb-1">🔑 ODA PASS ALANI</div><h3 class="font-display font-bold text-2xl mb-3">${esc(ev.title)}</h3>${ok?`<div class="space-y-2.5 text-sm"><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Oda ID:</span><strong>${esc(ev.roomId||"Henüz eklenmedi")}</strong></div><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Şifre:</span><strong class="text-amber-400">${esc(ev.roomPass||"-")}</strong></div></div>`:`<div class="p-4 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200">${!currentUser?"🔒 Önce Giriş Yap sekmesinden giriş yap!":"⏳ Bu turnuvada henüz slotun yok."}</div>${!currentUser?`<button onclick="$('gp2-pass-modal').classList.add('hidden');switchMainTab('giris')" class="btn bg-red-600 text-white w-full mt-3">Giriş Yap</button>`:""}`}</div>`;m.classList.remove("hidden");m.classList.add("flex");}

function syncUserUI(){$("user-auth-box").classList.toggle("hidden",!!currentUser);$("user-profile-box").classList.toggle("hidden",!currentUser);$("nav-user-label").textContent=currentUser?currentUser.nick:"Giriş Yap";$("nav-user-dot").className=`w-2 h-2 rounded-full ${currentUser?"bg-emerald-400":"bg-zinc-500"}`;if(currentUser){$("prof-avatar").textContent=currentUser.nick[0].toUpperCase();$("prof-nick").textContent=currentUser.nick;$("prof-meta").textContent=`ID: ${currentUser.pubgId} · ${currentUser.role}`;const slots=state.events.map(e=>[e,findMySlot(e)]).filter(([,x])=>x);$("user-applications-list").innerHTML=slots.length?slots.map(([e,s])=>`<div class="p-2 rounded bg-white/5 flex justify-between"><span>${esc(s[1].team)} (#${s[0]}) · ${esc(e.title)}</span><strong class="text-amber-300">🔑 Pass Açık</strong></div>`).join(""):"Henüz slot almadın.";}}
function updateTeamPreview(){$("prev-name").textContent=($("t-name").value.trim()||"TAKIM ADINIZ").toUpperCase();$("prev-tag").textContent=`[${($("t-tag").value.trim()||"TAG").toUpperCase()}]`;$("prev-captain").textContent="Instagram: "+($("t-captain").value.trim()||"-");}

function createTeam(e){
  e.preventDefault();
  if(!currentUser&&!isAdmin){showToast("Takım kurmak için önce Giriş Yap!");switchMainTab("giris");return;}
  const form=e.target,nt={id:"tm-"+Date.now(),name:$("t-name").value.trim().toUpperCase(),tag:$("t-tag").value.trim().toUpperCase(),captain:$("t-captain").value.trim(),owner:currentUser?currentUser.nick:"Admin",ownerId:currentUser?currentUser.pubgId:"",color:"from-red-600 to-red-900",verified:false,roster:[]};
  updateRemote(st=>{
    if(!isAdmin&&myTeamOfUser(st.teams)){showToast("Her hesaptan sadece 1 takım oluşturulabilir!");return false;}
    if(st.teams.some(x=>x.name===nt.name)){showToast("Bu takım adı zaten alınmış!");return false;}
    st.teams.unshift(nt);form.reset();updateTeamPreview();showToast("Takım oluşturuldu!");
  });
}

function renderTeams(){
  const form=$("team-create-form"),lbox=$("team-limit-box"),mine=myTeamOfUser();
  if(form&&lbox){
    if(!currentUser&&!isAdmin){form.classList.add("hidden");lbox.classList.remove("hidden");lbox.innerHTML=`<div class="p-4 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200">🔒 Takım oluşturmak için önce <strong>Giriş Yap</strong>malısın (1 Hesap = 1 Takım).</div><button onclick="switchMainTab('giris')" class="btn bg-red-600 text-white w-full py-2.5">Giriş Yapmaya Git</button>`;}
    else if(mine&&!isAdmin){form.classList.add("hidden");lbox.classList.remove("hidden");lbox.innerHTML=`<div class="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200">✔ Kayıtlı takımın: <strong>${esc(mine.name)} [${esc(mine.tag)}]</strong><br>Her hesaptan sadece 1 takım oluşturulabilir.</div><button onclick="applyWithTeam('${mine.id}')" class="btn bg-red-600 text-white w-full py-2.5">Takımınla Slot Al</button>`;}
    else{form.classList.remove("hidden");lbox.classList.add("hidden");}
  }
  $("teams-list-grid").innerHTML=state.teams.map(t=>{const b=isBanned(t);return`<div class="card p-4 flex flex-col justify-between ${b?"!border-red-500/50 opacity-80":""}"><div><div class="rounded-xl p-4 bg-gradient-to-br ${esc(t.color||"from-red-600 to-red-900")} mb-3"><span class="px-2 py-0.5 rounded bg-black/40 text-[11px] font-bold text-white">[${esc(t.tag)}]</span> ${t.verified?"✔":""} ${b?`<span class="px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold text-white">🚫 BANLI (${banLeft(t)})</span>`:""}<div class="font-display font-bold text-2xl mt-1 text-white">${esc(t.name)}</div><div class="text-xs text-white/80">Instagram: ${esc(t.captain)}</div></div></div>${b?`<div class="btn bg-zinc-800 text-red-400 text-center">🚫 Banlı</div>`:`<button onclick="applyWithTeam('${t.id}')" class="btn bg-red-600 text-white w-full">Bu Takımla Slot Al</button>`}</div>`;}).join("");
}

function applyWithTeam(id){const t=state.teams.find(x=>x.id===id);if(!t)return;if(isBanned(t))return showToast(`🚫 ${t.name} banlı! (${banLeft(t)})`);$("apply-team").value=t.name;$("apply-tag").value=t.tag;$("apply-contact").value=t.captain;$("apply-roster").value=(t.roster||[]).join(", ");const op=state.events.find(e=>e.status==="open");if(op)openSlotPicker(op.id);else showToast("Açık turnuva yok.");}
syncUserUI();renderTeams();
