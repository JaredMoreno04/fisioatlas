const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

$("#cifras").innerHTML=[["206","huesos en el adulto"],["6","funciones del esqueleto"],[Object.keys(MUSCULOS).length,"músculos relacionados"],[8,"pasos de contracción"]]
 .map(([n,t])=>`<div class="col-6 col-lg-3"><div class="tarjeta text-center"><div class="cifra">${n}</div>${t}</div></div>`).join("");

$("#funciones").innerHTML=FUNCIONES.map(([i,t,d,e])=>`<div class="col-md-6 col-lg-4"><div class="tarjeta"><span class="icono">${ic(i,26)}</span><h3 class="h5">${t}</h3><p>${d}</p><p class="small ejemplo">Ejemplo: ${e}</p></div></div>`).join("");

function reparos(q=""){
  const l=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  $("#tablaReparos").innerHTML=Object.entries(FICHAS).filter(([k,f])=>l(f.titulo+f.huesos.join()+f.reparos.join()+f.fisio.join()).includes(l(q)))
  .map(([k,f])=>`<tr><th>${f.titulo}<div class="small fw-normal">${f.huesos.join(", ")}</div></th><td>${f.reparos.map(([n,x])=>`<div><b>${n}:</b> ${x}</div>`).join("")}</td><td>${f.fisio.map(x=>`<span class="chip">${x}</span>`).join("")}</td><td><a class="btn btn-sm btn-acento text-nowrap" href="atlas.html?hueso=${k}">Ver 3D</a></td></tr>`).join("");
}
reparos();$("#buscarReparo").oninput=e=>reparos(e.target.value);

$("#componentes").innerHTML=ARTICULACION.map(([n,d],i)=>`<div class="col-sm-6"><div class="tarjeta"><b>${i+1}. ${n}</b><p class="small mb-0">${d}</p></div></div>`).join("");

/* Cronómetro para ensayar la exposición (3 a 5 minutos) */
let seg=0,r=null;
$("#reloj").onclick=()=>{
  if(r){clearInterval(r);r=null;seg=0;return}
  const t=()=>{$("#reloj span").textContent=`${Math.floor(seg/60)}:${String(seg%60).padStart(2,"0")}`;$("#reloj").dataset.zona=seg<180?"":seg<=300?"bien":"mal";seg++};
  t();r=setInterval(t,1000);
};
