const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

$("#cifras").innerHTML=[["206","huesos en el adulto"],["6","funciones del esqueleto"],[Object.keys(MUSCULOS).length,"músculos relacionados"],[CONTRACCION.length,"pasos de contracción"]]
 .map(([n,t])=>`<div class="col-6 col-lg-3"><div class="tarjeta text-center"><div class="cifra">${n}</div>${t}</div></div>`).join("");

$("#funciones").innerHTML=FUNCIONES.map(([i,t,d,e])=>`<div class="col-md-6 col-lg-4"><div class="tarjeta"><span class="icono">${i}</span><h3 class="h5">${t}</h3><p>${d}</p><p class="small ejemplo">Ejemplo: ${e}</p></div></div>`).join("");

/* Hueso largo interactivo: [x, y] del punto señalado, en el orden de PARTES_HUESO */
const PUNTOS=[[150,55],[150,125],[118,260],[150,22],[178,62],[181,210],[183,330],[150,285],[175,235]];
$("#svgHueso").innerHTML=`<svg viewBox="0 0 300 520" role="img" aria-label="Hueso largo en corte">
 <image href="img/hueso-largo.svg" width="300" height="520"/>
 ${PUNTOS.map(([x,y],i)=>`<g class="punto" data-i="${i}" tabindex="0"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y+4}">${i+1}</text></g>`).join("")}</svg>`;
$("#listaHueso").innerHTML=PARTES_HUESO.map(([n,d],i)=>`<button class="list-group-item list-group-item-action" data-i="${i}"><b>${i+1}. ${n}</b><br><span class="small">${d}</span></button>`).join("");
$$("#hueso [data-i]").forEach(e=>e.onclick=()=>$$("#hueso [data-i]").forEach(o=>o.classList.toggle("activo",o.dataset.i===e.dataset.i)));

function reparos(q=""){
  const l=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  $("#tablaReparos").innerHTML=Object.entries(FICHAS).filter(([k,f])=>l(f.titulo+f.huesos.join()+f.reparos.join()+f.fisio.join()).includes(l(q)))
  .map(([k,f])=>`<tr><th>${f.titulo}<div class="small fw-normal">${f.huesos.join(", ")}</div></th><td>${f.reparos.map(([n,x])=>`<div><b>${n}:</b> ${x}</div>`).join("")}</td><td>${f.fisio.map(x=>`<span class="chip">${x}</span>`).join("")}</td><td><a class="btn btn-sm btn-acento text-nowrap" href="atlas.html?hueso=${k}">Ver 3D</a></td></tr>`).join("");
}
reparos();$("#buscarReparo").oninput=e=>reparos(e.target.value);

$("#componentes").innerHTML=ARTICULACION.map(([n,d],i)=>`<div class="col-sm-6"><div class="tarjeta"><b>${i+1}. ${n}</b><p class="small mb-0">${d}</p></div></div>`).join("");

function movimientos(r){
  $$("#pestanas button").forEach(b=>b.classList.toggle("active",b.dataset.r===r));
  $("#tablaMov").innerHTML=MOVIMIENTOS[r].map(([mov,k])=>{const m=MUSCULOS[k];return `<tr><th>${mov}</th><td>${m.es}</td><td>${m.accion}</td><td>${m.ejercicio}</td></tr>`}).join("");
}
$("#pestanas").innerHTML=Object.entries(REGIONES).map(([k,t])=>`<li class="nav-item"><button class="nav-link" data-r="${k}">${t}</button></li>`).join("");
$$("#pestanas button").forEach(b=>b.onclick=()=>movimientos(b.dataset.r));movimientos("cabeza");

/* Contracción muscular con sarcómero animado */
let n=0,tic=null;
function sarcomero(){
  // acortamiento: empieza en el golpe de potencia y se pierde al relajarse
  const c=[0,0,0,0,0,.05,.7,.8,1,0][n], z=40+c*45, ca=n>=3&&n<=8;
  const fil=(y)=>`<path d="M${z} ${y}h130M${400-z} ${y}h-130" stroke="#8fd8ff" stroke-width="5"/>`;
  $("#sarcomero").innerHTML=`<svg viewBox="0 0 400 190" role="img" aria-label="Sarcómero">
  ${[45,85,125].map(fil).join("")}
  ${[65,105].map(y=>`<rect x="110" y="${y-5}" width="180" height="10" rx="5" fill="#ff6f91"/>`).join("")}
  <path d="M${z} 30V140M${400-z} 30V140" stroke="#ffd166" stroke-width="7"/><path d="M200 55V115" stroke="#fff" stroke-width="2" opacity=".6"/>
  ${ca?[100,150,250,300].map(x=>`<circle cx="${x}" cy="30" r="9" fill="#b9fbc0"/><text x="${x}" y="33" font-size="8" text-anchor="middle" fill="#123">Ca</text>`).join(""):""}
  <g font-size="12" fill="currentColor" text-anchor="middle"><text x="${z}" y="158">Línea Z</text><text x="${400-z}" y="158">Línea Z</text><text x="200" y="158">Línea M</text>
  <text x="200" y="182">🔵 Actina (azul) · Miosina (rosa)</text></g></svg>`;
}
function verPaso(i){
  n=(i+CONTRACCION.length)%CONTRACCION.length;
  $("#numPaso").textContent=`Paso ${n+1} de ${CONTRACCION.length}`;
  [$("#tituloPaso").textContent,$("#textoPaso").textContent]=CONTRACCION[n];
  $$("#listaPasos li").forEach((l,j)=>l.classList.toggle("activo",j===n));sarcomero();
}
$("#listaPasos").innerHTML=CONTRACCION.map(c=>`<li class="list-group-item list-group-item-action">${c[0]}</li>`).join("");
$$("#listaPasos li").forEach((l,i)=>l.onclick=()=>verPaso(i));
$("#antes").onclick=()=>verPaso(n-1);$("#despues").onclick=()=>verPaso(n+1);
$("#auto").onclick=()=>{if(tic){clearInterval(tic);tic=null}else tic=setInterval(()=>verPaso(n+1),2500);$("#auto").textContent=tic?"⏸ Pausar":"▶ Animar"};
verPaso(0);

/* Cronómetro para ensayar la exposición (3 a 5 minutos) */
let seg=0,r=null;
$("#reloj").onclick=()=>{
  if(r){clearInterval(r);r=null;seg=0;return}
  const t=()=>{$("#reloj").textContent=`⏱ ${Math.floor(seg/60)}:${String(seg%60).padStart(2,"0")}`;$("#reloj").dataset.zona=seg<180?"":seg<=300?"bien":"mal";seg++};
  t();r=setInterval(t,1000);
};
