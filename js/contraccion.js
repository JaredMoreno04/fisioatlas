/* ===== CONTRACCIÓN MUSCULAR: animación interactiva de 8 pasos (tipo GIF) =====
   Se monta dentro de cualquier contenedor:  montarContraccion(elemento)
   Cada paso se puede tocar; la animación avanza sola y se puede pausar. */
const PASOS_CONTRACCION=[
  ["El sistema nervioso central envía el potencial de acción (PA)","La neurona motora conduce el PA por el axón hasta el botón sináptico (terminal axónica) de la unión neuromuscular.",[110,62,236,74]],
  ["Se libera acetilcolina","El PA abre canales de Ca²⁺ en el botón; las vesículas se fusionan con la membrana y vierten acetilcolina (ACh) en la hendidura sináptica.",[205,104,170,74]],
  ["Se abren los canales","La ACh se une a los receptores nicotínicos de la placa motora y se abren los canales iónicos: entra Na⁺ a la fibra.",[205,140,186,44]],
  ["Despolarización de la fibra muscular","La entrada de Na⁺ despolariza el sarcolema (el interior se vuelve menos negativo). Al llegar al umbral se genera un PA muscular.",[160,152,250,62]],
  ["El PA se dispersa por toda la fibra muscular","El PA viaja a lo largo del sarcolema y desciende por los túbulos T hasta el interior de la fibra.",[300,196,530,128]],
  ["Se libera calcio desde el retículo sarcoplásmico (RS)","Los túbulos T activan los canales del RS y salen Ca²⁺ al sarcoplasma; el Ca²⁺ se une a la troponina y la tropomiosina descubre los sitios de unión de la actina.",[285,226,330,60]],
  ["Contracción muscular","La miosina forma puentes cruzados con la actina y la desliza hacia el centro (golpe de potencia, con ATP): el sarcómero se acorta.",[285,268,390,92]],
  ["Relajación muscular","La acetilcolinesterasa degrada la ACh, la bomba SERCA devuelve el Ca²⁺ al RS y la tropomiosina vuelve a cubrir la actina: el sarcómero se alarga.",[285,232,530,200]]
];
function escenaContraccion(){
  const act=(x0,sentido)=>[229,251,273,295].map(y=>`<path d="M${x0} ${y}h${sentido*118}" stroke="#7fb8ff" stroke-width="5" stroke-linecap="round"/>`).join("");
  const mio=[240,262,284].map(y=>`<g><path d="M178 ${y}h224" stroke="#ff7b96" stroke-width="9" stroke-linecap="round"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${196+i*14} ${y}l${i%2?-5:5} ${y%22<10?-9:9}" stroke="#ff9db0" stroke-width="2.5" class="cabeza"/>`).join("")}</g>`).join("");
  const iones=(clase,pts,color,txt)=>pts.map(([x,y],i)=>`<g class="e ${clase}"><circle r="6" cx="0" cy="0" fill="${color}"><animateMotion dur="1.6s" begin="${i*.35}s" repeatCount="indefinite" path="M${x} ${y} L${x+(i%2?8:-8)} ${y+34}"/></circle></g>`).join("");
  return `<svg class="sv" data-p="1" viewBox="0 0 600 340" role="img" aria-label="Animación de la contracción muscular">
  <defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b3345"/><stop offset="1" stop-color="#5a1f31"/></linearGradient>
  <radialGradient id="gb" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#6aa0ff"/><stop offset="1" stop-color="#27509e"/></radialGradient></defs>
  <!-- neurona -->
  <path d="M-10 36C70 34 110 56 168 60" fill="none" stroke="#3f6fd0" stroke-width="16" stroke-linecap="round"/>
  <path d="M-10 36C70 34 110 56 168 60" fill="none" stroke="#8db6ff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="205" cy="76" rx="58" ry="30" fill="url(#gb)" stroke="#a8c6ff" stroke-width="2.5"/>
  ${[[184,74],[203,64],[222,76],[198,88],[176,84]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#ffe08a" stroke="#d9a93a" class="ves"/>`).join("")}
  <!-- fibra muscular -->
  <rect x="26" y="134" width="548" height="196" rx="26" fill="url(#gm)" stroke="#ff9aa5" stroke-width="4" class="membr"/>
  <path d="M142 134l10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12 10 12 10-12" fill="none" stroke="#ffb6bf" stroke-width="3"/>
  <!-- canales -->
  ${[160,208,256].map(x=>`<g class="canal"><rect class="cL" x="${x-6}" y="128" width="5" height="14" rx="2" fill="#ffe27a" stroke="#5a1f31"/><rect class="cR" x="${x+1}" y="128" width="5" height="14" rx="2" fill="#ffe27a" stroke="#5a1f31"/></g>`).join("")}
  <!-- túbulos T -->
  ${[200,380].map(x=>`<path d="M${x} 136V212" stroke="#ffb6bf" stroke-width="9" stroke-linecap="round"/><path d="M${x} 136V212" stroke="#3a0f1e" stroke-width="4" stroke-linecap="round"/>`).join("")}
  <!-- retículo sarcoplásmico -->
  ${[200,380].map(x=>`<ellipse cx="${x-22}" cy="226" rx="15" ry="26" fill="#3fd0a8" opacity=".72" stroke="#1d8a70" stroke-width="2"/><ellipse cx="${x+22}" cy="226" rx="15" ry="26" fill="#3fd0a8" opacity=".72" stroke="#1d8a70" stroke-width="2"/>`).join("")}
  <path d="M100 240C140 262 160 236 200 262C250 290 330 292 380 264C420 240 450 270 500 244" fill="none" stroke="#3fd0a8" stroke-width="6" opacity=".35"/>
  <!-- sarcómero -->
  <g class="zL">${act(130,1)}<path d="M130 220V304" stroke="#ffd36e" stroke-width="7" stroke-linecap="round"/></g>
  <g class="zR">${act(430,-1)}<path d="M430 220V304" stroke="#ffd36e" stroke-width="7" stroke-linecap="round"/></g>
  <g class="miosina">${mio}</g>
  <!-- calcio almacenado y liberado -->
  ${[[178,214],[178,232],[222,214],[222,232],[358,214],[358,232],[402,214],[402,232]].map(([x,y],i)=>`<circle class="ca ca${i%4}" cx="${x}" cy="${y}" r="5.5" fill="#b9ffd0" stroke="#2c9c6a"/>`).join("")}
  <!-- ACh y Na+ -->
  ${[0,1,2,3,4].map(i=>`<circle class="e p2 ach" r="5" fill="#ffe08a" stroke="#d9a93a"><animateMotion dur="1.7s" begin="${i*.3}s" repeatCount="indefinite" path="M${178+i*12} 98 L${150+i*26} 132"/></circle>`).join("")}
  ${[0,1,2,3,4,5].map(i=>`<circle class="e p3 p4 na" r="5.5" fill="#ff9ae8" stroke="#b03a96"><animateMotion dur="1.6s" begin="${i*.25}s" repeatCount="indefinite" path="M${160+(i%3)*48} 118 L${160+(i%3)*48+(i<3?2:-2)} 168"/></circle>`).join("")}
  ${[0,1,2].map(i=>`<circle class="e p1 pulso" r="9" fill="#fff8c4" stroke="#ffd36e" stroke-width="3"><animateMotion dur="1.5s" begin="${i*.5}s" repeatCount="indefinite" path="M-10 36C70 34 110 56 168 60"/></circle>`).join("")}
  ${[0,1,2].map(i=>`<circle class="e p5 onda" r="8" fill="#fff8c4" stroke="#ffd36e" stroke-width="3"><animateMotion dur="2.4s" begin="${i*.8}s" repeatCount="indefinite" path="M170 136L540 136"/></circle>`).join("")}
  ${[200,380].map((x,i)=>`<circle class="e p5 onda" r="7" fill="#fff8c4" stroke="#ffd36e" stroke-width="3"><animateMotion dur="1.6s" begin="${1+i*.2}s" repeatCount="indefinite" path="M${x} 136V212"/></circle>`).join("")}
  <rect class="e p4 despo" x="140" y="138" width="130" height="10" rx="5" fill="#ffd36e" opacity=".85"/>
  <g class="e p4" font-family="Inter,sans-serif" font-weight="800" font-size="16" fill="#fff8c4"><text x="150" y="130">+ + +</text></g>
  <g class="e p8"><circle cx="205" cy="116" r="9" fill="#ff8f85" stroke="#fff" stroke-width="2"/><text x="205" y="120" font-size="10" fill="#fff" text-anchor="middle" font-weight="800">AChE</text><path d="M180 100L196 112" stroke="#ff8f85" stroke-width="3"/></g>
  <g class="e p8" font-family="Inter,sans-serif" font-size="11" fill="#fff"><path d="M236 230C236 252 236 252 236 270" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><text x="244" y="258">SERCA</text></g>
  <!-- etiquetas -->
  <g font-family="Inter,sans-serif" font-size="12" fill="#e9f2ff" font-weight="600">
    <text x="12" y="22">Neurona motora</text><text x="270" y="64">Botón sináptico</text><text x="278" y="122">Hendidura sináptica</text>
    <text x="440" y="158">Sarcolema</text><text x="206" y="188">Túbulo T</text><text x="132" y="204" fill="#9cf2d3">RS</text><text x="426" y="298" fill="#9fc8ff">Actina</text><text x="318" y="318" fill="#ff9db0">Miosina</text>
  </g>
  <!-- resalte del paso -->
  <rect class="hl" x="-.5" y="-.5" width="1" height="1" rx=".05" fill="none" stroke="#3fd3ff" stroke-width="3" vector-effect="non-scaling-stroke"/>
  </svg>`;
}
function montarContraccion(el){
  const estilo=[...Array(8)].map((_,i)=>`.sv[data-p="${i+1}"] .p${i+1}`).join(",")+"{opacity:1}";
  el.innerHTML=`<style>.sv .e{opacity:0;transition:opacity .5s}${estilo}
    .sv .cL,.sv .cR{transition:transform .6s}.sv[data-p="3"] .cL,.sv[data-p="4"] .cL{transform:translateX(-5px)}.sv[data-p="3"] .cR,.sv[data-p="4"] .cR{transform:translateX(5px)}
    .sv .zL,.sv .zR{transition:transform 1.4s ease-in-out}.sv[data-p="7"] .zL{transform:translateX(42px)}.sv[data-p="7"] .zR{transform:translateX(-42px)}
    .sv .ves{transition:opacity .6s}.sv[data-p="2"] .ves,.sv[data-p="3"] .ves{opacity:.35}
    .sv .ca{transition:transform 1.2s,opacity .8s;transform-box:fill-box}
    .sv[data-p="6"] .ca,.sv[data-p="7"] .ca{transform:translateY(30px);}
    .sv[data-p="6"] .ca.ca0,.sv[data-p="7"] .ca.ca0{transform:translate(24px,32px)}.sv[data-p="6"] .ca.ca1,.sv[data-p="7"] .ca.ca1{transform:translate(20px,26px)}
    .sv[data-p="6"] .ca.ca2,.sv[data-p="7"] .ca.ca2{transform:translate(-22px,32px)}.sv[data-p="6"] .ca.ca3,.sv[data-p="7"] .ca.ca3{transform:translate(-26px,24px)}
    .sv[data-p="1"] .ca,.sv[data-p="2"] .ca,.sv[data-p="3"] .ca,.sv[data-p="4"] .ca,.sv[data-p="5"] .ca,.sv[data-p="8"] .ca{transform:none}
    .sv .membr{transition:stroke .6s}.sv[data-p="4"] .membr,.sv[data-p="5"] .membr{stroke:#ffd36e}
    .sv .hl{transition:transform .8s cubic-bezier(.6,0,.2,1)}
    .sv .cabeza{transition:transform 1s}.sv[data-p="7"] .cabeza{transform:rotate(-14deg);transform-box:fill-box;transform-origin:center}
  </style>
  <div class="escena">${escenaContraccion()}</div>
  <div class="pasos" role="tablist">${PASOS_CONTRACCION.map((_,i)=>`<button data-i="${i}" aria-label="Paso ${i+1}">${i+1}</button>`).join("")}</div>
  <div class="paso-info"><span class="etiqueta" id="cnum"></span><h3 id="ctit"></h3><p id="ctxt"></p><div class="barra-paso"><i id="cbar"></i></div></div>
  <div class="d-flex gap-2 justify-content-center mt-3 flex-wrap"><button class="btn btn-sm btn-outline-light" id="cant">${ic("back",16)} Anterior</button><button class="btn btn-sm btn-acento" id="cauto">${ic("pause",16)} Pausar</button><button class="btn btn-sm btn-outline-light" id="csig">Siguiente ${ic("arrow",16)}</button></div>`;
  const svg=el.querySelector("svg"),hl=svg.querySelector(".hl");let n=0,tic=null;
  const ir=i=>{
    n=(i+8)%8;svg.dataset.p=n+1;const [t,d,[cx,cy,w,h]]=PASOS_CONTRACCION[n];
    hl.style.transform=`translate(${cx}px,${cy}px) scale(${w},${h})`;
    el.querySelector("#cnum").textContent=`Paso ${n+1} de 8`;el.querySelector("#ctit").textContent=t;el.querySelector("#ctxt").textContent=d;
    el.querySelector("#cbar").style.width=((n+1)/8*100)+"%";
    el.querySelectorAll(".pasos button").forEach((b,j)=>b.classList.toggle("on",j===n));
  };
  const reinicia=()=>{clearInterval(tic);if(auto)tic=setInterval(()=>ir(n+1),4200)};let auto=true;
  el.querySelectorAll(".pasos button").forEach(b=>b.onclick=()=>{ir(+b.dataset.i);reinicia()});
  el.querySelector("#cant").onclick=()=>{ir(n-1);reinicia()};el.querySelector("#csig").onclick=()=>{ir(n+1);reinicia()};
  el.querySelector("#cauto").onclick=e=>{auto=!auto;e.currentTarget.innerHTML=auto?`${ic("pause",16)} Pausar`:`${ic("play",16)} Reproducir`;reinicia()};
  ir(0);reinicia();
  return ()=>clearInterval(tic);
}
