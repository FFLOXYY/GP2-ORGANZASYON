document.querySelector("header")?.insertAdjacentHTML("afterend",`<div class="border-b px-3 py-2 flex items-center justify-center gap-2 flex-wrap" style="background:var(--card);border-color:var(--line)"><span class="text-[11px] font-bold" style="color:var(--muted)">Tema:</span><button onclick="pickUserTheme('gri')" id="tbtn-gri" class="tema-btn btn-gri">Gri</button><button onclick="pickUserTheme('buz')" id="tbtn-buz" class="tema-btn btn-buz">Buz Mavisi</button><button onclick="pickUserTheme('beyaz')" id="tbtn-beyaz" class="tema-btn btn-beyaz">Beyaz</button><button onclick="pickUserTheme('gp2')" id="tbtn-gp2" class="tema-btn btn-gp2">GP2 Özel</button></div>`);

const GP2_THEMES={
  gp2:{bg:"#121212",card:"#1e1e1e",text:"#ffffff",muted:"#c0c0c0",gold:"#C9A227",gold2:"#FFD700",line:"#2a2a2a",btnTxt:"#000",glow:"rgba(201,162,39,.12)",light:false},
  buz:{bg:"#060a12",card:"#0d1526",text:"#ffffff",muted:"#93c5fd",gold:"#38bdf8",gold2:"#7dd3fc",line:"#1e3a5f",btnTxt:"#000",glow:"rgba(56,189,248,.18)",light:false},
  gri:{bg:"#e8e8e8",card:"#ffffff",text:"#1a1a1a",muted:"#555555",gold:"#6e6e6e",gold2:"#9a9a9a",line:"#d0d0d0",btnTxt:"#fff",glow:"transparent",light:true},
  beyaz:{bg:"#ffffff",card:"#f5f5f5",text:"#111111",muted:"#666666",gold:"#C9A227",gold2:"#e6c200",line:"#e0e0e0",btnTxt:"#000",glow:"transparent",light:true}
};

function applyTheme(t){
  const key=GP2_THEMES[t]?t:"gp2",p=GP2_THEMES[key];
  let st=document.getElementById("gp2-theme-css");
  if(!st){st=document.createElement("style");st.id="gp2-theme-css";document.head.appendChild(st);}
  st.textContent=`:root{--bg:${p.bg};--card:${p.card};--text:${p.text};--muted:${p.muted};--gold:${p.gold};--gold2:${p.gold2};--line:${p.line}}
    body{background-color:${p.bg}!important;background-image:radial-gradient(circle at 20% 8%,${p.glow},transparent 42%)!important;color:${p.text}!important}
    .btn-buz{background:linear-gradient(90deg,#0284c7,#38bdf8,#7dd3fc)!important;color:#000!important}
    h1{background:linear-gradient(180deg,${p.text},${p.gold});-webkit-background-clip:text;-webkit-text-fill-color:transparent}
    .bg-red-600{background:linear-gradient(90deg,${p.gold},${p.gold2})!important;color:${p.btnTxt}!important;border:none!important}
    .text-red-500,.text-red-400,.text-amber-400,.text-amber-300{color:${p.gold}!important}
    ${p.light?`.bg-white\\/5,.bg-white\\/10,.bg-zinc-900,.bg-zinc-800{background:rgba(0,0,0,.06)!important;color:${p.text}!important;border-color:${p.line}!important}.text-white{color:${p.text}!important}.bg-emerald-600,.bg-emerald-600 *{color:#fff!important}.bg-red-600,.bg-red-600 *{color:${p.btnTxt}!important}.text-zinc-400,.text-zinc-300{color:${p.muted}!important}`:""}`;
  document.querySelectorAll(".tema-btn").forEach(b=>b.classList.remove("active"));
  document.getElementById("tbtn-"+key)?.classList.add("active");
}
function pickUserTheme(t){localStorage.setItem("gp2_user_theme",t);applyTheme(t);}

function drawRoundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function downloadSlotPNG(){const ev=state.events.find(e=>e.id===$("slot-event-select").value)||state.events[0];if(!ev)return;const c=$("export-canvas"),ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1920,1080);ctx.fillStyle="#C9A227";ctx.fillRect(0,150,1920,4);ctx.fillStyle="#fff";ctx.font="bold 52px sans-serif";ctx.fillText("GP2 · SLOT LİSTESİ (25 SLOT)",70,76);ctx.fillStyle="#FFD700";ctx.font="bold 26px sans-serif";ctx.fillText(ev.title,70,124);for(let i=1;i<=25;i++){const x=i<=13?70:990,y=185+((i-1)%13)*65,sl=ev.slots[i];ctx.fillStyle="#14141b";drawRoundRect(ctx,x,y,860,52,10);ctx.fill();ctx.fillStyle="#C9A227";drawRoundRect(ctx,x+8,y+6,70,40,7);ctx.fill();ctx.fillStyle="#000";ctx.font="bold 22px sans-serif";ctx.fillText("#"+i,x+22,y+34);ctx.fillStyle=sl?.reserved?"#FFD700":"#fff";ctx.fillText(sl?(sl.reserved?"🔒 REZERVE":sl.team):"BOŞ",x+100,y+34);}const a=document.createElement("a");a.download="GP2-Slot.png";a.href=c.toDataURL("image/png");a.click();}
function downloadResultPNG(){const ev=state.events.find(e=>e.id===$("result-event-select").value)||state.events[0];if(!ev||!ev.results.length)return showToast("Result yok.");const s=[...ev.results].map(r=>({...r,total:r.kills+r.placement})).sort((a,b)=>b.total-a.total);const c=$("export-canvas"),ctx=c.getContext("2d");ctx.fillStyle="#08080b";ctx.fillRect(0,0,1920,1080);ctx.fillStyle="#C9A227";ctx.fillRect(0,160,1920,4);ctx.fillStyle="#fff";ctx.font="bold 54px sans-serif";ctx.fillText("GP2 · RESULT",70,80);s.slice(0,14).forEach((r,i)=>{const y=210+i*56;ctx.fillStyle="#14141b";drawRoundRect(ctx,70,y,1780,46,8);ctx.fill();ctx.fillStyle="#fff";ctx.font="bold 23px sans-serif";ctx.fillText(`#${i+1} ${r.team} | Kill:${r.kills} | Sıra:${r.placement} | TOPLAM:${r.total}`,100,y+31);});const a=document.createElement("a");a.download="GP2-Result.png";a.href=c.toDataURL("image/png");a.click();}
// SON-TEMA
