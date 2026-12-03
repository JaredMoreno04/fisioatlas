const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const leer=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch(e){return def}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let idioma="es", modelo=null, multi=false, quiz=null, historial=[], paso=0, girando=false;
let marcadores=leer("marcadores",[]), stats=leer("stats",{vistas:[],aciertos:0,intentos:0});
const visor=new Visor3D($("#c3d"),Modelo.partes);
visor.margen=1.42;visor.subir=.26; // deja libre el espacio de la barra inferior
const porId=id=>visor.partes[id-1];
const nom=p=>idioma==="es"?p.es:p.en;

// Estado que se puede deshacer
let S;
const nuevo=()=>({sel:[],ocultas:[],aislar:false,transp:false,capas:modelo.capas,filtro:{hueso:true,cartilago:true,ligamento:true,musculo:true}});
function cambiar(fn){const s=structuredClone(S);fn(s);S=s;historial=historial.slice(0,paso+1);historial.push(s);paso++;pintar()}
const delModelo=()=>visor.partes.filter(modelo.f);
function visibles(){
  return delModelo().filter(p=>{
    const t=p.tipo==="detalle"?"hueso":p.tipo;
    if(!S.filtro[t]||S.ocultas.includes(p.id))return false;
    if(S.aislar)return S.sel.includes(p.id);
    return p.tipo!=="musculo"||(S.capas>0&&p.capa<=S.capas);
  });
}
function pintar(){
  visor.estado={visibles:new Set(visibles().map(p=>p.id)),sel:new Set(S.sel),transparente:S.transp};
  visor.dibujar();
  const u=porId(S.sel.at(-1));
  $("#nombre").classList.toggle("d-none",!u||!!quiz);
  if(u){$("#nombre b").textContent=nom(u)+(S.sel.length>1?` (+${S.sel.length-1})`:"");$("#nombre small").textContent=idioma==="es"?u.en:u.es}
  $("#capa").textContent=S.capas;
  const conMusculos=delModelo().some(p=>p.tipo==="musculo");
  $("#menos").disabled=!conMusculos||S.capas===0;$("#mas").disabled=!conMusculos||S.capas===2;
  $("#transp").classList.toggle("on",S.transp);$("#aislar").classList.toggle("on",S.aislar);$("#multi").classList.toggle("on",multi);
  $("#aislar").disabled=$("#ocultar").disabled=!S.sel.length;
  $("#deshacer").disabled=paso===0;$("#rehacer").disabled=paso>=historial.length-1;
}

/* ---------- Biblioteca ---------- */
function region(r){
  $$(".regiones button").forEach(b=>b.classList.toggle("on",b.dataset.r===r));
  $("#modelos").innerHTML=Modelo.MODELOS.filter(m=>m.region===r).map(m=>
    `<div class="col-6 col-md-4 col-lg-3"><button class="modelo" data-m="${m.id}"><img src="img/${m.id}.png" alt=""><b>${m.titulo}</b><small>${m.sub}</small></button></div>`).join("");
  $$(".modelo").forEach(b=>b.onclick=()=>abrir(b.dataset.m));
}
function abrir(id,pieza){
  modelo=Modelo.MODELOS.find(m=>m.id===id);
  $("#biblioteca").classList.add("d-none");$("#visor").classList.remove("d-none");
  S=nuevo();historial=[S];paso=0;quiz=null;cerrarPanel();limpiar();
  visor.rx=0;visor.ry=0;pintar();visor.encuadrar(visor.estado.visibles);
  if(pieza)elegir(pieza);
}
function irBiblioteca(){$("#visor").classList.add("d-none");$("#biblioteca").classList.remove("d-none");girando=false;quiz=null}

/* ---------- Selección ---------- */
function elegir(id){
  const p=porId(id);
  if(p&&p.capa>S.capas)S.capas=p.capa;
  cambiar(s=>{
    if(!p){s.sel=[];s.aislar=false}
    else if(multi)s.sel=s.sel.includes(id)?s.sel.filter(x=>x!==id):[...s.sel,id];
    else s.sel=[id];
    if(!s.sel.length)s.aislar=false;
  });
  if(p){if(!stats.vistas.includes(p.es)){stats.vistas.push(p.es);guardar("stats",stats)}
    if(!$("#panel").classList.contains("d-none")&&$("#panel").dataset.tipo==="info")panelInfo();}
}
visor.alTocar=id=>{if(quiz)return responder(id);elegir(id)};

/* ---------- Paneles ---------- */
function panel(tipo,html){$("#panel").dataset.tipo=tipo;$("#contenido").innerHTML=html;$("#panel").classList.remove("d-none")}
function cerrarPanel(){$("#panel").classList.add("d-none");if(quiz){quiz=null;pintar()}}
$("#cerrarPanel").onclick=cerrarPanel;
function panelInfo(){
  const p=porId(S.sel.at(-1));
  if(!p)return panel("info","<p>Primero toca una estructura del modelo.</p>");
  let h=`<h2 class="h5">${nom(p)}</h2>`;
  if(p.tipo==="musculo"){const d=MUSCULOS[p.clave];h+=`<p><b>Región:</b> ${REGIONES[d.region]}</p><p><b>Acción:</b> ${d.accion}</p><p><b>Ejercicio:</b> ${d.ejercicio}</p>`}
  else if(p.tipo==="hueso"){const d=HUESOS[p.clave];h+=`<p>${d.info}</p><b>Reparos óseos</b><ul>${d.reparos.map(r=>`<li>${r}</li>`).join("")}</ul>`}
  else h+=`<p>${p.tipo==="ligamento"?"Ligamento: une hueso con hueso y da estabilidad.":p.tipo==="cartilago"?"Cartílago o disco: amortigua y permite movilidad.":"Referencia anatómica del cráneo."}</p>`;
  panel("info",h);
}
const herramientas={
  info:panelInfo,
  filtro(){
    panel("filtro",`<h2 class="h5">Filtrar</h2>`+Object.entries({hueso:"Huesos",cartilago:"Cartílagos y discos",ligamento:"Ligamentos",musculo:"Músculos"})
      .map(([k,t])=>`<label class="form-check"><input class="form-check-input" type="checkbox" data-t="${k}" ${S.filtro[k]?"checked":""}> ${t}</label>`).join(""));
    $$("[data-t]").forEach(i=>i.onchange=()=>cambiar(s=>s.filtro[i.dataset.t]=i.checked));
  },
  marcar(){
    const p=porId(S.sel.at(-1));
    if(!p)return panel("marca","<p>Selecciona una pieza para guardarla como marcador.</p>");
    if(!marcadores.some(m=>m.id===p.id)){marcadores.push({id:p.id,es:p.es,modelo:modelo.id});guardar("marcadores",marcadores)}
    panel("marca",`<p>🔖 <b>${p.es}</b> guardado. Lo encuentras en el menú ☰.</p>`);
  },
  quiz(){
    S.sel=[];S.aislar=false;
    const op=visibles().filter(p=>p.tipo==="hueso"||p.tipo==="musculo");
    if(!op.length)return;
    quiz={meta:op[Math.floor(Math.random()*op.length)]};pintar();
    const base=quiz.meta.es.replace(/,? \(?(izq|der).*$/,"");
    quiz.base=base;
    panel("quiz",`<h2 class="h5">Quiz</h2><p>Toca en el modelo: <b>${base}</b></p><p class="small">Aciertos: ${stats.aciertos}/${stats.intentos}</p><div id="res"></div>`);
  },
  lapiz(){const d=$("#dibujo");d.classList.toggle("activo");$('[data-h=lapiz]').classList.toggle("on");if(!d.classList.contains("activo"))limpiar();else ajustarLienzo()},
  giro(){girando=!girando;$('[data-h=giro]').classList.toggle("on",girando);if(girando)animar()}
};
$$(".lado button").forEach(b=>b.onclick=()=>herramientas[b.dataset.h]());
function responder(id){
  const p=porId(id);if(!p||quiz.fin)return;
  const bien=p.es.startsWith(quiz.base)&&p.clave===quiz.meta.clave;
  quiz.fin=true;stats.intentos++;if(bien)stats.aciertos++;guardar("stats",stats);
  S.sel=[bien?id:quiz.meta.id];if(quiz.meta.capa>S.capas)S.capas=quiz.meta.capa;pintar();
  $("#res").innerHTML=`<p>${bien?"✅ ¡Correcto!":`❌ Tocaste: ${p.es}. La respuesta está resaltada.`}</p><button class="btn btn-acento btn-sm" id="otra">Otra pregunta</button>`;
  $("#otra").onclick=herramientas.quiz;
}
function animar(){if(!girando)return;visor.ry+=.01;visor.dibujar();requestAnimationFrame(animar)}

/* ---------- Lápiz ---------- */
const lienzo=$("#dibujo"),ctx=lienzo.getContext("2d");let trazando=false;
function ajustarLienzo(){lienzo.width=lienzo.clientWidth;lienzo.height=lienzo.clientHeight}
function limpiar(){ctx.clearRect(0,0,lienzo.width,lienzo.height);lienzo.classList.remove("activo");$('[data-h=lapiz]').classList.remove("on")}
lienzo.onpointerdown=e=>{trazando=true;ctx.beginPath();ctx.moveTo(e.offsetX,e.offsetY)};
lienzo.onpointermove=e=>{if(!trazando)return;ctx.strokeStyle="#ff5fa2";ctx.lineWidth=3;ctx.lineCap="round";ctx.lineTo(e.offsetX,e.offsetY);ctx.stroke()};
lienzo.onpointerup=lienzo.onpointercancel=()=>trazando=false;

/* ---------- Barra inferior ---------- */
$("#mas").onclick=()=>cambiar(s=>s.capas++);
$("#menos").onclick=()=>cambiar(s=>s.capas--);
$("#transp").onclick=()=>cambiar(s=>s.transp=!s.transp);
$("#aislar").onclick=()=>{cambiar(s=>s.aislar=!s.aislar);visor.encuadrar(visor.estado.visibles)};
$("#ocultar").onclick=()=>cambiar(s=>{s.ocultas.push(...s.sel);s.sel=[];s.aislar=false});
$("#multi").onclick=()=>{multi=!multi;pintar()};
$("#centrar").onclick=()=>visor.encuadrar(S.sel.length?new Set(S.sel):visor.estado.visibles);
const VISTAS=[["Frontal",0,0],["Lateral izquierda",0,-Math.PI/2],["Posterior",0,Math.PI],["Lateral derecha",0,Math.PI/2],["Superior",1.5,0]];
$("#vistas").onclick=()=>{
  panel("vistas",`<h2 class="h5">Vistas</h2>`+VISTAS.map((v,i)=>`<button class="btn btn-outline-light btn-sm m-1" data-v="${i}">${v[0]}</button>`).join(""));
  $$("[data-v]").forEach(b=>b.onclick=()=>{const v=VISTAS[b.dataset.v];girando=false;visor.rx=v[1];visor.ry=v[2];visor.dibujar()});
};
$("#deshacer").onclick=()=>{S=historial[--paso];pintar()};
$("#rehacer").onclick=()=>{S=historial[++paso];pintar()};
$("#reiniciar").onclick=()=>abrir(modelo.id);
$("#casa").onclick=irBiblioteca;
$("#sinUI").onchange=e=>$("#visor").classList.toggle("limpio",e.target.checked);

/* ---------- Encabezado y menú ---------- */
$("#idioma").onclick=()=>{
  idioma=idioma==="es"?"en":"es";$("#idioma span").textContent=idioma.toUpperCase();
  $$("[data-es]").forEach(e=>e.textContent=e.dataset[idioma]);if(modelo)pintar();
};
$("#lupa").onclick=()=>{$("#busqueda").classList.toggle("d-none");$("#texto").focus()};
const limpio=t=>t.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
function mostrar(id,mod){
  const p=porId(id);
  const m=Modelo.MODELOS.find(x=>x.id===mod)||Modelo.MODELOS.find(x=>x.id!=="completo"&&x.f(p))||Modelo.MODELOS.find(x=>x.id==="completo");
  abrir(m.id,id);
}
$("#texto").oninput=e=>{
  const q=limpio(e.target.value);
  $("#resultados").innerHTML=q.length<2?"":visor.partes.filter(p=>p.tipo!=="detalle"&&limpio(p.es+" "+p.en).includes(q)).slice(0,10)
    .map(p=>`<button class="list-group-item list-group-item-action" data-id="${p.id}">${nom(p)}</button>`).join("")||'<div class="list-group-item">Sin resultados</div>';
  $$("#resultados [data-id]").forEach(b=>b.onclick=()=>{$("#busqueda").classList.add("d-none");mostrar(+b.dataset.id)});
};
$("#lateral").addEventListener("show.bs.offcanvas",()=>{
  $("#marcadores").innerHTML=marcadores.map((m,i)=>`<div class="d-flex mb-1"><button class="btn btn-sm btn-outline-light flex-grow-1 text-start" data-ir="${i}" data-bs-dismiss="offcanvas">${m.es}</button><button class="btn btn-sm" data-x="${i}" aria-label="Borrar">🗑</button></div>`).join("")||'<p class="small">Aún no hay marcadores.</p>';
  $$("[data-ir]").forEach(b=>b.onclick=()=>{const m=marcadores[b.dataset.ir];mostrar(m.id,m.modelo)});
  $$("[data-x]").forEach(b=>b.onclick=()=>{marcadores.splice(b.dataset.x,1);guardar("marcadores",marcadores);b.parentElement.remove()});
  $("#estadisticas").innerHTML=`<p class="small">Estructuras exploradas: ${stats.vistas.length}<br>Quiz: ${stats.aciertos} aciertos de ${stats.intentos}</p>`;
});
$$(".fondo").forEach(b=>b.onclick=()=>{document.body.dataset.fondo=b.dataset.f;guardar("fondo",b.dataset.f)});
document.body.dataset.fondo=leer("fondo","");
$("#lampara").onchange=e=>{visor.lampara=e.target.checked;visor.dibujar()};
$$(".regiones button").forEach(b=>b.onclick=()=>region(b.dataset.r));

region("tronco");
// Permite abrir una estructura desde el dashboard: atlas.html?hueso=femur
const pedido=new URLSearchParams(location.search).get("hueso");
if(pedido){const p=visor.partes.find(x=>x.clave===pedido&&x.tipo==="hueso");if(p)mostrar(p.id)}
