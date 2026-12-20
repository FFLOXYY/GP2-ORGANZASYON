$("slotlar-sec")?.querySelector("button")?.insertAdjacentHTML("afterend",`<button onclick="downloadStoryPNG('scrim')" class="btn bg-pink-600 text-white">📱 Story PNG</button>`);
$("result-sec")?.querySelector("button")?.insertAdjacentHTML("afterend",`<button onclick="downloadStoryPNG('result')" class="btn bg-pink-600 text-white">📱 Result Story</button>`);

$("adm-sub-result")?.insertAdjacentHTML("beforeend",`
  <div class="card p-4 border-cyan-500/40 space-y-2.5">
    <div class="text-xs font-bold text-cyan-300">🏆 GRUP A / B → BÜYÜK FİNAL AKTARICI</div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <select id="grp-a-sel" class="inp text-xs"></select>
      <select id="grp-b-sel" class="inp text-xs"></select>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <input id="grp-top-n" type="number" min="1" max="12" value="12" placeholder="Gruptan İlk Kaç?" class="inp text-xs" />
      <input id="grp-fin-title" value="GP2 BÜYÜK FİNAL" placeholder="Final Başlığı" class="inp text-xs" />
      <button onclick="createGrandFinal()" class="btn bg-cyan-500 text-black sm:col-span-1 col-span-2">🏆 Finali Oluştur</button>
    </div>
  </div>`);

function fillGroupSelects(){
  const opts=state.events.map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join("");
  if($("grp-a-sel"))$("grp-a-sel").innerHTML=opts;
  if($("grp-b-sel")){$("grp-b-sel").innerHTML=opts;if(state.events[1])$("grp-b-sel").value=state.events[1].id;}
}
if(typeof populateSelects==="function"){const _ps=populateSelects;populateSelects=()=>{_ps();fillGroupSelects();};}
fillGroupSelects();

function createGrandFinal(){
  if(!needP("canEvents"))return;
  const a=state.events.find(e=>e.id===$("grp-a-sel").value),b=state.events.find(e=>e.id===$("grp-b-sel").value);
  const n=Math.min(12,Math.max(1,parseInt($("grp-top-n").value,10)||12)),title=$("grp-fin-title").value.trim()||"GP2 BÜYÜK FİNAL";
  if(!a||!b)return showToast("Grup A ve B seçin!");
  const topOf=ev=>[...(ev.results||[])].map(r=>({...r,tot:(r.kills||0)+(r.placement||0)})).sort((x,y)=>y.tot-x.tot||y.wwcd-x.wwcd).slice(0,n);
  const listA=topOf(a),listB=topOf(b);
  if(!listA.length&&!listB.length)return showToast("Gruplarda henüz Result puanı yok!");
  const slots={};let idx=1;
  [...listA,...listB].forEach(r=>{if(idx<=25&&!Object.values(slots).some(s=>s.team===r.team)){slots[idx++]={team:r.team,tag:r.team.slice(0,3)};}});
  state.events.unshift({id:"gp2-fin-"+Date.now(),title,type:"tournament",status:"open",map:a.map||"ERANGEL + RONDO",prize:"Büyük Final",date:new Date(Date.now()+86400000).toISOString(),maxTeams:25,roomId:"",roomPass:"",slots,results:[]});
  saveState();refreshAll();boomConfetti();showToast(`🏆 ${title} (${idx-1} takımla) oluşturuldu!`);
}

async function downloadStoryPNG(mode){
  showToast("9:16 Hikaye görseli hazırlanıyor...");
  const c=document.createElement("canvas");c.width=1080;c.height=1920;const ctx=c.getContext("2d");
  ctx.fillStyle="#07080d";ctx.fillRect(0,0,1080,1920);
  try{const bg=await loadImg("IMG-20261203-WA0010.jpg");ctx.globalAlpha=0.22;ctx.drawImage(bg,0,0,1080,1920);ctx.globalAlpha=1;}catch{}
  const g=ctx.createLinearGradient(0,0,0,1920);g.addColorStop(0,"rgba(8,8,12,.85)");g.addColorStop(1,"rgba(8,8,12,.95)");ctx.fillStyle=g;ctx.fillRect(0,0,1080,1920);
  try{const lg=await loadImg("IMG-20261204-WA0000.jpg");ctx.save();ctx.beginPath();ctx.arc(540,150,78,0,Math.PI*2);ctx.clip();ctx.drawImage(lg,462,72,156,156);ctx.restore();}catch{}
  ctx.textAlign="center";ctx.fillStyle="#FFD700";ctx.font="bold 44px sans-serif";ctx.fillText("GP2 ORGANİZASYON",540,280);

  if(mode==="scrim"){
    const ev=state.events.find(e=>e.id===$("slot-event-select")?.value)||state.events[0];if(!ev)return;
    const emp=[];for(let i=1;i<=25;i++)if(!ev.slots?.[i])emp.push("#"+i);
    ctx.fillStyle="#fff";ctx.font="bold 54px sans-serif";ctx.fillText(ev.title,540,380,960);
    ctx.fillStyle="#38bdf8";ctx.font="bold 34px sans-serif";ctx.fillText(`${ev.map}  ·  ${ev.prize}`,540,445,960);
    ctx.fillStyle="#ef4444";ctx.font="bold 58px sans-serif";ctx.fillText(emp.length?`🔥 SON ${emp.length} BOŞ SLOT!`:"🔥 TÜM SLOTLAR DOLU!",540,560);
    for(let i=1;i<=25;i++){
      const col=(i-1)%2,row=Math.floor((i-1)/2),x=col===0?70:555,y=640+row*84,sl=ev.slots?.[i];
      ctx.fillStyle=sl?.reserved?"rgba(245,158,11,.2)":(sl?"rgba(255,255,255,.08)":"rgba(16,185,129,.18)");
      ctx.fillRect(x,y,455,68);
      ctx.textAlign="left";ctx.fillStyle=sl?.reserved?"#FFD700":(sl?"#fff":"#34d399");
      ctx.font="bold 26px sans-serif";ctx.fillText(sl?(sl.reserved?`#${i} REZERVE`:`#${i} ${sl.team}`):`#${i} BOŞ - HEMEN KAP`,x+20,y+43,415);
    }
  }else{
    const ev=state.events.find(e=>e.id===$("result-event-select")?.value)||state.events[0];
    if(!ev||!ev.results?.length)return showToast("Result yok.");
    const s=[...ev.results].map(r=>({...r,tot:r.kills+r.placement})).sort((a,b)=>b.tot-a.tot||b.wwcd-a.wwcd).slice(0,10);
    ctx.fillStyle="#fff";ctx.font="bold 50px sans-serif";ctx.fillText(`🏆 ${ev.title} RESULT`,540,380,960);
    ctx.fillStyle="#fbbf24";ctx.font="bold 42px sans-serif";ctx.fillText(`ŞAMPİYON: ${s[0].team}`,540,455,960);
    s.forEach((r,i)=>{
      const y=530+i*110;ctx.fillStyle=i===0?"rgba(245,158,11,.25)":"rgba(255,255,255,.07)";ctx.fillRect(70,y,940,90);
      ctx.textAlign="left";ctx.fillStyle=i===0?"#FFD700":"#fff";ctx.font="bold 32px sans-serif";ctx.fillText(`#${i+1}  ${r.team}`,100,y+56,480);
      ctx.textAlign="right";ctx.fillStyle="#fbbf24";ctx.fillText(`${r.wwcd}W · ${r.kills}K · ${r.tot} P`,980,y+56);
    });
  }
  ctx.textAlign="center";ctx.fillStyle="#a1a1aa";ctx.font="bold 30px sans-serif";ctx.fillText("gp2organizasyon.vercel.app",540,1855);
  const a=document.createElement("a");a.download=`GP2-Story-${mode}.png`;a.href=c.toDataURL("image/png");a.click();
}
// SON-STORY
