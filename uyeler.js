$("view-giris").innerHTML=`
  <h2 class="font-display font-bold text-3xl mb-4">Hesap & Profilim</h2>
  <div id="user-auth-box" class="card p-5 space-y-3">
    <div class="grid grid-cols-2 gap-2">
      <button type="button" id="tab-btn-login" onclick="switchAuthMode('login')" class="btn bg-red-600 text-white">Giriş Yap</button>
      <button type="button" id="tab-btn-reg" onclick="switchAuthMode('reg')" class="btn bg-white/5 text-zinc-300">Kayıt Ol</button>
    </div>
    <form id="auth-login-form" onsubmit="handleUserLogin(event)" class="space-y-2.5">
      <input id="l-id" required placeholder="Kayıtlı Nick veya PUBG ID *" class="inp" />
      <input id="l-pass" required type="password" placeholder="Şifre *" class="inp" />
      <button type="submit" class="btn bg-red-600 text-white w-full py-3">Hesaba Giriş Yap</button>
    </form>
    <form id="auth-reg-form" onsubmit="handleUserRegister(event)" class="hidden space-y-2.5">
      <input id="r-nick" required placeholder="Oyun İçi Nick *" class="inp" />
      <input id="r-pubgid" required placeholder="PUBG Mobile ID *" class="inp" />
      <div class="grid grid-cols-2 gap-2"><input id="r-contact" placeholder="Instagram / Tel" class="inp" /><select id="r-role" class="inp"><option>IGL (Kaptan)</option><option>Fragger</option><option>Sniper</option><option>Support</option></select></div>
      <input id="r-pass" required type="password" placeholder="Şifre Belirle *" class="inp" />
      <button type="submit" class="btn bg-amber-500 text-black w-full py-3">Kayıt Ol (Tek Seferlik)</button>
    </form>
  </div>
  <div id="user-profile-box" class="hidden space-y-4">
    <div class="card p-5 flex flex-wrap items-center justify-between gap-3 border-red-500/30">
      <div class="flex items-center gap-3"><div id="prof-avatar" class="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center font-display font-bold text-2xl">G</div><div><div id="prof-nick" class="font-display font-bold text-2xl"></div><div id="prof-meta" class="text-xs text-zinc-400"></div></div></div>
      <div class="flex gap-2"><button onclick="switchMainTab('takim')" class="btn bg-white text-black">Takım Kur</button><button onclick="logoutUser()" class="btn bg-white/10 text-white">Çıkış</button></div>
    </div>
    <div class="card p-5"><h3 class="font-bold mb-2">Slotlarım / Başvurularım</h3><div id="user-applications-list" class="space-y-2 text-xs text-zinc-400"></div></div>
  </div>`;

$("view-takim").innerHTML=`
  <h2 class="font-display font-bold text-3xl mb-4">Takım Oluştur</h2>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
    <form onsubmit="createTeam(event)" class="card p-5 space-y-2.5">
      <div class="grid grid-cols-3 gap-2"><input id="t-name" oninput="updateTeamPreview()" required placeholder="Takım Adı *" class="col-span-2 inp" /><input id="t-tag" oninput="updateTeamPreview()" required maxlength="4" placeholder="Tag *" class="inp uppercase" /></div>
      <div class="grid grid-cols-2 gap-2"><input id="t-captain" oninput="updateTeamPreview()" required placeholder="Kaptan (@ig/Tel) *" class="inp" /><select id="t-color" onchange="updateTeamPreview()" class="inp"><option value="from-red-600 to-red-900">Kırmızı</option><option value="from-amber-500 to-orange-700">Altın</option><option value="from-emerald-500 to-teal-800">Yeşil</option><option value="from-blue-600 to-indigo-900">Mavi</option></select></div>
      <div class="grid grid-cols-2 gap-2"><input id="t-p1" required placeholder="1. Oyuncu" class="inp text-xs" /><input id="t-p2" required placeholder="2. Oyuncu" class="inp text-xs" /><input id="t-p3" required placeholder="3. Oyuncu" class="inp text-xs" /><input id="t-p4" required placeholder="4. Oyuncu" class="inp text-xs" /></div>
      <input id="t-sub" placeholder="Yedek (Opsiyonel)" class="inp text-xs" />
      <button type="submit" class="btn bg-amber-500 text-black w-full py-2.5">Takımı Kaydet</button>
    </form>
    <div class="card p-5 flex flex-col justify-between">
      <div><div class="text-xs text-zinc-400 mb-2">ÖNİZLEME</div><div id="team-preview-card" class="rounded-2xl p-5 bg-gradient-to-br from-red-600 to-red-900 border border-white/20"><span id="prev-tag" class="px-2 py-0.5 rounded bg-black/40 text-xs font-bold">[TAG]</span><div id="prev-name" class="font-display font-bold text-3xl mt-2">TAKIM ADINIZ</div><div id="prev-captain" class="text-xs text-white/80">Kaptan: -</div></div></div>
      <p class="text-xs text-zinc-400 mt-3">Takımını kaydedip tek tıkla 25 slottan birini alabilirsin.</p>
    </div>
  </div>
  <h3 class="font-display font-bold text-2xl mb-3">Kayıtlı Takımlar</h3>
  <div id="teams-list-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>`;

$("view-asistan").innerHTML=`
  <div class="flex items-center justify-between mb-3"><h2 class="font-display font-bold text-3xl">GP2 Akıllı Asistan</h2><span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">● 7/24 Aktif</span></div>
  <div class="flex flex-wrap gap-1.5 mb-3">
    <button onclick="askAssistant('Aktif scrimler')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Aktif Scrimler</button>
    <button onclick="askAssistant('Slotum hangisi?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Slotum</button>
    <button onclick="askAssistant('🔑 Pass nedir?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">🔑 Pass</button>
    <button onclick="askAssistant('📸 SS nasıl atılır?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">📸 SS</button>
    <button onclick="askAssistant('Saat kaç?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Saat</button>
    <button onclick="askAssistant('Şaka yap')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Şaka Yap</button>
  </div>
  <div class="card overflow-hidden flex flex-col h-[52vh] min-h-[340px]">
    <div id="assistant-messages" class="flex-1 overflow-y-auto p-4 space-y-3 text-sm"></div>
    <form onsubmit="handleAssistantForm(event)" class="p-3 border-t border-white/10 flex gap-2"><input id="assistant-input" placeholder="İstediğin her şeyi sor..." class="inp flex-1" /><button type="submit" class="btn bg-red-600 text-white">Sor</button></form>
  </div>`;

function switchAuthMode(m){$("auth-login-form").classList.toggle("hidden",m!=="login");$("auth-reg-form").classList.toggle("hidden",m!=="reg");$("tab-btn-login").className=`btn ${m==="login"?"bg-red-600 text-white":"bg-white/5 text-zinc-300"}`;$("tab-btn-reg").className=`btn ${m==="reg"?"bg-amber-500 text-black":"bg-white/5 text-zinc-300"}`;}
function handleUserLogin(e){e.preventDefault();const id=$("l-id").value.trim().toLowerCase(),pw=$("l-pass").value,u=(state.users||[]).find(x=>(x.nick.toLowerCase()===id||x.pubgId===id)&&x.pass===pw);if(!u)return showToast("Hesap bulunamadı veya şifre yanlış!");currentUser={nick:u.nick,pubgId:u.pubgId,contact:u.contact,role:u.role};localStorage.setItem("gp2_current_user",JSON.stringify(currentUser));syncUserUI();showToast("Hoş geldin "+u.nick);}
function handleUserRegister(e){e.preventDefault();const nick=$("r-nick").value.trim(),pid=$("r-pubgid").value.trim(),ct=$("r-contact").value.trim(),role=$("r-role").value,pass=$("r-pass").value;state.users=state.users||[];if(state.users.some(x=>x.nick.toLowerCase()===nick.toLowerCase()||x.pubgId===pid)){switchAuthMode("login");return showToast("Bu hesap zaten kayıtlı! Giriş Yap.");}state.users.push({nick,pubgId:pid,contact:ct,role,pass});saveState();currentUser={nick,pubgId:pid,contact:ct,role};localStorage.setItem("gp2_current_user",JSON.stringify(currentUser));syncUserUI();showToast("Kayıt tamamlandı!");}
function logoutUser(){currentUser=null;localStorage.removeItem("gp2_current_user");syncUserUI();showToast("Çıkış yapıldı.");}

function canViewPass(ev){if(isAdmin)return true;if(!currentUser)return false;const un=currentUser.nick.trim().toLowerCase(),uc=(currentUser.contact||"").trim().toLowerCase(),pid=currentUser.pubgId;const myT=state.teams.filter(t=>(t.owner||"").toLowerCase()===un||(t.captain||"").toLowerCase()===un||(uc&&(t.captain||"").toLowerCase()===uc)).map(t=>t.name.toUpperCase());return state.applications.some(a=>a.eventId===ev.id&&a.status==="approved"&&((a.userNick||"").toLowerCase()===un||(uc&&(a.contact||"").toLowerCase()===uc)||myT.includes(a.team)))||Object.values(ev.slots||{}).some(s=>!s.reserved&&((s.owner||"").toLowerCase()===un||(pid&&s.pubgId===pid)||myT.includes(s.team)));}
function openRoomPass(evId){const ev=state.events.find(e=>e.id===evId);if(!ev)return;let m=$("gp2-pass-modal");if(!m){m=document.createElement("div");m.id="gp2-pass-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4";document.body.appendChild(m);}const ok=canViewPass(ev);m.innerHTML=`<div class="card max-w-sm w-full p-6 relative border-amber-500/40"><button onclick="$('gp2-pass-modal').classList.add('hidden')" class="absolute top-3 right-4 text-zinc-400 text-2xl">&times;</button><div class="text-xs font-bold text-amber-400 mb-1">🔑 ODA PASS ALANI</div><h3 class="font-display font-bold text-2xl mb-3">${esc(ev.title)}</h3>${ok?`<div class="space-y-2.5 text-sm"><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Oda ID:</span><strong>${esc(ev.roomId||"Henüz eklenmedi")}</strong></div><div class="p-3 rounded-xl bg-white/5 flex justify-between"><span class="text-zinc-400">Şifre:</span><strong class="text-amber-400">${esc(ev.roomPass||"-")}</strong></div></div>`:`<div class="p-4 rounded-xl bg-red-600/15 border border-red-500/30 text-xs text-red-200">${!currentUser?"🔒 Önce Giriş Yap sekmesinden giriş yap!":"⏳ Bu turnuvada henüz slotun yok."}</div>${!currentUser?`<button onclick="$('gp2-pass-modal').classList.add('hidden');switchMainTab('giris')" class="btn bg-red-600 text-white w-full mt-3">Giriş Yap</button>`:""}`}</div>`;m.classList.remove("hidden");m.classList.add("flex");}

function syncUserUI(){$("user-auth-box").classList.toggle("hidden",!!currentUser);$("user-profile-box").classList.toggle("hidden",!currentUser);$("nav-user-label").textContent=currentUser?currentUser.nick:"Giriş Yap";$("nav-user-dot").className=`w-2 h-2 rounded-full ${currentUser?"bg-emerald-400":"bg-zinc-500"}`;if(currentUser){$("prof-avatar").textContent=currentUser.nick[0].toUpperCase();$("prof-nick").textContent=currentUser.nick;$("prof-meta").textContent=`ID: ${currentUser.pubgId} · ${currentUser.role}`;const apps=state.applications.filter(a=>a.userNick===currentUser.nick);$("user-applications-list").innerHTML=apps.length?apps.map(a=>`<div class="p-2 rounded bg-white/5 flex justify-between"><span>${esc(a.team)} (#${esc(a.slot)}) · ${esc(a.eventTitle)}</span><strong class="text-amber-300">${a.status==="approved"?"🔑 Pass Açık":a.status}</strong></div>`).join(""):"Henüz slot almadın.";}}
function updateTeamPreview(){$("team-preview-card").className=`rounded-2xl p-5 bg-gradient-to-br ${$("t-color").value} border border-white/20`;$("prev-name").textContent=($("t-name").value.trim()||"TAKIM ADINIZ").toUpperCase();$("prev-tag").textContent=`[${($("t-tag").value.trim()||"TAG").toUpperCase()}]`;$("prev-captain").textContent="Kaptan: "+($("t-captain").value.trim()||"-");}
function createTeam(e){e.preventDefault();state.teams.unshift({id:"tm-"+Date.now(),name:$("t-name").value.trim().toUpperCase(),tag:$("t-tag").value.trim().toUpperCase(),captain:$("t-captain").value.trim(),owner:currentUser?currentUser.nick:"",color:$("t-color").value,verified:false,roster:[$("t-p1").value,$("t-p2").value,$("t-p3").value,$("t-p4").value,$("t-sub").value].filter(Boolean)});saveState();renderTeams();renderEvents();e.target.reset();updateTeamPreview();showToast("Takım oluşturuldu!");}
function renderTeams(){$("teams-list-grid").innerHTML=state.teams.map(t=>`<div class="card p-4 flex flex-col justify-between"><div><div class="rounded-xl p-4 bg-gradient-to-br ${esc(t.color)} mb-2"><span class="px-2 py-0.5 rounded bg-black/40 text-[11px] font-bold">[${esc(t.tag)}]</span> ${t.verified?"✔":""}<div class="font-display font-bold text-2xl mt-1">${esc(t.name)}</div><div class="text-xs text-white/80">${esc(t.captain)}</div></div><div class="text-xs text-zinc-400 mb-3">${t.roster.map(esc).join(", ")}</div></div><button onclick="applyWithTeam('${t.id}')" class="btn bg-red-600 text-white w-full">Bu Takımla Slot Al</button></div>`).join("");}
function applyWithTeam(id){const t=state.teams.find(x=>x.id===id);if(!t)return;$("apply-team").value=t.name;$("apply-tag").value=t.tag;$("apply-contact").value=t.captain;$("apply-roster").value=t.roster.join(", ");const op=state.events.find(e=>e.status==="open");if(op)openSlotPicker(op.id);else showToast("Açık turnuva yok.");}

function addBot(h,btns=[]){const b=btns.map(x=>`<button onclick="${x[1]}" class="px-2.5 py-1 rounded bg-white/10 text-xs font-bold text-amber-300">${esc(x[0])}</button>`).join("");const box=$("assistant-messages");box.innerHTML+=`<div class="flex justify-start"><div class="max-w-[88%] p-3 rounded-2xl bg-zinc-900 border border-white/10 leading-relaxed"><div class="text-[10px] text-emerald-400 font-bold mb-1">GP2 Asistan</div><div>${h}</div>${b?`<div class="flex flex-wrap gap-1.5 mt-2">${b}</div>`:""}</div></div>`;box.scrollTop=box.scrollHeight;}
function handleAssistantForm(e){e.preventDefault();const q=$("assistant-input").value.trim();if(!q)return;$("assistant-input").value="";askAssistant(q);}

async function wikiLookup(raw){
  const q=raw.toLocaleLowerCase("tr-TR").replace(/\b(kimdir|nedir|ne demek|neresi|nerede|hakkında|bilgi ver|anlat|kim|ne|kaç|nasıl|mı|mi|mu|mü)\b|[?!.]/g," ").replace(/\s+/g," ").trim();
  if(q.length<2)return null;
  try{
    const sr=await fetch(`https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=1&format=json&origin=*`).then(r=>r.json());
    const hit=sr?.query?.search?.[0];if(!hit)return null;
    const sm=await fetch(`https://tr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`).then(r=>r.json());
    const txt=(sm?.extract||"").trim(),words=q.split(" ").filter(w=>w.length>2);
    if(!txt||sm.type==="disambiguation")return null;
    if(words.length&&!words.some(w=>(hit.title+" "+txt).toLocaleLowerCase("tr-TR").includes(w)))return null;
    return `<strong>${esc(sm.title)}:</strong> ${esc(txt.length>360?txt.slice(0,360)+"...":txt)}`;
  }catch{return null;}
}

async function askAssistant(q){
  const box=$("assistant-messages");
  box.innerHTML+=`<div class="flex justify-end"><div class="max-w-[80%] p-3 rounded-2xl bg-red-600 text-white">${esc(q)}</div></div>`;
  box.scrollTop=box.scrollHeight;
  const s=q.toLocaleLowerCase("tr-TR").trim();

  if(/^(sa|slm|selam|merhaba|hey|naber|nasılsın)/.test(s))return addBot("Selam! İyiyim, sen nasılsın? Aklına gelen her soruyu sorabilirsin!");
  if(s.includes("teşekkür")||s.includes("sağol")||s.includes("eyv")||s.includes("tşk"))return addBot("Rica ederim, her zaman buradayım! 🙌");
  if(s.includes("kimsin")||s.includes("adın ne"))return addBot("Ben <strong>GP2 Asistan</strong>! Hem genel soruları cevaplarım hem de GP2 turnuvalarında yardımcı olurum.");
  if(s.includes("saat")||s.includes("tarih")||s.includes("bugün"))return addBot(`Şu an tarih ve saat: <strong>${new Date().toLocaleString("tr-TR")}</strong>`);
  if(s.includes("şaka")||s.includes("espri")||s.includes("fıkra"))return addBot("PUBG'de arkadaşın 'Bende hiç mermi yok' deyip son kill'i çalınca anlarsın ki tek düşman rakip değildir 😄");

  const mathExp=s.replace(/kaç eder|kaç yapar|kaçtır|kaç|eşittir|=|\?/g,"").replace(/[x×]/g,"*").replace(/÷/g,"/").replace(/,/g,".").trim();
  if(/^[0-9+\-*/().\s]{3,}$/.test(mathExp)&&/[+\-*/]/.test(mathExp)){try{const v=Function("return("+mathExp+")")();if(Number.isFinite(v))return addBot(`Sonuç: <strong>${v}</strong>`);}catch{}}

  if(s.includes("slotum")||s.includes("aldım mı")){if(!currentUser)return addBot("Önce Giriş Yap sekmesinden giriş yapmalısın.",[["Giriş Yap","switchMainTab('giris')"]]);const m=state.events.map(e=>[e,findMySlot(e)]).filter(([,x])=>x);return m.length?addBot(m.map(([e,x])=>`✔ <strong>${esc(e.title)}</strong> → Slot #${x[0]} (${esc(x[1].team)})`).join("<br>")):addBot("Henüz slot almadın.",[["Scrimler","switchMainTab('scrimler')"]]);}
  if(s.includes("aktif")||s.includes("scrim")||s.includes("turnuva")||s.includes("boş slot")){const op=state.events.filter(e=>e.status==="open");return op.length?addBot(op.map(e=>`• <strong>${esc(e.title)}</strong> (${esc(e.prize)}) → ${e.maxTeams-Object.keys(e.slots||{}).length}/${e.maxTeams} boş`).join("<br>"),op.slice(0,2).map(e=>["Slot Al",`openSlotPicker('${e.id}')`])):addBot("Şu an açık turnuva yok.");}
  if(s.includes("rezerve"))return addBot("Sarı <strong>🔒 REZERVE</strong> slotlar yöneticiler tarafından ayrılmıştır, alınamaz.");
  if(s.includes("ss")||s.includes("ekran görüntüsü"))return addBot("Maç sonu karttaki <strong>📸 SS At</strong> butonundan takım adınla yükle. Her takım sadece kendi SS'lerini görür.");
  if(s.includes("pass")||s.includes("oda id")||s.includes("oda şifre"))return addBot("Oda ID ve Şifre maçtan 15 dk önce eklenir; sadece slotlu takımlar <strong>🔑 Pass</strong> butonundan görür.");
  if(s.includes("puan")||s.includes("wwcd"))return addBot("Puanlama: 1.=10, 2.=6, 3.=5, 4.=4, 5.=3, 6.=2, 7-8.=1 puan + Her Kill +1.");
  if(s.includes("kural")||s.includes("hile")||s.includes("emülatör"))return addBot("Hile, emülatör, config ve teaming yasaktır; herkes kendi slotunda beklemelidir.");
  if(s.includes("ödül")||s.includes("iban")||s.includes("papara"))return addBot("Ödüller Result onaylandıktan sonra kaptanın IBAN/Papara hesabına yatar.");
  if(s.includes("hassasiyet")||s.includes("m416")||s.includes("silah"))return addBot("PUBG Mobile'da yakın-orta mesafede <strong>M416 + UMP45/DBS</strong> en dengeli ikilidir; jiroskop kullanmak sprey kontrolünü ciddi artırır!");

  const wk=await wikiLookup(q);
  if(wk)return addBot(wk);
  addBot("Bunu bilmiyorum, bu soruya şu an net bir cevap veremem. İstersen başka bir soru sorabilirsin!");
}

addBot("Merhaba! Ben <strong>GP2 Asistan</strong>. Sadece turnuvalar değil; genel bilgi, matematik, saat, PUBG taktikleri dahil istediğin her şeyi sorabilirsin!");
syncUserUI();renderTeams();
