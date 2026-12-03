$("view-kurallar").innerHTML=`
  <div class="mb-6">
    <div class="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">GP2 DİSİPLİN & CEZA SİSTEMİ</div>
    <h2 class="font-display font-bold text-3xl sm:text-4xl">Turnuva & Scrim Kuralları</h2>
  </div>
  <div class="p-4 rounded-2xl bg-red-600/15 border border-red-500/40 text-sm text-red-200 font-bold mb-6">
    ⚠️ Aşağıdaki kurallara uymayan takımlara ve oyunculara kesinlikle ban işlemi uygulanır!
  </div>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
    <div class="card p-4 border-orange-500/40 flex justify-between items-center"><div><div class="font-bold">Scrim'e Katılmama</div><div class="text-xs text-zinc-400">Slot alıp maça gelmeme</div></div><span class="px-3 py-1 rounded-lg bg-orange-500/20 text-orange-300 font-bold text-xs shrink-0">2 GÜN BAN</span></div>
    <div class="card p-4 border-amber-500/40 flex justify-between items-center"><div><div class="font-bold">Yasaklı Öğe Kullanma</div><div class="text-xs text-zinc-400">Yasaklı silah/eşya ihlali</div></div><span class="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold text-xs shrink-0">1 GÜN BAN</span></div>
    <div class="card p-4 border-red-500/40 flex justify-between items-center"><div><div class="font-bold">Adminlere Küfür</div><div class="text-xs text-zinc-400">Yönetime hakaret/saygısızlık</div></div><span class="px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-xs shrink-0">PERMA BAN</span></div>
    <div class="card p-4 border-red-500/40 flex justify-between items-center"><div><div class="font-bold">Ailevi Küfür</div><div class="text-xs text-zinc-400">Ailevi değerlere hakaret</div></div><span class="px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-xs shrink-0">PERMA BAN</span></div>
    <div class="card p-4 border-red-500/40 flex justify-between items-center sm:col-span-2"><div><div class="font-bold">Hile / Config / Emülatör Kullanma</div><div class="text-xs text-zinc-400">3. parti yazılım ve teaming dahil</div></div><span class="px-3 py-1 rounded-lg bg-red-600 text-white font-bold text-xs shrink-0">PERMA BAN</span></div>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="card p-5 space-y-2 text-xs text-zinc-300">
      <h3 class="font-display font-bold text-xl text-white">Genel Kurallar</h3>
      <p>• Slot alımları maç başlamadan <strong>30 dakika önce</strong> otomatik kapanır.</p>
      <p>• Herkes kendi aldığı slot numarasına geçmelidir.</p>
      <p>• Oda ID & Şifre belirlenen saatte <strong>🔑 Pass</strong> alanında açılır.</p>
      <p>• İtirazlar ekran kaydı ile 30 dk içinde yönetime iletilmelidir.</p>
    </div>
    <div class="card p-5">
      <h3 class="font-display font-bold text-xl text-white mb-2">Resmi Puanlama</h3>
      <div class="grid grid-cols-4 gap-2 text-center text-xs">
        <div class="p-2 rounded bg-amber-500/20 font-bold text-amber-300">1. = 10P</div><div class="p-2 rounded bg-white/5">2. = 6P</div><div class="p-2 rounded bg-white/5">3. = 5P</div><div class="p-2 rounded bg-white/5">4. = 4P</div>
        <div class="p-2 rounded bg-white/5">5. = 3P</div><div class="p-2 rounded bg-white/5">6. = 2P</div><div class="p-2 rounded bg-white/5">7-8. = 1P</div><div class="p-2 rounded bg-red-600/25 font-bold text-red-300">Kill = +1P</div>
      </div>
    </div>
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
        <button type="submit" class="btn bg-amber-500 text-black w-full py-3">Takımı Kaydet (1 Cihaz = 1 Takım)</button>
      </form>
    </div>
    <div class="card p-5 flex flex-col justify-between">
      <div><div class="text-xs text-zinc-400 mb-2">ÖNİZLEME</div><div id="team-preview-card" class="rounded-2xl p-5 bg-gradient-to-br from-red-600 to-red-900 border border-white/20"><span id="prev-tag" class="px-2 py-0.5 rounded bg-black/40 text-xs font-bold text-white">[TAG]</span><div id="prev-name" class="font-display font-bold text-3xl mt-2 text-white">TAKIM ADINIZ</div><div id="prev-captain" class="text-xs text-white/80">Instagram: -</div></div></div>
      <p class="text-xs text-zinc-400 mt-3">Her cihaz/Instagram sadece 1 takım oluşturabilir.</p>
    </div>
  </div>
  <h3 class="font-display font-bold text-2xl mb-3">Kayıtlı Takımlar</h3>
  <div id="teams-list-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>`;

function myTeamOfUser(list){const dv=getDevId(),ig=getMyIg(),tid=localStorage.getItem("gp2_my_team_id");return(list||state.teams).find(t=>(t.deviceId&&t.deviceId===dv)||(ig&&normIg(t.captain)===ig)||(tid&&t.id===tid));}
function canViewPass(ev){if(isAdmin)return true;return!!findMySlot(ev);}
function verifyPassIg(e,evId,isSS){e.preventDefault();const v=normIg($("pass-ig-inp").value);if(!v)return;localStorage.setItem("gp2_my_ig",v);if(isSS)openSSModal(evId);else openRoomPass(evId);}

function openRoomPass(evId){
  const ev=state.events.find(e=>e.id===evId);if(!ev)return;
  let m=$("gp2-pass-modal");if(!m){m=document.createElement("div");m.id="gp2-pass-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4";document.body.appendChild(m);}
  const ok=canViewPass(ev);
  m.innerHTML=`<div class="card max-w-sm w-full p-6 relative border-amber-500/40"><button onclick="$('gp2-pass-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button><div class="text-xs font-bold text-amber-400 mb-1">🔑 ODA PASS ALANI</div><h3 class="font-display font-bold text-2xl mb-3">${esc(ev.title)}</h3>${ok?`<div class="space-y-2.5 text-sm"><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Oda ID:</span><strong>${esc(ev.roomId||"Belirlenen saatte eklenecek")}</strong></div><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Şifre:</span><strong class="text-amber-400">${esc(ev.roomPass||"-")}</strong></div></div>`:`<div class="p-3.5 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200 mb-3">🔒 Bu alan sadece bu turnuvada slot alan takımlara özeldir.</div><form onsubmit="verifyPassIg(event,'${ev.id}',false)" class="space-y-2"><input id="pass-ig-inp" required placeholder="Slot aldığın Instagram (@hesap)" class="inp text-xs" /><button type="submit" class="btn bg-amber-500 text-black w-full">Doğrula & Pass Gör</button></form>`}</div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}

function updateTeamPreview(){$("prev-name").textContent=($("t-name").value.trim()||"TAKIM ADINIZ").toUpperCase();$("prev-tag").textContent=`[${($("t-tag").value.trim()||"TAG").toUpperCase()}]`;$("prev-captain").textContent="Instagram: "+($("t-captain").value.trim()||"-");}
function createTeam(e){
  e.preventDefault();const form=e.target,igRaw=$("t-captain").value.trim(),igC=normIg(igRaw);if(!igC)return showToast("Instagram yaz!");
  const nt={id:"tm-"+Date.now(),name:$("t-name").value.trim().toUpperCase(),tag:$("t-tag").value.trim().toUpperCase(),captain:"@"+igC,deviceId:isAdmin?"":getDevId(),color:"from-red-600 to-red-900",verified:false,roster:[]};
  updateRemote(st=>{
    if(!isAdmin&&myTeamOfUser(st.teams)){showToast("Her cihaz/Instagram sadece 1 takım kurabilir!");return false;}
    if(st.teams.some(x=>x.name===nt.name||normIg(x.captain)===igC)){showToast("Bu takım adı veya Instagram zaten kayıtlı!");return false;}
    st.teams.unshift(nt);if(!isAdmin){localStorage.setItem("gp2_my_team_id",nt.id);localStorage.setItem("gp2_my_ig",igC);}form.reset();updateTeamPreview();showToast("Takım oluşturuldu!");
  });
}

function renderTeams(){
  const form=$("team-create-form"),lbox=$("team-limit-box"),mine=myTeamOfUser();
  if(form&&lbox){if(mine&&!isAdmin){form.classList.add("hidden");lbox.classList.remove("hidden");lbox.innerHTML=`<div class="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200">✔ Kayıtlı takımın: <strong>${esc(mine.name)} [${esc(mine.tag)}]</strong><br>Her cihaz/hesaptan sadece 1 takım oluşturulabilir.</div>`;}else{form.classList.remove("hidden");lbox.classList.add("hidden");}}
  $("teams-list-grid").innerHTML=state.teams.map(t=>{const b=isBanned(t);return`<div class="card p-4 ${b?"!border-red-500/50 opacity-80":""}"><div class="rounded-xl p-4 bg-gradient-to-br ${esc(t.color||"from-red-600 to-red-900")}"><span class="px-2 py-0.5 rounded bg-black/40 text-[11px] font-bold text-white">[${esc(t.tag)}]</span> ${t.verified?"✔":""} ${b?`<span class="px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold text-white">🚫 BANLI (${banLeft(t)})</span>`:""}<div class="font-display font-bold text-2xl mt-1 text-white">${esc(t.name)}</div><div class="text-xs text-white/80">Instagram: ${esc(t.captain)}</div></div></div>`;}).join("");
}
renderTeams();
