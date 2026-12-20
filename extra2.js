$("teams-list-grid")?.insertAdjacentHTML("beforebegin",`<input id="pub-team-search" oninput="filterPubTeams()" placeholder="🔍 Takım adı, Tag veya @Instagram ara..." class="inp mb-4" />`);
$("adm-teams-list")?.insertAdjacentHTML("beforebegin",`<input id="adm-team-search" oninput="filterAdmTeams()" placeholder="🔍 Takım adı veya @Instagram ara..." class="inp mb-2.5 text-xs" />`);
$("hero-live-link")?.insertAdjacentHTML("afterend",`<button onclick="openCalcModal()" class="btn bg-white/10">🧮 Puan Hesapla</button><button onclick="shareGP2Site()" class="btn bg-white/10">📤 Paylaş</button>`);
$("result-sec")?.querySelector("button")?.insertAdjacentHTML("afterend",`<button onclick="openVSModal()" class="btn bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">⚔️ Takım Kıyasla</button>`);

document.body.insertAdjacentHTML("beforeend",`<button id="gp2-top-btn" onclick="window.scrollTo({top:0,behavior:'smooth'})" class="hidden fixed bottom-20 right-3 z-40 w-10 h-10 rounded-full bg-amber-500 text-black font-bold shadow-xl">↑</button>`);
window.addEventListener("scroll",()=>$("gp2-top-btn")?.classList.toggle("hidden",window.scrollY<320));

function filterPubTeams(){
  const q=($("pub-team-search")?.value||"").trim().toLocaleLowerCase("tr-TR");
  [...($("teams-list-grid")?.children||[])].forEach(c=>c.style.display=!q||c.textContent.toLocaleLowerCase("tr-TR").includes(q)?"":"none");
}
function filterAdmTeams(){
  const q=($("adm-team-search")?.value||"").trim().toLocaleLowerCase("tr-TR");
  [...($("adm-teams-list")?.children||[])].forEach(c=>c.style.display=!q||c.textContent.toLocaleLowerCase("tr-TR").includes(q)?"":"none");
}

function shareGP2Site(){
  const url="https://gp2organizasyon.vercel.app";
  if(navigator.share)navigator.share({title:"GP2 ORGANİZASYON",text:"Takımını Seç Heyecana Konuk Ol! Günlük 25 Slotlu PUBG Mobile Scrimler:",url}).catch(()=>{});
  else navigator.clipboard?.writeText(url).then(()=>showToast("Site linki kopyalandı!"));
}

function openCalcModal(){
  let m=$("gp2-calc-modal");if(!m){m=document.createElement("div");m.id="gp2-calc-modal";m.className="fixed inset-0 z-[75] hidden items-center justify-center bg-black/85 p-4";document.body.appendChild(m);}
  let opts="";for(let i=1;i<=25;i++)opts+=`<option value="${i}">${i}. Sıra ${i===1?"(WWCD)":""} → ${PLACEMENT_POINTS[i]||0} Puan</option>`;
  m.innerHTML=`<div class="card max-w-sm w-full p-5 relative border-amber-500/40 space-y-3"><button onclick="$('gp2-calc-modal').classList.add('hidden')" class="absolute top-3 right-4 text-2xl">&times;</button><h3 class="font-display font-bold text-2xl text-amber-300">🧮 Puan Hesaplayıcı</h3><div class="space-y-2"><label class="text-xs text-zinc-400">Maç Sıralamanız</label><select id="calc-r" onchange="calcScoreNow()" class="inp text-xs">${opts}</select><label class="text-xs text-zinc-400">Toplam Takım Kill Sayısı</label><input id="calc-k" oninput="calcScoreNow()" type="number" min="0" value="8" class="inp" /></div><div id="calc-out" class="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-center"></div></div>`;
  m.classList.remove("hidden");m.classList.add("flex");calcScoreNow();
}
function calcScoreNow(){const r=parseInt($("calc-r").value,10),k=Math.max(0,parseInt($("calc-k").value,10)||0),p=PLACEMENT_POINTS[r]||0;$("calc-out").innerHTML=`<div class="text-xs text-zinc-300">Sıralama: <strong>${p} P</strong> + Kill: <strong>${k} P</strong></div><div class="font-display font-bold text-3xl text-amber-400 mt-1">TOPLAM: ${p+k} PUAN</div>`;}

function getTeamStatObj(nm){
  let m=0,w=0,k=0,p=0;
  state.events.forEach(ev=>(ev.results||[]).forEach(r=>{if(r.team===nm){m+=r.matches||0;w+=r.wwcd||0;k+=r.kills||0;p+=(r.kills||0)+(r.placement||0);}}));
  return{nm,m,w,k,p,avg:m?(k/m).toFixed(1):"0"};
}
function openVSModal(){
  const names=new Set(state.teams.map(t=>t.name));
  state.events.forEach(ev=>(ev.results||[]).forEach(r=>names.add(r.team)));
  const arr=[...names];if(arr.length<2)return showToast("Kıyaslamak için en az 2 takım gerekli!");
  let mod=$("gp2-vs-modal");if(!mod){mod=document.createElement("div");mod.id="gp2-vs-modal";mod.className="fixed inset-0 z-[75] hidden items-center justify-center bg-black/85 p-4";document.body.appendChild(mod);}
  const opts=arr.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
  mod.innerHTML=`<div class="card max-w-md w-full p-5 relative border-cyan-500/40 space-y-3"><button onclick="$('gp2-vs-modal').classList.add('hidden')" class="absolute top-3 right-4 text-2xl">&times;</button><h3 class="font-display font-bold text-2xl text-cyan-300">⚔️ Takım Kıyaslama (VS)</h3><div class="grid grid-cols-2 gap-2"><select id="vs-a" onchange="drawVS()" class="inp text-xs">${opts}</select><select id="vs-b" onchange="drawVS()" class="inp text-xs">${opts}</select></div><div id="vs-out" class="space-y-2 text-xs"></div></div>`;
  $("vs-b").value=arr[1];mod.classList.remove("hidden");mod.classList.add("flex");drawVS();
}
function drawVS(){
  const a=getTeamStatObj($("vs-a").value),b=getTeamStatObj($("vs-b").value);
  const row=(lbl,va,vb)=>`<div class="p-2.5 rounded-xl bg-white/5 grid grid-cols-3 text-center items-center"><strong class="${Number(va)>Number(vb)?"text-emerald-400 text-base":""}">${va}</strong><span class="text-zinc-400">${lbl}</span><strong class="${Number(vb)>Number(va)?"text-emerald-400 text-base":""}">${vb}</strong></div>`;
  $("vs-out").innerHTML=row("Maç",a.m,b.m)+row("WWCD 🏆",a.w,b.w)+row("Kill 💥",a.k,b.k)+row("Kill / Maç",a.avg,b.avg)+row("Toplam Puan",a.p,b.p);
}

if(typeof refreshAll==="function"){const _ref5=refreshAll;refreshAll=()=>{_ref5();filterPubTeams();filterAdmTeams();};}
// SON-EXTRA2
