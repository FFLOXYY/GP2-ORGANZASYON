$("view-asistan").innerHTML=`
  <div class="flex items-center justify-between mb-3"><h2 class="font-display font-bold text-3xl">GP2 AI Asistan</h2><span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">● Gemini AI Aktif</span></div>
  <div class="flex flex-wrap gap-1.5 mb-3">
    <button onclick="askAssistant('Şu an aktif hangi scrimler ve kaç boş slot var?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Aktif Scrimler</button>
    <button onclick="askAssistant('Benim slotum hangisi?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Slotum</button>
    <button onclick="askAssistant('Pass nedir ve ne zaman gelir?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">🔑 Pass</button>
    <button onclick="askAssistant('Kurallar ve ban cezaları neler?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Kurallar</button>
    <button onclick="askAssistant('PUBG Mobile için en iyi yakın mesafe silah ikilisi nedir?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">PUBG Taktik</button>
  </div>
  <div class="card overflow-hidden flex flex-col h-[52vh] min-h-[340px]">
    <div id="assistant-messages" class="flex-1 overflow-y-auto p-4 space-y-3 text-sm"></div>
    <form onsubmit="handleAssistantForm(event)" class="p-3 border-t border-white/10 flex gap-2"><input id="assistant-input" placeholder="Gemini yapay zekaya istediğin her şeyi sor..." class="inp flex-1" /><button type="submit" class="btn bg-red-600 text-white">Sor</button></form>
  </div>`;

function addBot(h,id=""){
  const box=$("assistant-messages");
  box.innerHTML+=`<div ${id?`id="${id}"`:""} class="flex justify-start"><div class="max-w-[88%] p-3 rounded-2xl bg-zinc-900 border border-white/10 leading-relaxed"><div class="text-[10px] text-emerald-400 font-bold mb-1">GP2 Gemini AI</div><div>${h}</div></div></div>`;
  box.scrollTop=box.scrollHeight;
}
function handleAssistantForm(e){e.preventDefault();const q=$("assistant-input").value.trim();if(!q)return;$("assistant-input").value="";askAssistant(q);}

function buildLiveCtx(){
  const op=state.events.filter(e=>e.status==="open").map(e=>`${e.title} (${e.prize}, ${e.maxTeams-Object.keys(e.slots||{}).length}/${e.maxTeams} boş)`).join("; ")||"Açık scrim yok";
  const myS=state.events.map(e=>[e,findMySlot(e)]).filter(([,m])=>m).map(([e,m])=>`${e.title}: Slot #${m[0]} (${m[1].team})`).join(", ")||"Yok";
  const mvps=(state.mvps||[]).slice(0,2).map(m=>`${m.saat} MVP: ${m.name} (${m.team})`).join(", ")||"Yok";
  return `Açık Scrimler: [${op}]. Kullanıcının Slotu: [${myS}]. MVP: [${mvps}]. Şu anki tarih/saat: ${new Date().toLocaleString("tr-TR")}.`;
}

async function askAssistant(q){
  const box=$("assistant-messages");
  box.innerHTML+=`<div class="flex justify-end"><div class="max-w-[80%] p-3 rounded-2xl bg-red-600 text-white">${esc(q)}</div></div>`;
  box.scrollTop=box.scrollHeight;
  const tid="bot-wait-"+Date.now();
  addBot(`<span class="text-zinc-400 animate-pulse">Düşünüyor...</span>`,tid);
  try{
    const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q,ctx:buildLiveCtx()})});
    const d=await r.json();
    const el=$(tid);if(el)el.remove();
    if(!r.ok||!d.ok)return addBot(esc(d.error||"Şu an yanıt veremiyorum, biraz sonra tekrar dene."));
    const fmt=esc(d.text).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br>");
    addBot(fmt);
  }catch{const el=$(tid);if(el)el.remove();addBot("Bağlantı hatası oluştu, tekrar dener misin?");}
}
addBot("Merhaba! Ben <strong>GP2 Gemini AI</strong>. Artık hem tüm turnuva bilgilerini canlı biliyorum hem de istediğin her soruya yapay zekayla cevap veriyorum! 🤖🔥");

let _pwaPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();_pwaPrompt=e;});
$("hero-live-link")?.insertAdjacentHTML("afterend",`<button onclick="installGP2App()" class="btn bg-amber-500 text-black inline-flex items-center gap-1">📱 Uygulamayı İndir</button>`);

async function installGP2App(){
  if(_pwaPrompt){_pwaPrompt.prompt();await _pwaPrompt.userChoice;_pwaPrompt=null;return;}
  const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  let m=$("gp2-app-modal");if(!m){m=document.createElement("div");m.id="gp2-app-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4";document.body.appendChild(m);}
  m.innerHTML=`<div class="card max-w-sm w-full p-5 relative border-amber-500/40 space-y-3"><button onclick="$('gp2-app-modal').classList.add('hidden')" class="absolute top-3 right-4 text-2xl">&times;</button><div class="flex items-center gap-3"><img src="IMG-20261204-WA0000.jpg" class="w-12 h-12 rounded-xl object-cover border border-amber-400/50"/><div><div class="font-display font-bold text-xl">GP2 ORGANİZASYON</div><div class="text-xs text-amber-400">Ana Ekrana Kur</div></div></div>${isIOS?`<div class="p-3 rounded-xl bg-white/5 text-xs space-y-1"><strong>iPhone (Safari):</strong><div>1. Alttaki <strong>Paylaş (↑)</strong> simgesine bas.</div><div>2. <strong>"Ana Ekrana Ekle"</strong> de.</div></div>`:`<div class="p-3 rounded-xl bg-white/5 text-xs space-y-1"><strong>Android (Chrome):</strong><div>1. Sağ üstteki <strong>⋮ (üç nokta)</strong> menüsüne bas.</div><div>2. <strong>"Uygulamayı yükle / Ana ekrana ekle"</strong> de.</div></div>`}${isAdmin?`<button onclick="downloadLogoPNG()" class="btn bg-white/10 w-full text-[11px]">👑 Logoyu PNG İndir (icon.png)</button><button onclick="downloadOGBanner()" class="btn bg-amber-500/20 text-amber-300 w-full text-[11px]">👑 4 Köşeli Link Banner İndir (og-banner.png)</button>`:""}</div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}
function downloadLogoPNG(){const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=512;c.height=512;c.getContext("2d").drawImage(img,0,0,512,512);const a=document.createElement("a");a.download="icon.png";a.href=c.toDataURL("image/png");a.click();showToast("icon.png indirildi!");};img.src="IMG-20261204-WA0000.jpg";}
function downloadOGBanner(){const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=1200;c.height=630;const ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1200,630);const p=52,sc=Math.min((1200-p*2)/img.width,(630-p*2)/img.height),w=img.width*sc,h=img.height*sc;ctx.drawImage(img,(1200-w)/2,(630-h)/2,w,h);const a=document.createElement("a");a.download="og-banner.png";a.href=c.toDataURL("image/png");a.click();showToast("og-banner.png indirildi!");};img.src="IMG_20261203_164141_266.jpg";}
// SON-ASISTAN
