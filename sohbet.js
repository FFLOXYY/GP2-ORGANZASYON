const CHAT_BASE="https://gp2-org-default-rtdb.firebaseio.com/gp2chat";
let chatTab="genel",chatCfg={genOpen:true,genWrite:true,slotOpen:true,slotWrite:true,aiMod:true},_chatTm=null,_lastSend=0;
const BAD_W=/\b(amk|aq|oç|oc|piç|sik|yarrak|göt|orospu|kahpe|pezevenk|ananı|sülaleni|ibne|puşt)\b/i;

($("gp2-notif-btn")||$("nav-admin-badge"))?.insertAdjacentHTML("beforebegin",`<button onclick="openChatModal('genel')" title="Canlı Sohbet" class="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">💬</button>`);
$("hero-live-link")?.insertAdjacentHTML("afterend",`<button onclick="openChatModal('genel')" class="btn bg-blue-500/20 text-blue-300 border border-blue-500/30">💬 Canlı Sohbet</button>`);

async function loadChatCfg(){try{const d=await fetch(`${CHAT_BASE}/cfg.json`).then(r=>r.json());if(d)chatCfg={genOpen:d.genOpen!==false,genWrite:d.genWrite!==false,slotOpen:d.slotOpen!==false,slotWrite:d.slotWrite!==false,aiMod:d.aiMod!==false};}catch{}}
async function toggleChatCfg(k){if(!isAdmin)return;chatCfg[k]=!chatCfg[k];await fetch(`${CHAT_BASE}/cfg.json`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(chatCfg)});renderChatUI();showToast("Sohbet ayarı güncellendi!");}
function getChatRoomKey(){return chatTab==="genel"?"genel":"slot_"+($("chat-ev-sel")?.value||state.events[0]?.id||"x");}
function closeChatModal(){$("gp2-chat-modal")?.classList.add("hidden");clearInterval(_chatTm);}

async function openChatModal(tab){
  if(tab)chatTab=tab;await loadChatCfg();
  let m=$("gp2-chat-modal");if(!m){m=document.createElement("div");m.id="gp2-chat-modal";m.className="fixed inset-0 z-[72] hidden items-center justify-center bg-black/85 p-3";document.body.appendChild(m);}
  m.classList.remove("hidden");m.classList.add("flex");renderChatUI();
  clearInterval(_chatTm);_chatTm=setInterval(async()=>{await loadChatCfg();loadChatMsgs();},3000);
}

function renderChatUI(){
  const m=$("gp2-chat-modal");if(!m)return;
  const evOpts=state.events.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join(""),prevEv=$("chat-ev-sel")?.value||state.events[0]?.id||"";
  const isG=chatTab==="genel",openFlag=isG?chatCfg.genOpen:chatCfg.slotOpen,writeFlag=isG?chatCfg.genWrite:chatCfg.slotWrite;
  const ev=state.events.find(e=>e.id===prevEv)||state.events[0],slotOk=isG?true:(isAdmin||(ev&&canViewPass(ev)));
  const defNick=isAdmin?(adminRole==="head"?"👑 Baş Admin":`🛡️ ${adminName}`):(ev&&findMySlot(ev)?findMySlot(ev)[1].team:(getMyIg()?"@"+getMyIg():""));
  const admBar=isAdmin?`<div class="flex flex-wrap gap-1.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px]"><button onclick="toggleChatCfg('${isG?"genWrite":"slotWrite"}')" class="px-2 py-1 rounded ${writeFlag?"bg-orange-500/30 text-orange-200":"bg-emerald-600 text-white"} font-bold">${writeFlag?"🔒 Yazmayı Kapat":"🔓 Yazmayı Aç"}</button><button onclick="toggleChatCfg('${isG?"genOpen":"slotOpen"}')" class="px-2 py-1 rounded ${openFlag?"bg-red-600/30 text-red-200":"bg-emerald-600 text-white"} font-bold">${openFlag?"🚫 Odayı Kapat":"👁️ Odayı Aç"}</button><button onclick="toggleChatCfg('aiMod')" class="px-2 py-1 rounded ${chatCfg.aiMod?"bg-purple-600/40 text-purple-200":"bg-white/10 text-zinc-400"} font-bold">🤖 AI Koruma:${chatCfg.aiMod?"Açık":"Kapalı"}</button><button onclick="clearChatRoom(this)" class="px-2 py-1 rounded bg-white/10 font-bold">🗑️</button></div>`:"";
  m.innerHTML=`<div class="card max-w-lg w-full h-[84vh] flex flex-col p-4 relative border-blue-500/30 space-y-2.5"><div class="flex justify-between items-center"><div class="font-display font-bold text-2xl">💬 GP2 Canlı Sohbet</div><button onclick="closeChatModal()" class="text-2xl">&times;</button></div><div class="grid grid-cols-2 gap-2"><button onclick="openChatModal('genel')" class="btn ${isG?"bg-red-600 text-white":"bg-white/5 text-zinc-300"}">🌍 Genel Sohbet</button><button onclick="openChatModal('slot')" class="btn ${!isG?"bg-amber-500 text-black":"bg-white/5 text-zinc-300"}">🔑 Slot Sohbeti</button></div>${!isG?`<select id="chat-ev-sel" onchange="renderChatUI()" class="inp text-xs">${evOpts}</select>`:""}${admBar}${(!openFlag&&!isAdmin)?`<div class="flex-1 flex items-center justify-center text-center p-6 text-xs text-red-300 bg-red-600/10 rounded-xl">🚫 Sohbet odası kapalı.</div>`:(!slotOk?`<div class="flex-1 flex flex-col justify-center p-5 text-center space-y-3 bg-white/[0.02] rounded-xl"><div class="text-xs text-red-200">🔒 Bu sohbet sadece bu scrimde <strong>slot alan</strong> takımlara özeldir.</div><form onsubmit="verifyChatIg(event)" class="space-y-2"><input id="chat-ig-inp" required placeholder="Takım veya Instagram" class="inp text-xs" /><button type="submit" class="btn bg-amber-500 text-black w-full">Doğrula</button></form></div>`:`<div id="chat-msgs-box" class="flex-1 overflow-y-auto p-3 space-y-2 bg-black/25 rounded-xl border border-white/5 text-xs">Yükleniyor...</div>${(!writeFlag&&!isAdmin)?`<div class="p-2.5 rounded-xl bg-zinc-900 text-center text-xs text-amber-300 font-bold">🔒 Yönetici yazmayı kapattı.</div>`:`<form onsubmit="sendChatMsg(event)" class="flex gap-1.5"><input id="chat-nick-inp" required value="${esc(defNick)}" placeholder="Ad/Takım" class="inp !w-28 text-xs" ${isAdmin?"readonly":""} /><input id="chat-txt-inp" required maxlength="200" placeholder="Mesaj yaz..." class="inp flex-1 text-xs" /><button id="chat-send-btn" type="submit" class="btn bg-red-600 text-white">At</button></form>`}`)}</div>`;
  if(!isG&&$("chat-ev-sel")&&prevEv)$("chat-ev-sel").value=prevEv;
  if((openFlag||isAdmin)&&slotOk)loadChatMsgs();
}
function verifyChatIg(e){e.preventDefault();const v=normIg($("chat-ig-inp").value);if(!v)return;localStorage.setItem("gp2_pass_key",v);renderChatUI();}

function loadChatMsgs(){
  const box=$("chat-msgs-box");if(!box)return;const room=getChatRoomKey();
  fetch(`${CHAT_BASE}/${room}.json`).then(r=>r.json()).then(d=>{
    const arr=Object.entries(d||{}).filter(([,v])=>v&&v.txt).slice(-50),atBot=box.scrollTop+box.clientHeight>=box.scrollHeight-40;
    box.innerHTML=arr.length?arr.map(([k,v])=>`<div class="p-2 rounded-lg ${v.adm?"bg-amber-500/15 border border-amber-500/30":"bg-white/5"} flex justify-between gap-2"><div><strong class="${v.adm?"text-amber-300":"text-red-400"}">${esc(v.nick)}:</strong> <span class="text-zinc-200">${esc(v.txt)}</span> <span class="text-[9px] text-zinc-500 ml-1">${esc(v.t||"")}</span></div>${isAdmin?`<button onclick="delChatMsg('${room}','${k}')" class="text-red-400 font-bold shrink-0">&times;</button>`:""}</div>`).join(""):"<p class='text-zinc-500 text-center py-4'>Henüz mesaj yok!</p>";
    if(atBot)box.scrollTop=box.scrollHeight;
  }).catch(()=>{});
}

async function sendChatMsg(e){
  e.preventDefault();if(Date.now()-_lastSend<2000)return showToast("Çok hızlı yazıyorsun!");
  const isG=chatTab==="genel";if(!isAdmin&&((isG&&!chatCfg.genWrite)||(!isG&&!chatCfg.slotWrite)))return showToast("Yazma kapalı!");
  const nick=$("chat-nick-inp").value.trim(),txt=$("chat-txt-inp").value.trim();if(!nick||!txt)return;
  if(!isAdmin&&BAD_W.test(txt))return showToast("🚫 Küfür ve hakaret yasaktır (Perma Ban sebebi)!");
  const btn=$("chat-send-btn");btn.disabled=true;
  if(!isAdmin&&chatCfg.aiMod){
    try{const r=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"mod",text:txt})});const d=await r.json();if(d.ok&&d.data?.bad){btn.disabled=false;return showToast("🤖 AI Koruma: Küfür/hakaret tespit edildi, gönderilmedi!");}}catch{}
  }
  btn.disabled=false;_lastSend=Date.now();$("chat-txt-inp").value="";
  fetch(`${CHAT_BASE}/${getChatRoomKey()}.json`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nick,txt,adm:isAdmin,t:new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})})}).then(()=>loadChatMsgs());
}
function delChatMsg(room,k){if(isAdmin)fetch(`${CHAT_BASE}/${room}/${k}.json`,{method:"DELETE"}).then(()=>loadChatMsgs());}
function clearChatRoom(btn){if(!isAdmin)return;if(btn.dataset.ok!=="1"){btn.dataset.ok="1";btn.textContent="Emin misin?";setTimeout(()=>{if(btn){btn.dataset.ok="";btn.textContent="🗑️";}},3000);return;}fetch(`${CHAT_BASE}/${getChatRoomKey()}.json`,{method:"DELETE"}).then(()=>{loadChatMsgs();showToast("Temizlendi!");});}
// SON-SOHBET
