$("view-asistan").innerHTML=`
  <div class="flex items-center justify-between mb-3"><h2 class="font-display font-bold text-3xl">GP2 Akıllı Asistan</h2><span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">● 7/24 Aktif</span></div>
  <div class="flex flex-wrap gap-1.5 mb-3">
    <button onclick="askAssistant('Aktif scrimler')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Aktif Scrimler</button>
    <button onclick="askAssistant('Slotum hangisi?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Slotum</button>
    <button onclick="askAssistant('Pass nedir?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">🔑 Pass</button>
    <button onclick="askAssistant('SS nasıl atılır?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">📸 SS</button>
    <button onclick="askAssistant('Kurallar neler?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Kurallar</button>
    <button onclick="askAssistant('Saat kaç?')" class="btn !py-1.5 !px-2.5 bg-white/5 border border-white/10">Saat</button>
  </div>
  <div class="card overflow-hidden flex flex-col h-[52vh] min-h-[340px]">
    <div id="assistant-messages" class="flex-1 overflow-y-auto p-4 space-y-3 text-sm"></div>
    <form onsubmit="handleAssistantForm(event)" class="p-3 border-t border-white/10 flex gap-2"><input id="assistant-input" placeholder="İstediğin her şeyi sor..." class="inp flex-1" /><button type="submit" class="btn bg-red-600 text-white">Sor</button></form>
  </div>`;

function addBot(h,btns=[]){const b=btns.map(x=>`<button onclick="${x[1]}" class="px-2.5 py-1 rounded bg-white/10 text-xs font-bold text-amber-300">${esc(x[0])}</button>`).join("");const box=$("assistant-messages");box.innerHTML+=`<div class="flex justify-start"><div class="max-w-[88%] p-3 rounded-2xl bg-zinc-900 border border-white/10 leading-relaxed"><div class="text-[10px] text-emerald-400 font-bold mb-1">GP2 Asistan</div><div>${h}</div>${b?`<div class="flex flex-wrap gap-1.5 mt-2">${b}</div>`:""}</div></div>`;box.scrollTop=box.scrollHeight;}
function handleAssistantForm(e){e.preventDefault();const q=$("assistant-input").value.trim();if(!q)return;$("assistant-input").value="";askAssistant(q);}

async function wikiLookup(raw){
  if(/\b(sen|senin|sana|seni|ben|benim|bana|beni|biz|dur|sus|git|gel|kapat|napıyorsun|nasılsın)\b/.test(raw.toLocaleLowerCase("tr-TR")))return null;
  const q=raw.toLocaleLowerCase("tr-TR").replace(/\b(kimdir|nedir|ne demek|neresi|nerede|hakkında|bilgi ver|anlat|kim|ne|kaç|nasıl|mı|mi|mu|mü|ile|ve)\b|[?!.]/g," ").replace(/\s+/g," ").trim();
  if(q.length<3)return null;
  try{const sr=await fetch(`https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=1&format=json&origin=*`).then(r=>r.json());const hit=sr?.query?.search?.[0];if(!hit)return null;const sm=await fetch(`https://tr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`).then(r=>r.json());const txt=(sm?.extract||"").trim(),titles=(hit.title+" "+(sm.title||"")).toLocaleLowerCase("tr-TR"),words=q.split(" ").filter(w=>w.length>2);if(!txt||sm.type==="disambiguation"||!words.length||!words.some(w=>titles.includes(w)))return null;return `<strong>${esc(sm.title)}:</strong> ${esc(txt.length>350?txt.slice(0,350)+"...":txt)}`;}catch{return null;}
}

async function askAssistant(q){
  const box=$("assistant-messages");box.innerHTML+=`<div class="flex justify-end"><div class="max-w-[80%] p-3 rounded-2xl bg-red-600 text-white">${esc(q)}</div></div>`;box.scrollTop=box.scrollHeight;
  const s=q.toLocaleLowerCase("tr-TR").trim();
  if(/^(sa|slm|selam|merhaba|hey|naber|nasılsın|napıyorsun)/.test(s))return addBot("Selam! İyiyim, sen nasılsın? İstediğin her şeyi sorabilirsin!");
  if(/^(dur|sus|tamam|ok|okay|peki|boşver|yeter|bb|görüşürüz)$/.test(s))return addBot("Tamamdır, bekliyorum! 👍");
  if(s.includes("yaşın")||s.includes("yaşin")||s.includes("kaç yaşında"))return addBot("Ben bir dijital asistanım, yaşım yok ama GP2 için 7/24 buradayım! 🤖");
  if(s.includes("kimsin")||s.includes("adın ne")||s.includes("nesin"))return addBot("Ben <strong>GP2 Asistan</strong>! Hem GP2 turnuvalarında hem genel sorularda yardımcı oluyorum.");
  if(s.includes("teşekkür")||s.includes("sağol")||s.includes("eyv")||s.includes("tşk"))return addBot("Rica ederim, her zaman buradayım! 🙌");
  if(s.includes("saat")||s.includes("tarih")||s.includes("bugün gün"))return addBot(`Şu an tarih ve saat: <strong>${new Date().toLocaleString("tr-TR")}</strong>`);
  if(s.includes("şaka")||s.includes("espri")||s.includes("fıkra"))return addBot("PUBG'de arkadaşın 'Bende hiç mermi yok' deyip son kill'i çalınca anlarsın ki tek düşman rakip değildir 😄");
  const mathExp=s.replace(/kaç eder|kaç yapar|kaçtır|kaç|eşittir|=|\?/g,"").replace(/[x×]/g,"*").replace(/÷/g,"/").replace(/,/g,".").trim();
  if(/^[0-9+\-*/().\s]{3,}$/.test(mathExp)&&/[+\-*/]/.test(mathExp)){try{const v=Function("return("+mathExp+")")();if(Number.isFinite(v))return addBot(`Sonuç: <strong>${v}</strong>`);}catch{}}
  if(s.includes("pass")||s.includes("oda id")||s.includes("oda şifre"))return addBot("<strong>🔑 Pass Sistemi:</strong> Oda ID ve Şifre <strong>belirlediğimiz saatte gelir</strong>. Sadece slotu olan takımlar <strong>🔑 Pass</strong> butonundan görebilir!");
  if(/(^|\s|['’])ss($|\s|['’?!.,]|ler|leri|i|e|de|ten)/.test(s)||s.includes("ekran görüntüsü"))return addBot("Maç bitiminde karttaki <strong>📸 SS At</strong> butonundan takım adınla yükle. Her takım sadece kendi SS'lerini görür.");
  if(s.includes("ban")||s.includes("kural")||s.includes("hile")||s.includes("küfür"))return addBot("<strong>Kurallar & Banlar:</strong><br>• SC katılmama: 2 Gün Ban<br>• Yasaklı öğe: 1 Gün Ban<br>• Admin/Ailevi küfür & Hile: Perma Ban!",[["Kurallara Git","switchMainTab('kurallar')"]]);
  if(s.includes("30")||s.includes("kapan"))return addBot("Slot alımları scrim başlamadan <strong>30 dakika önce</strong> kapanır!");
  if(s.includes("slotum")||s.includes("aldım mı")){const m=state.events.map(e=>[e,findMySlot(e)]).filter(([,x])=>x);return m.length?addBot(m.map(([e,x])=>`✔ <strong>${esc(e.title)}</strong> → Slot #${x[0]} (${esc(x[1].team)})`).join("<br>")):addBot("Bu cihazda henüz slotun görünmüyor.",[["Scrimler","switchMainTab('scrimler')"]]);}
  if(s.includes("aktif")||s.includes("scrim")||s.includes("turnuva")||s.includes("boş slot")){const op=state.events.filter(e=>e.status==="open");return op.length?addBot(op.map(e=>`• <strong>${esc(e.title)}</strong> (${esc(e.prize)}) → ${e.maxTeams-Object.keys(e.slots||{}).length}/${e.maxTeams} boş`).join("<br>"),op.slice(0,2).map(e=>["Slot Al",`openSlotPicker('${e.id}')`])):addBot("Açık turnuva yok.");}
  if(s.includes("rezerve"))return addBot("Sarı <strong>🔒 REZERVE</strong> slotlar yöneticilere ayrılmıştır.");
  if(s.includes("puan")||s.includes("wwcd"))return addBot("Puanlama: 1.=10, 2.=6, 3.=5, 4.=4, 5.=3, 6.=2, 7-8.=1 puan + Her Kill +1.");
  if(s.includes("ödül")||s.includes("iban")||s.includes("papara"))return addBot("Ödüller Result onaylanınca kaptanın IBAN/Papara hesabına yatar.");
  const wk=await wikiLookup(q);if(wk)return addBot(wk);
  addBot("Bunu bilmiyorum, bu soruya şu an net bir cevap veremem. Başka bir şey sorabilirsin!");
}
addBot("Merhaba! Ben <strong>GP2 Asistan</strong>. İstediğin her şeyi sorabilirsin!");

let _pwaPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();_pwaPrompt=e;});
$("hero-live-link")?.insertAdjacentHTML("afterend",`<button onclick="installGP2App()" class="btn bg-amber-500 text-black inline-flex items-center gap-1">📱 Uygulamayı İndir</button>`);

async function installGP2App(){
  if(_pwaPrompt){_pwaPrompt.prompt();await _pwaPrompt.userChoice;_pwaPrompt=null;return;}
  const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  let m=$("gp2-app-modal");if(!m){m=document.createElement("div");m.id="gp2-app-modal";m.className="fixed inset-0 z-50 hidden items-center justify-center bg-black/80 p-4";document.body.appendChild(m);}
  m.innerHTML=`<div class="card max-w-sm w-full p-5 relative border-amber-500/40 space-y-3"><button onclick="$('gp2-app-modal').classList.add('hidden')" class="absolute top-3 right-4 text-2xl">&times;</button><div class="flex items-center gap-3"><img src="IMG_20261203_164137_281.jpg" class="w-12 h-12 rounded-xl object-cover border border-amber-400/50"/><div><div class="font-display font-bold text-xl">GP2 ORGANİZASYON</div><div class="text-xs text-amber-400">Ana Ekrana Kur</div></div></div>${isIOS?`<div class="p-3 rounded-xl bg-white/5 text-xs space-y-1"><strong>iPhone (Safari):</strong><div>1. Alttaki <strong>Paylaş (↑)</strong> simgesine bas.</div><div>2. <strong>"Ana Ekrana Ekle"</strong> de.</div></div>`:`<div class="p-3 rounded-xl bg-white/5 text-xs space-y-1"><strong>Android (Chrome):</strong><div>1. Sağ üstteki <strong>⋮ (üç nokta)</strong> menüsüne bas.</div><div>2. <strong>"Uygulamayı yükle / Ana ekrana ekle"</strong> de.</div></div>`}${isAdmin?`<button onclick="downloadLogoPNG()" class="btn bg-white/10 w-full text-[11px]">👑 Logoyu PNG İndir (icon.png)</button><button onclick="downloadOGBanner()" class="btn bg-amber-500/20 text-amber-300 w-full text-[11px]">👑 4 Köşeli Link Banner İndir (og-banner.png)</button>`:""}</div>`;
  m.classList.remove("hidden");m.classList.add("flex");
}
function downloadLogoPNG(){const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=512;c.height=512;c.getContext("2d").drawImage(img,0,0,512,512);const a=document.createElement("a");a.download="icon.png";a.href=c.toDataURL("image/png");a.click();showToast("icon.png indirildi!");};img.src="IMG_20261203_164137_281.jpg";}
function downloadOGBanner(){const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=1200;c.height=630;const ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1200,630);const p=52,sc=Math.min((1200-p*2)/img.width,(630-p*2)/img.height),w=img.width*sc,h=img.height*sc;ctx.drawImage(img,(1200-w)/2,(630-h)/2,w,h);const a=document.createElement("a");a.download="og-banner.png";a.href=c.toDataURL("image/png");a.click();showToast("og-banner.png indirildi! GitHub'a yükle.");};img.src="IMG_20261203_164141_266.jpg";}
// SON-ASISTAN
