const RAF_URL="https://gp2-org-default-rtdb.firebaseio.com/gp2raffles.json";

$("hero-live-link")?.insertAdjacentHTML("afterend",`<a href="#gp2-raffle-sec" class="btn bg-amber-500/20 text-amber-300 border border-amber-500/30">🎁 Çekilişler</a>`);
$("gp2-vip-sec")?.insertAdjacentHTML("afterend",`<section id="gp2-raffle-sec" class="max-w-7xl mx-auto px-4 pb-12"></section>`);
$("adm-sub-etkinlik")?.insertAdjacentHTML("beforeend",`
  <div class="card p-5 border-amber-500/40 space-y-3">
    <div class="text-xs font-bold text-amber-300">🎁 ÇEKİLİŞ OLUŞTUR (ASIL + YEDEK)</div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <input id="raf-title" placeholder="Ödül (Örn: 660 UC Çekilişi)" class="inp text-xs" />
      <input id="raf-note" placeholder="Şart / Not (Örn: Takip + IG)" class="inp text-xs" />
    </div>
    <div class="grid grid-cols-3 gap-2">
      <input id="raf-cnt" type="number" min="1" max="10" value="1" title="Asıl" placeholder="Asıl" class="inp text-xs" />
      <input id="raf-res" type="number" min="0" max="10" value="1" title="Yedek" placeholder="Yedek" class="inp text-xs" />
      <button onclick="adminAddRaffle()" class="btn bg-amber-500 text-black">+ Çekiliş Aç</button>
    </div>
    <div id="adm-raf-list" class="space-y-2 text-xs"></div>
  </div>`);

function spinKuraAnim(ents,wins,resv,title){
  let m=$("gp2-kura-modal");if(!m){m=document.createElement("div");m.id="gp2-kura-modal";m.className="fixed inset-0 z-[95] hidden items-center justify-center bg-black/90 p-4";document.body.appendChild(m);}
  m.innerHTML=`<div class="card max-w-md w-full p-6 border-amber-500 text-center space-y-4">
    <div class="text-xs font-bold text-amber-400">🎡 KURA ÇEKİLİYOR · ${esc(title)}</div>
    <div id="kura-wheel" class="py-6 px-4 rounded-2xl bg-black/60 border-2 border-amber-400 font-display font-bold text-3xl text-white">...</div>
    <div id="kura-result" class="hidden space-y-2 text-xs text-left"></div>
    <button id="kura-close" onclick="$('gp2-kura-modal').classList.add('hidden')" class="hidden btn bg-amber-500 text-black w-full">Kapat</button>
  </div>`;
  m.classList.remove("hidden");m.classList.add("flex");
  let step=0,delays=[45,50,55,60,70,85,100,120,145,175,210,260,320,400];
  function tick(){
    const w=$("kura-wheel");if(!w)return;
    if(step<delays.length){
      const rnd=ents[Math.floor(Math.random()*ents.length)];
      w.textContent=`${rnd.nick} (${rnd.ig})`;
      setTimeout(tick,delays[step++]);
    }else{
      w.innerHTML=`🏆 ${esc(wins[0].nick)} <div class="text-sm text-amber-300 mt-1">${esc(wins[0].ig)}</div>`;
      if(typeof playGP2Sound==="function")playGP2Sound();boomConfetti();
      const rb=$("kura-result");rb.classList.remove("hidden");
      rb.innerHTML=`<div class="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 space-y-1"><strong class="text-amber-300 block">🏆 ASIL KAZANANLAR:</strong>${wins.map((x,i)=>`<div>${i+1}. <strong>${esc(x.nick)}</strong> (${esc(x.ig)})</div>`).join("")}</div>${resv.length?`<div class="p-3 rounded-xl bg-cyan-500/15 border border-cyan-500/35 space-y-1"><strong class="text-cyan-300 block">🥈 YEDEK KAZANANLAR:</strong>${resv.map((x,i)=>`<div>Yedek ${i+1}. <strong>${esc(x.nick)}</strong> (${esc(x.ig)})</div>`).join("")}</div>`:""}`;
      $("kura-close").classList.remove("hidden");
    }
  }
  tick();
}

function renderRaffles(){
  fetch(RAF_URL).then(r=>r.json()).then(d=>{
    const arr=Object.entries(d||{}).filter(([,v])=>v&&v.title).reverse();
    const pub=$("gp2-raffle-sec"),adm=$("adm-raf-list");
    arr.forEach(([k,r])=>{if(r.winners?.length&&r.drawnAt&&(Date.now()-r.drawnAt)<12000&&!localStorage.getItem("gp2_spun_"+k)){localStorage.setItem("gp2_spun_"+k,"1");spinKuraAnim(Object.values(r.entries||{}),r.winners,r.reserves||[],r.title);}});
    if(pub)pub.innerHTML=arr.length?`<div class="space-y-4"><h2 class="font-display font-bold text-3xl text-amber-300">🎁 GP2 Çekilişler</h2><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${arr.map(([k,r])=>{
      const ents=Object.values(r.entries||{}),wins=r.winners||[],resv=r.reserves||[],joined=localStorage.getItem("gp2_raf_"+k);
      return`<div class="card p-5 border-amber-500/35 space-y-3">
        <div class="flex justify-between items-start gap-2"><div><div class="text-[11px] font-bold text-amber-400">${r.cnt||1} ASIL · ${r.resCnt||0} YEDEK · ${ents.length} KATILIMCI</div><h3 class="font-display font-bold text-2xl">${esc(r.title)}</h3><div class="text-xs text-zinc-400">${esc(r.note||"")}</div></div><span class="px-2 py-1 rounded text-[11px] font-bold ${wins.length?"bg-zinc-800 text-zinc-300":"bg-emerald-500/20 text-emerald-300"}">${wins.length?"Çekildi":"Aktif"}</span></div>
        ${wins.length?`<div class="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs space-y-1"><div class="font-bold text-amber-300">🏆 ASIL KAZANANLAR:</div>${wins.map((w,i)=>`<div>${i+1}. <strong>${esc(w.nick)}</strong> (${esc(w.ig)})</div>`).join("")}${resv.length?`<div class="font-bold text-cyan-300 pt-1.5">🥈 YEDEK KAZANANLAR:</div>${resv.map((w,i)=>`<div>Yedek ${i+1}. <strong>${esc(w.nick)}</strong> (${esc(w.ig)})</div>`).join("")}`:""}</div>`
        :(joined?`<div class="p-3 rounded-xl bg-emerald-500/15 text-xs text-emerald-300 font-bold">✔ Katıldın: ${esc(joined)}</div>`
        :`<form onsubmit="joinRaffle(event,'${k}')" class="flex flex-wrap gap-2"><input id="rn-${k}" required placeholder="Nick / Takım *" class="inp !w-32 flex-1 text-xs" /><input id="ri-${k}" required placeholder="Instagram (@...) *" class="inp !w-32 flex-1 text-xs" /><button type="submit" class="btn bg-amber-500 text-black">🎟️ Katıl</button></form>`)}
      </div>`;
    }).join("")}</div></div>`:"";
    if(adm&&isAdmin)adm.innerHTML=arr.length?arr.map(([k,r])=>{
      const ents=Object.values(r.entries||{}),wins=r.winners||[];
      return`<div class="p-3 rounded-xl bg-white/5 flex flex-wrap justify-between items-center gap-2"><div><strong>${esc(r.title)}</strong> (${r.cnt||1}+${r.resCnt||0}) · ${ents.length} Kişi</div><div class="flex gap-1.5">${!wins.length?`<button onclick="drawRaffleWinner('${k}')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">🎲 Başlat</button>`:""}<button onclick="delRaffle('${k}')" class="px-2.5 py-1 rounded bg-red-600/25 text-red-300 font-bold">Sil</button></div></div>`;
    }).join(""):"Henüz çekiliş yok.";
  }).catch(()=>{});
}

function adminAddRaffle(){
  if(!needP("canEvents"))return;const title=$("raf-title").value.trim();if(!title)return showToast("Ödül yaz!");
  fetch(RAF_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,note:$("raf-note").value.trim(),cnt:Math.max(1,parseInt($("raf-cnt").value,10)||1),resCnt:Math.max(0,parseInt($("raf-res").value,10)||0),entries:{},winners:[],reserves:[]})}).then(()=>{$("raf-title").value="";$("raf-note").value="";renderRaffles();showToast("Çekiliş açıldı!");});
}
async function joinRaffle(e,k){
  e.preventDefault();if(localStorage.getItem("gp2_raf_"+k))return showToast("Zaten katıldın!");
  const nick=$("rn-"+k).value.trim(),ig="@"+normIg($("ri-"+k).value);if(ig==="@")return showToast("Instagram yaz!");
  const r=await fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2raffles/${k}.json`).then(x=>x.json());
  if(!r||(r.winners&&r.winners.length))return showToast("Çekiliş sona ermiş!");
  if(Object.values(r.entries||{}).some(x=>normIg(x.ig)===normIg(ig)))return showToast("Bu Instagram zaten katılmış!");
  await fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2raffles/${k}/entries.json`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nick,ig})});
  localStorage.setItem("gp2_raf_"+k,`${nick} (${ig})`);boomConfetti();renderRaffles();showToast("🎟️ Çekilişe katıldın!");
}
async function drawRaffleWinner(k){
  if(!needP("canEvents"))return;
  const r=await fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2raffles/${k}.json`).then(x=>x.json());
  const ents=Object.values(r?.entries||{});if(!ents.length)return showToast("Henüz katılımcı yok!");
  for(let i=ents.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ents[i],ents[j]]=[ents[j],ents[i]];}
  const c1=Math.min(ents.length,r.cnt||1),wins=ents.slice(0,c1),resv=ents.slice(c1,c1+(r.resCnt||0));
  localStorage.setItem("gp2_spun_"+k,"1");
  await fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2raffles/${k}.json`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({winners:wins,reserves:resv,drawnAt:Date.now()})});
  spinKuraAnim(ents,wins,resv,r.title);renderRaffles();
}
function delRaffle(k){if(needP("canEvents"))fetch(`https://gp2-org-default-rtdb.firebaseio.com/gp2raffles/${k}.json`,{method:"DELETE"}).then(()=>renderRaffles());}

if(typeof installGP2App==="function"){const _oi=installGP2App;installGP2App=async()=>{await _oi();try{const r=await fetch("GP2.apk",{method:"HEAD"});if(r.ok)$("gp2-app-modal")?.querySelector(".card")?.insertAdjacentHTML("beforeend",`<a href="GP2.apk" download class="btn bg-emerald-600 text-white w-full block text-center">📥 Android APK İndir (GP2.apk)</a>`);}catch{}};}
if(typeof refreshAll==="function"){const _r4=refreshAll;refreshAll=()=>{_r4();renderRaffles();};}
renderRaffles();setInterval(renderRaffles,6000);
// SON-EKSTRA
