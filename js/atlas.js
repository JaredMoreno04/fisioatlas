const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const leer=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch(e){return def}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let Modelo, visor;
let idioma="es", modelo=null, multi=false, quiz=null, historial=[], paso=0, girando=false;
let marcadores=leer("marcadores2",[]), stats=leer("stats",{vistas:[],aciertos:0,intentos:0});
const porId=id=>visor?.partes[id-1];
const nom=p=>idioma==="es"?p.es:p.en;
const limpio=t=>t.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const ART_CLAVES={atm:["craneo","mandibula"],hombro:["escapula","humero","clavicula"],codo:["humero","radio","cubito"],muneca:["radio","cubito","carpo"],columna:["lumbar","toracica"],cervical:["cervical","craneo"],cadera:["coxal","femur"],rodilla:["femur","tibia","rotula"],tobillo:["tibia","perone","tarso"]};
const FIS_ICO={"sost":"support","prote":"shield","movim":"activity","hombr":"activity","homeo":"mineral","produ":"drop","almac":"battery"};

let S;
const nuevo=()=>({sel:[],ocultas:[],aislar:false,transp:false,capas:modelo.capas,apoyo:false,filtro:{fascia:true,hueso:true,cartilago:true,ligamento:true,musculo:true}});
function cambiar(fn){const s=structuredClone(S);fn(s);S=s;historial=historial.slice(0,paso+1);historial.push(s);paso++;pintar()}
const esMusculos=()=>modelo.id==="musculos", esComp=()=>modelo.id==="componentes", esOseo=()=>modelo.id==="huesos";
let soltado="", animMov=null;
function grupo(p){
  const campo=esOseo()?"gf":esComp()?"gc":null;
  if(!campo||!p[campo])return [p.id];
  return visor.partes.filter(x=>x[campo]===p[campo]||(esOseo()&&x.sigue?.includes(p.gf))).map(x=>x.id);
}
const principal=()=>S.sel.map(porId).find(p=>esOseo()?p.gf:esComp()?p.marcas.length:true)||porId(S.sel.at(-1));
const titulo=p=>esOseo()&&p.gf?(idioma==="es"||p.ficha==="columna"||p.ficha==="costillas"?p.gf:p.en):esComp()&&p.nc?(idioma==="es"?p.nc:p.ne):nom(p);
const delModelo=()=>visor.partes.filter(modelo.f);
function visibles(){
  return delModelo().filter(p=>{
    const t=p.tipo==="detalle"?"hueso":p.tipo;
    if(!S.filtro[t]||S.ocultas.includes(p.id))return false;
    if(S.aislar)return S.sel.includes(p.id);
    if(esMusculos()){
      if(p.tipo==="fascia")return true;
      if(p.tipo==="musculo")return S.capas===2?true:p.capa===1;
      return S.apoyo&&p.tipo!=="ligamento";
    }
    return true;
  });
}
function pintar(){
  const vis=visibles(), fantasma=S.sel.length&&!quiz;
  visor.alfaTenue=fantasma?(esMusculos()?.1:esOseo()?.11:.08):.2;
  visor.estado={visibles:new Set(vis.map(p=>p.id)),sel:new Set(S.sel),transparente:S.transp||!!fantasma,natural:!!fantasma,
    apoyo:new Set(esMusculos()?vis.filter(p=>p.tipo!=="musculo"&&p.tipo!=="fascia").map(p=>p.id):[])};
  const u=S.sel.length?principal():null;
  $("#nombre").classList.toggle("d-none",!u||!!quiz);
  if(u){$("#nombre b").textContent=titulo(u)+(multi&&S.sel.length>1?` (+${S.sel.length-1})`:"");
    $("#nombre small").textContent=esOseo()?FICHAS[u.ficha].titulo:esMusculos()?REGIONES[MUSCULOS[u.clave].region]:idioma==="es"?(u.ne||u.en):(u.nc||u.es)}
  $(".capas").classList.toggle("d-none",!esMusculos());$(".controles").classList.toggle("sin-capas",!esMusculos());
  $("#panel").dataset.m=modelo.id;
  $("#capa").textContent=S.capas;
  $("#menos").disabled=!esMusculos()||S.capas===1;$("#mas").disabled=!esMusculos()||S.capas===2;
  if(esOseo())multi=false;
  $("#multi").disabled=esOseo();
  $("#transp").classList.toggle("on",S.transp);$("#aislar").classList.toggle("on",S.aislar);$("#multi").classList.toggle("on",multi);
  $("#aislar").disabled=$("#ocultar").disabled=!S.sel.length;
  $("#deshacer").disabled=paso===0;$("#rehacer").disabled=paso>=historial.length-1;
  desprendimiento(u);
  armarMarcas();fisiologia(u);
  visor.dibujar();
}
/* Al elegir una pieza (en los tres modelos) se desprende del cuerpo */
function desprendimiento(u){
  const clave=u&&!quiz?S.sel.join():"";
  $("#visor").classList.toggle("suelto",!!clave);
  if(clave===soltado)return;
  soltado=clave;cerrarTip();
  if(clave){
    const movil=innerWidth<700;
    const alto=visor.limites(new Set(S.sel))?.d[1]||10;visor.margen=movil?2.15:alto>30?2.4:alto>15?1.9:1.45;
    visor.desprender(new Set(S.sel),{mx:movil?0:-.2,my:movil?.37:.12});
    visor.margen=1.42;
    if(esMusculos())panelMusculo(u);
  }else{visor.regresar(()=>completo(true));if(["musculo","art"].includes($("#panel").dataset.tipo))$("#panel").classList.add("d-none")}
}

/* ---------- Círculos sobre el hueso, músculo o articulación ---------- */
let marcasAct=[], tipOn=null;
function cercano(piezas,pos){
  let mejor=null,dm=1e9;
  piezas.forEach(p=>{const g=p.geo;for(let i=0;i<g.pos.length;i++){const q=g.pos[i],d=Math.hypot(q[0]-pos[0],q[1]-pos[1],q[2]-pos[2]);if(d<dm){dm=d;mejor={pos:q,nor:g.nor[i]}}}});
  return mejor&&{...mejor,d:dm};
}
const espejoX=p=>[-p[0],p[1],p[2]];
function armarMarcas(){
  marcasAct=[];const u=S.sel.length&&!quiz,sel=visor.partes.filter(p=>S.sel.includes(p.id));
  if(!quiz&&!animMov){
    if(esOseo()&&u)reparosDe(visor.partes,new Set(S.sel)).forEach(r=>marcasAct.push({k:"rep",lig:true,txt:r.n,...r}));
    else if(esComp()){
      if(!u)ARTIC_ORDEN.forEach(k=>{const p=ARTIC[k].pos;[p,...(Math.abs(p[0])>1?[espejoX(p)]:[])].forEach(q=>marcasAct.push({k:"art",art:k,pos:q,lig:false}))});
      else{
        ARTIC_ORDEN.forEach(k=>{const piezas=sel.filter(p=>ART_CLAVES[k].includes(p.clave)),p=ARTIC[k].pos;
          if(!piezas.length)return;
          const c=[p,...(Math.abs(p[0])>1?[espejoX(p)]:[])].map(q=>cercano(piezas,q)).sort((a,b)=>a.d-b.d)[0];
          if(c&&c.d<8)marcasAct.push({k:"art",art:k,pos:c.pos,nor:c.nor,lig:true})});
        const pr=principal();pr?.marcas.forEach(([n,q],i)=>marcasAct.push({k:"mar",nom:n,pos:q,lig:true,txt:i+1}));
      }
    }else if(esMusculos()&&!u){
      ARTIC_ORDEN.forEach(k=>{const p=ARTIC[k].pos;[p,...(Math.abs(p[0])>1?[espejoX(p)]:[])].forEach(q=>marcasAct.push({k:"art",art:k,pos:q,lig:false}))});
    }else if(esMusculos()&&u){
      sel.forEach(m=>{const lado=/der\./.test(m.es)?-1:1;
        (MUSC_INFO[m.clave]?.a||[]).forEach(k=>{const p=ARTIC[k].pos,q=cercano([m],lado<0?espejoX(p):p);
          if(q)marcasAct.push({k:"art",art:k,pos:q.pos,nor:q.nor,lig:true})})});
    }
  }
  $("#marcas").innerHTML=marcasAct.map((m,i)=>`<button class="marca ${m.k==="art"?"art":""}" data-i="${i}" aria-label="${m.nom||m.tipo||ARTIC[m.art]?.es||""}">${m.k==="art"?"":m.txt}</button>`).join("");
  $$("#marcas .marca").forEach(b=>b.onclick=e=>{e.stopPropagation();marcaClick(+b.dataset.i)});
  if(tipOn!==null)cerrarTip();
}
function colocar(){
  const bs=$$("#marcas .marca");
  marcasAct.forEach((m,i)=>{const b=bs[i];if(!b)return;const q=visor.proyectar(m.pos,m.lig,m.nor);
    b.style.transform=`translate(${q.x}px,${q.y}px)`;b.classList.toggle("atras",!!m.nor&&q.nz<-.15);m.q=q});
  if(tipOn!==null&&marcasAct[tipOn]?.q)ubicarTip(marcasAct[tipOn].q.x,marcasAct[tipOn].q.y);
}
function ubicarTip(x,y){
  const t=$("#tip"),W=$("#visor").clientWidth;
  t.style.left=Math.max(6,Math.min(W-t.offsetWidth-6,x-t.offsetWidth/2))+"px";
  t.style.top=(y-t.offsetHeight-24<70?y+24:y-t.offsetHeight-24)+"px";
}
function mostrarTip(html,i,x,y){
  const t=$("#tip");t.innerHTML=`<button class="x" aria-label="Cerrar">${ic("close",14)}</button>`+html;t.classList.remove("d-none");
  t.querySelector(".x").onclick=cerrarTip;tipOn=i;
  const q=i!==null?marcasAct[i].q:{x,y};if(q)ubicarTip(q.x,q.y);
}
function cerrarTip(){tipOn=null;$("#tip").classList.add("d-none");$$("#marcas .marca.on,#fisio button.on").forEach(b=>b.classList.remove("on"))}
function marcaClick(i){
  const m=marcasAct[i];$$("#marcas .marca").forEach((b,j)=>b.classList.toggle("on",j===i));
  if(m.k==="rep"){
    const f=FICHAS[porId(m.id).ficha],d=f.reparos.find(r=>r[0]===m.tipo)?.[1]||"";
    mostrarTip(`<b>${m.tipo}</b><em>${m.nom}</em>${d}`,i);
  }else if(m.k==="mar")mostrarTip(`<b>${m.nom}</b><em>Componente del hueso</em>`,i);
  else if(esComp()){cerrarTip();abrirArticulacion(m.art,i)}
  else{const a=ARTIC[m.art];
    if(esMusculos()&&!S.sel.length){cerrarTip();return abrirMovArt(m.art)}
    mostrarTip(`<b>${a.es}</b><em>${a.tipo}</em>${a.mov}<br><button class="btn-chip" data-mv="${m.art}">${ic("activity",14)} Movimientos y músculos</button> <button class="btn-chip" data-ver="${m.art}">${ic("joint",14)} Ver sus componentes</button>`,i);
    $("#tip [data-ver]").onclick=e=>{const k=e.currentTarget.dataset.ver;cerrarTip();abrir("componentes");abrirArticulacion(k)};
    $("#tip [data-mv]").onclick=e=>{const k=e.currentTarget.dataset.mv;cerrarTip();cambiar(s=>{s.sel=[];s.aislar=false});abrirMovArt(k)}}
}
function fisiologia(u){
  const c=$("#fisio");
  if(!(esOseo()&&u&&!quiz)){c.innerHTML="";return}
  c.innerHTML=FICHAS[u.ficha].fisio.map(f=>`<button data-f="${f}">${ic(FIS_ICO[limpio(f).slice(0,5)]||"info",15)} ${f}</button>`).join("");
  $$("#fisio button").forEach(b=>b.onclick=()=>{
    cerrarTip();b.classList.add("on");const k=limpio(b.dataset.f).slice(0,5),fu=FUNCIONES.find(x=>limpio(x[1]).startsWith(k)),r=b.getBoundingClientRect(),v=$("#visor").getBoundingClientRect();
    mostrarTip(`<b>${b.dataset.f}</b>${fu?`${fu[2]}<br><em>Ejemplo: ${fu[3]}</em>`:"Según tus apuntes de clase."}`,null,r.left-v.left+r.width/2,r.bottom-v.top+50);
  });
}

/* ---------- Paneles ---------- */
function panel(tipo,html){$("#panel").dataset.tipo=tipo;$("#contenido").innerHTML=html;$("#panel").classList.remove("d-none")}
function cerrarPanel(){$("#panel").classList.add("d-none");if(animMov||visor.resalte.size)detenerMov(true);if(quiz){quiz=null;pintar()}}
$("#cerrarPanel").onclick=cerrarPanel;
function abrirArticulacion(k,i){
  const a=ARTIC[k];
  panel("art",`<span class="etiqueta">${ic("joint",14)} Articulación</span><h2 class="h5 mt-2">${a.es}</h2>
    <p class="small mb-0"><b>Tipo:</b> ${a.tipo}<br><b>Huesos:</b> ${a.huesos}</p>
    <div class="diagrama">${dibujoArticulacion(a)}</div>
    <div id="lc">${a.comp.map(([n,d],j)=>`<button class="comp" data-i="${j}"><span class="n">${j+1}</span><span><b>${n}</b><small>${infoCompTotal(n,d,k)}</small></span></button>`).join("")}</div>
    <div class="bloque"><h3>${ic("activity",15)} Movimientos</h3><p>${a.mov}</p></div>`);
  const marcar=j=>$$("#contenido [data-i]").forEach(e=>e.classList.toggle("on",+e.dataset.i===j));
  $$("#contenido [data-i]").forEach(e=>e.onclick=()=>marcar(+e.dataset.i));marcar(0);
  if(i===undefined&&!visor.suelto.size){visor.ir(a.pos,16,14,true);$$("#marcas .marca").forEach((b,j)=>b.classList.toggle("on",marcasAct[j]?.art===k))}
}
const ESTRUCTURA=`<svg viewBox="0 0 320 120" role="img" aria-label="Estructura del músculo"><g stroke-width="2">
  <ellipse cx="40" cy="48" rx="34" ry="20" fill="#b83a46" stroke="#ffb6bf"/><path d="M12 48h56M18 38h44M18 58h44" stroke="#ff8b97"/>
  <circle cx="125" cy="48" r="24" fill="#8c2a3a" stroke="#ffb6bf"/>${[[112,40],[125,36],[138,40],[112,54],[125,58],[138,54],[125,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#d24a58" stroke="#ffd0d6" stroke-width="1"/>`).join("")}
  <circle cx="205" cy="48" r="24" fill="#d24a58" stroke="#ffd0d6"/>${[[195,40],[207,36],[217,43],[195,55],[208,58],[217,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#ff9aa5" stroke="#fff" stroke-width="1"/>`).join("")}
  <rect x="262" y="26" width="52" height="44" rx="6" fill="#fff0f2" stroke="#ffb6bf"/>${[0,1,2,3].map(i=>`<path d="M${272+i*10} 26v44" stroke="#ff7b96" stroke-width="3"/>`).join("")}<path d="M262 36h52M262 60h52" stroke="#7fb8ff" stroke-width="2"/></g>
  <g fill="#e9f2ff" font-size="9.5" font-family="Inter,sans-serif" text-anchor="middle"><text x="40" y="92">Músculo</text><text x="40" y="104" fill="#9fb6d9">epimisio</text><text x="125" y="92">Fascículo</text><text x="125" y="104" fill="#9fb6d9">perimisio</text><text x="205" y="92">Fibra</text><text x="205" y="104" fill="#9fb6d9">endomisio</text><text x="288" y="92">Miofibrilla</text><text x="288" y="104" fill="#9fb6d9">sarcómeros</text></g>
  <path d="M76 48h14M152 48h14M232 48h14" stroke="#9fb6d9" stroke-width="1.5" marker-end="none"/></svg>`;
function panelMusculo(p){
  const d=MUSCULOS[p.clave],inf=MUSC_INFO[p.clave]||{a:[],p:[]},c=d.ejercicio.lastIndexOf(", "),nombre=d.ejercicio.slice(0,c),dosis=d.ejercicio.slice(c+2);
  panel("musculo",`<span class="etiqueta">${REGIONES[d.region]}</span><h2 class="h5 mt-2">${nom(p)}</h2>
    <div class="bloque ejercicio"><h3>${ic("dumbbell",15)} Ejercicio de fortalecimiento</h3><p><b>${nombre}</b></p><p class="small">Dosis: ${dosis}</p><p class="small mt-1">${inf.c||""}</p></div>
    <div class="bloque"><h3>${ic("activity",15)} Acción</h3><p>${d.accion}</p></div>
    ${(MOV_POR_MUSC[p.clave]||[]).length?`<div class="bloque"><h3>${ic("play",15)} Ver el movimiento en el cuerpo</h3><div class="art">${MOV_POR_MUSC[p.clave].map(id=>`<button data-mov="${id}">${nombreMov(MOV_ID[id])}</button>`).join("")}</div><p class="small mt-2 mb-0">El cuerpo se mueve y este músculo se resalta en amarillo.</p></div>`:""}
    <div class="bloque"><h3>${ic("muscle",15)} Origen, inserción e inervación</h3><div class="dato" style="margin:0"><b>Origen</b><span>${inf.o||"—"}</span><b>Inserción</b><span>${inf.i||"—"}</span><b>Nervio</b><span>${inf.n||"—"}</span></div></div>
    <div class="bloque"><h3>${ic("layers",15)} Lo que lo compone</h3><ul>${(inf.p||[]).map(x=>`<li>${x}</li>`).join("")}</ul><div class="diagrama">${ESTRUCTURA}</div></div>
    <div class="bloque"><h3>${ic("joint",15)} Articulaciones que cruza</h3>${inf.a?.length?`<div class="art">${inf.a.map(k=>`<button data-k="${k}">${ic("joint",14)} ${ARTIC[k].es.replace(/ \(.*\)/,"")}</button>`).join("")}</div><p class="small mt-2 mb-0">Toca el círculo del modelo para ver su información.</p>`:`<p>No cruza una articulación: se inserta en la piel y mueve los tejidos de la cara.</p>`}</div>
    <button class="btn btn-sm btn-acento mt-3" id="verContr">${ic("bolt",15)} Cómo se contrae un músculo</button>`);
  $$("#contenido [data-mov]").forEach(b=>b.onclick=()=>iniciarMov(b.dataset.mov));
  $$("#contenido [data-k]").forEach(b=>b.onclick=()=>{const i=marcasAct.findIndex(m=>m.art===b.dataset.k);if(i>=0)marcaClick(i)});
  $("#verContr").onclick=()=>abrirHoja("contraccion");
}
function lista(){
  if(esOseo()){
    panel("lista",`<h2 class="h5">Huesos de clase</h2>`+Object.entries(FICHAS).map(([k,f])=>{
      const vistos=new Set();
      return `<b class="d-block mt-2">${f.titulo}</b>`+visor.partes.filter(p=>p.ficha===k&&!vistos.has(p.gf)&&vistos.add(p.gf)).map(p=>`<button class="btn btn-sm btn-outline-light m-1" data-ir="${p.id}">${p.gf}</button>`).join("")}).join(""));
    $$("#contenido [data-ir]").forEach(b=>b.onclick=()=>elegir(+b.dataset.ir));
  }else if(esMusculos()){
    panel("lista",`<h2 class="h5">Músculos</h2>`+Object.entries(REGIONES).map(([r,t])=>`<b class="d-block mt-2">${t}</b>`+Object.entries(MUSCULOS).filter(([k,m])=>m.region===r).map(([k,m])=>`<button class="btn btn-sm btn-outline-light m-1" data-k="${k}">${m.es}</button>`).join("")).join(""));
    $$("#contenido [data-k]").forEach(b=>b.onclick=()=>{const p=visor.partes.find(x=>x.clave===b.dataset.k&&x.tipo==="musculo");if(p)elegir(p.id)});
  }else{
    panel("lista",`<h2 class="h5">Articulaciones</h2><div class="d-flex flex-column gap-2">${ARTIC_ORDEN.map(k=>`<button class="comp" data-k="${k}"><span class="n">${ARTIC_ORDEN.indexOf(k)+1}</span><span><b>${ARTIC[k].es}</b></span></button>`).join("")}</div>`);
    $$("#contenido [data-k]").forEach(b=>b.onclick=()=>{if(S.sel.length)cambiar(s=>{s.sel=[]});abrirArticulacion(b.dataset.k)});
  }
}
function panelInfo(){
  if(esOseo()){
    const r=S.sel.length?reparosDe(visor.partes,new Set(S.sel)):[];
    if(!r.length)return panel("info","<h2 class=\"h5\">Cómo usar</h2><p>Toca un hueso de tu lista: se desprende del esqueleto. Gíralo con el dedo y toca los círculos numerados para ver cada reparo óseo y para qué sirve.</p>");
    const f=FICHAS[porId(S.sel[0]).ficha];
    return panel("info",`<h2 class="h5">Reparos de este hueso</h2>`+r.map(x=>`<button class="comp" data-i="${x.n}"><span class="n">${x.n}</span><span><b>${x.tipo} · ${x.nom}</b><small>${f.reparos.find(q=>q[0]===x.tipo)?.[1]||""}</small></span></button>`).join(""))||
      $$("#contenido [data-i]").forEach(b=>b.onclick=()=>{$$("#contenido .comp").forEach(e=>e.classList.toggle("on",e===b));marcaClick(marcasAct.findIndex(m=>m.n==+b.dataset.i))});
  }
  const p=S.sel.length?principal():null;
  if(p&&esMusculos())return panelMusculo(p);
  panel("info",p?`<h2 class="h5">${titulo(p)}</h2><p>${p.tipo==="hueso"?HUESOS[p.clave]?.info||"":p.tipo==="ligamento"?(infoComp(titulo(p))||"Ligamento: une hueso con hueso y da estabilidad."):(infoComp(titulo(p))||"Cartílago o disco: amortigua y permite movilidad.")}</p><p class="small">Toca los círculos de las articulaciones para ver sus componentes.</p>`:"<p>Toca un círculo blanco sobre una articulación para ver sus componentes, o una pieza para desprenderla.</p>");
}

/* ---------- Hoja grande: hueso largo, contracción, articulación sinovial ---------- */
let detenerHoja=null;
const HOJAS={
  hueso:["bone","Partes de un hueso largo",el=>montarHuesoLargo(el)],
  contraccion:["bolt","Pasos de la contracción muscular",el=>montarContraccion(el)],
  sinovial:["joint","Componentes de una articulación sinovial",el=>{
    el.innerHTML=`<div class="dos"><div class="diagrama">${dibujoArticulacion(SINOVIAL_GENERAL)}</div><div id="lc">${SINOVIAL_GENERAL.comp.map(([n,d],j)=>`<button class="comp" data-i="${j}"><span class="n">${j+1}</span><span><b>${n}</b><small>${infoCompTotal(n,d)}</small></span></button>`).join("")}</div></div>`;
    const m=j=>el.querySelectorAll("[data-i]").forEach(e=>e.classList.toggle("on",+e.dataset.i===j));el.querySelectorAll("[data-i]").forEach(e=>e.onclick=()=>m(+e.dataset.i));m(0)}]
};
function abrirHoja(k){
  cerrarHoja();const [i,t,f]=HOJAS[k];
  $("#hojaTitulo").innerHTML=ic(i,22)+" "+t;$("#hojaCuerpo").innerHTML="";$("#hoja").classList.remove("d-none");
  detenerHoja=f($("#hojaCuerpo"))||null;
}
function cerrarHoja(){if(detenerHoja)detenerHoja();detenerHoja=null;$("#hoja").classList.add("d-none")}
$("#cerrarHoja").onclick=cerrarHoja;
const EXTRA={huesos:["bone","Hueso largo","hueso"],musculos:["bolt","Contracción muscular","contraccion"],componentes:["joint","Articulación sinovial","sinovial"]};
$("#extra").onclick=()=>abrirHoja(EXTRA[modelo.id][2]);

/* ---------- Biblioteca ---------- */
function biblioteca(){
  $("#modelos").innerHTML=Modelo.MODELOS.map(m=>
    `<div class="col-12 col-sm-4"><button class="modelo" data-m="${m.id}"><img src="img/${m.id}.png" alt=""><b>${m.titulo}</b><small>${m.sub}</small></button></div>`).join("");
  $$(".modelo").forEach(b=>b.onclick=()=>abrir(b.dataset.m));
}
function abrir(id,pieza){
  modelo=Modelo.MODELOS.find(m=>m.id===id);
  $("#biblioteca").classList.add("d-none");$("#visor").classList.remove("d-none");
  visor.limpiarSuelto();soltado="";visor.lateral=0;visor.subir=visor.subirBase;visor.modoMover=false;$("#modoMover").classList.remove("on");
  S=nuevo();historial=[S];paso=0;quiz=null;girando=false;$('[data-h=giro]').classList.remove("on");cerrarPanel();cerrarHoja();cerrarTip();limpiar();
  const [ie,te]=EXTRA[id];$("#extra").innerHTML=ic(ie,20)+`<span>${te}</span>`;$("#extra").classList.remove("d-none");
  visor.orientar(0,0);pintar();completo(false);
  if(pieza)elegir(pieza);
}
const completo=anim=>visor.encuadrar(new Set(delModelo().filter(p=>visor.estado.visibles.has(p.id)).map(p=>p.id)),anim);
function irBiblioteca(){visor.limpiarSuelto();soltado="";cerrarHoja();cerrarTip();$("#visor").classList.add("d-none");$("#biblioteca").classList.remove("d-none");girando=false;quiz=null;marcasAct=[]}

/* ---------- Selección ---------- */
function elegir(id){
  const p=porId(id);if(animMov)detenerMov(false);
  if(p&&esOseo()&&!p.gf&&!p.sigue)return aviso(`${nom(p)}: no está en la lista de clase`);
  if(p&&esMusculos()&&p.tipo!=="musculo")return aviso(`${nom(p)}: toca un músculo para ver su información`);
  if(p&&p.tipo==="musculo"&&p.capa===2&&S.capas<2)S.capas=2;
  let g=p?grupo(p):[];
  if(p&&esOseo()&&p.sigue)g=grupo(visor.partes.find(x=>x.gf===p.sigue[0]));
  if(p&&!multi&&g.join()===S.sel.join())return;
  cambiar(s=>{
    if(!p){s.sel=[];s.aislar=false}
    else if(multi)s.sel=s.sel.includes(id)?s.sel.filter(x=>!g.includes(x)):[...s.sel,...g];
    else s.sel=g;
    if(!s.sel.length)s.aislar=false;
  });
  if(p){const n=titulo(p);if(!stats.vistas.includes(n)){stats.vistas.push(n);guardar("stats",stats)}}
}
let reloj;
function aviso(t){$("#aviso").textContent=t;$("#aviso").classList.add("ver");clearTimeout(reloj);reloj=setTimeout(()=>$("#aviso").classList.remove("ver"),2400)}
const alTocar=id=>{
  if(tipOn!==null||!$("#tip").classList.contains("d-none")){cerrarTip();if(!id)return}
  if(quiz)return responder(id);
  if(esComp()&&!S.sel.length&&!id&&$("#panel").dataset.tipo==="art"){$("#panel").classList.add("d-none");return}
  elegir(id);
};

const herramientas={
  info:panelInfo,lista,
  filtro(){
    panel("filtro",`<h2 class="h5">Filtrar</h2>`+Object.entries({hueso:"Huesos",cartilago:"Cartílagos y discos",ligamento:"Ligamentos",musculo:"Músculos"}).filter(([k])=>delModelo().some(p=>p.tipo===k))
      .map(([k,t])=>`<label class="form-check"><input class="form-check-input" type="checkbox" data-t="${k}" ${S.filtro[k]?"checked":""}> ${t}</label>`).join(""));
    if(esMusculos())$("#contenido").insertAdjacentHTML("beforeend",`<hr><label class="form-check"><input class="form-check-input" type="checkbox" id="apoyo" ${S.apoyo?"checked":""}> Esqueleto de apoyo</label>`);
    $$("[data-t]").forEach(i=>i.onchange=()=>cambiar(s=>s.filtro[i.dataset.t]=i.checked));
    if($("#apoyo"))$("#apoyo").onchange=e=>cambiar(s=>s.apoyo=e.target.checked);
  },
  marcar(){
    const p=porId(S.sel.at(-1));
    if(!p)return panel("marca","<p>Selecciona una pieza para guardarla como marcador.</p>");
    if(!marcadores.some(m=>m.id===p.id)){marcadores.push({id:p.id,es:p.es,modelo:modelo.id});guardar("marcadores2",marcadores)}
    panel("marca",`<p>${ic("bookmark",16)} <b>${p.es}</b> guardado. Lo encuentras en el menú.</p>`);
  },
  quiz(){
    S.sel=[];S.aislar=false;quiz={};cerrarTip();pintar();completo(true);
    const op=visibles().filter(p=>p.tipo===(esMusculos()?"musculo":"hueso")&&(!esOseo()||p.gf));
    if(!op.length)return;
    quiz={meta:op[Math.floor(Math.random()*op.length)]};pintar();
    const base=(esOseo()?quiz.meta.gf:esComp()&&quiz.meta.nc?quiz.meta.nc:quiz.meta.es).replace(/,? \(?(izq|der).*$| (izquierd|derech)\w$/,"");
    quiz.base=base;
    panel("quiz",`<h2 class="h5">Quiz</h2><p>Toca en el modelo: <b>${base}</b></p><p class="small">Aciertos: ${stats.aciertos}/${stats.intentos}</p><div id="res"></div>`);
  },
  lapiz(){const d=$("#dibujo");d.classList.toggle("activo");$('[data-h=lapiz]').classList.toggle("on");if(!d.classList.contains("activo"))limpiar();else ajustarLienzo()},
  giro(){girando=!girando;$('[data-h=giro]').classList.toggle("on",girando);if(girando)animar()}
};
$$(".lado button").forEach(b=>b.onclick=()=>herramientas[b.dataset.h]());
function responder(id){
  const p=porId(id);if(!p||quiz.fin)return;
  const bien=(esOseo()?p.gf||"":esComp()&&p.nc?p.nc:p.es).startsWith(quiz.base);
  quiz.fin=true;stats.intentos++;if(bien)stats.aciertos++;guardar("stats",stats);
  S.sel=grupo(bien?p:quiz.meta);if(quiz.meta.capa===2)S.capas=2;pintar();visor.enfocar(new Set(S.sel));
  $("#res").innerHTML=`<p>${bien?`${ic("check",16)} ¡Correcto!`:`Tocaste: ${p.es}. La respuesta está resaltada.`}</p><button class="btn btn-acento btn-sm" id="otra">Otra pregunta</button>`;
  $("#otra").onclick=herramientas.quiz;
}
function animar(){if(!girando)return;visor.suelto.size?visor.girarPieza(0,.012):visor.girar(0,.01);visor.dibujar();requestAnimationFrame(animar)}

/* ---------- Lápiz ---------- */
const lienzo=$("#dibujo"),ctx=lienzo.getContext("2d");let trazando=false;
function ajustarLienzo(){lienzo.width=lienzo.clientWidth;lienzo.height=lienzo.clientHeight}
function limpiar(){ctx.clearRect(0,0,lienzo.width,lienzo.height);lienzo.classList.remove("activo");$('[data-h=lapiz]').classList.remove("on")}
lienzo.onpointerdown=e=>{trazando=true;ctx.beginPath();ctx.moveTo(e.offsetX,e.offsetY)};
lienzo.onpointermove=e=>{if(!trazando)return;ctx.strokeStyle="#3fd3ff";ctx.lineWidth=3;ctx.lineCap="round";ctx.lineTo(e.offsetX,e.offsetY);ctx.stroke()};
lienzo.onpointerup=lienzo.onpointercancel=()=>trazando=false;

/* ---------- Barra inferior ---------- */
$("#mas").onclick=()=>cambiar(s=>s.capas=2);
$("#menos").onclick=()=>cambiar(s=>s.capas=1);
$("#transp").onclick=()=>cambiar(s=>s.transp=!s.transp);
$("#aislar").onclick=()=>cambiar(s=>s.aislar=!s.aislar);
$("#ocultar").onclick=()=>{cambiar(s=>{s.ocultas.push(...s.sel);s.sel=[];s.aislar=false});completo(true)};
$("#multi").onclick=()=>{multi=!multi;pintar()};
$("#centrar").onclick=()=>{if(S.sel.length){soltado="";pintar()}else completo(true)};
$("#todo").onclick=$("#regresar").onclick=()=>{cambiar(s=>{s.sel=[];s.aislar=false})};
$("#modoMover").onclick=()=>{visor.modoMover=!visor.modoMover;$("#modoMover").classList.toggle("on",visor.modoMover)};
$("#acercar").onclick=()=>visor.acercar(1.35);
$("#alejar").onclick=()=>visor.acercar(1/1.35);
const VISTAS=[["Frontal",0,0],["Lateral izquierda",0,-Math.PI/2],["Posterior",0,Math.PI],["Lateral derecha",0,Math.PI/2],["Superior",1.5,0]];
$("#vistas").onclick=()=>{
  panel("vistas",`<h2 class="h5">Vistas</h2>`+VISTAS.map((v,i)=>`<button class="btn btn-outline-light btn-sm m-1" data-v="${i}">${v[0]}</button>`).join(""));
  $$("[data-v]").forEach(b=>b.onclick=()=>{const v=VISTAS[b.dataset.v];girando=false;if(S.sel.length)cambiar(x=>x.sel=[]);visor.orientar(v[1],v[2]);visor.dibujar()});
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
$("#lateral").addEventListener("show.bs.offcanvas",()=>{
  $("#marcadores").innerHTML=marcadores.map((m,i)=>`<div class="d-flex mb-1 gap-1"><button class="btn btn-sm btn-outline-light flex-grow-1 text-start" data-ir="${i}" data-bs-dismiss="offcanvas">${m.es}</button><button class="btn btn-sm btn-outline-light" data-x="${i}" aria-label="Borrar">${ic("close",14)}</button></div>`).join("")||'<p class="small">Aún no hay marcadores.</p>';
  $$("[data-ir]").forEach(b=>b.onclick=()=>{const m=marcadores[b.dataset.ir];abrir(m.modelo,m.id)});
  $$("[data-x]").forEach(b=>b.onclick=()=>{marcadores.splice(b.dataset.x,1);guardar("marcadores2",marcadores);b.parentElement.remove()});
  $("#estadisticas").innerHTML=`<p class="small">Estructuras exploradas: ${stats.vistas.length}<br>Quiz: ${stats.aciertos} aciertos de ${stats.intentos}</p>`;
});
$$(".fondo").forEach(b=>b.onclick=()=>{document.body.dataset.fondo=b.dataset.f;guardar("fondo",b.dataset.f)});
{const f=leer("fondo","");document.body.dataset.fondo=["medio","celeste"].includes(f)?f:""}
$("#lampara").onchange=e=>{visor.lampara=e.target.checked;visor.dibujar()};

/* ---------- Buscador tipo paleta ---------- */
let indice=null, filtroB="todo", resB=[], selB=0;
function construirIndice(){
  const v=new Set(),r=[];
  visor.partes.forEach(p=>{
    if(p.tipo==="hueso"){const b=(p.gf?baseNombre(p.gf):baseNombre(p.es));if(v.has("h"+b))return;v.add("h"+b);
      r.push({t:"hueso",ti:p.gf&&["columna","costillas"].includes(p.ficha)?p.gf:b,sub:p.gf?"Hueso de clase · Esqueleto":"Hueso · Articulaciones",m:p.gf?"huesos":"componentes",id:p.id,ico:"bone"})}
    else if(p.tipo==="musculo"){if(v.has("m"+p.clave))return;v.add("m"+p.clave);r.push({t:"musculo",ti:MUSCULOS[p.clave].es,sub:REGIONES[MUSCULOS[p.clave].region]+" · Muscular",m:"musculos",id:p.id,ico:"muscle"})}
  });
  ARTIC_ORDEN.forEach(k=>r.push({t:"articulacion",ti:ARTIC[k].es,sub:ARTIC[k].tipo,m:"componentes",art:k,ico:"joint"}));
  Object.entries(FICHAS).forEach(([k,f])=>f.reparos.forEach(([n,d])=>{const p=visor.partes.find(x=>x.ficha===k);r.push({t:"reparo",ti:n+" ("+f.titulo.replace(/^.*· /,"")+")",sub:d,m:"huesos",id:p.id,ico:"target"})}));
  return r;
}
const FILTROS=[["todo","Todo","list"],["hueso","Huesos","bone"],["musculo","Músculos","muscle"],["articulacion","Articulaciones","joint"],["reparo","Reparos","target"]];
function abrirBusqueda(){indice=indice||construirIndice();$("#busqueda").classList.remove("d-none");$("#texto").value="";$("#texto").focus();buscar()}
function cerrarBusqueda(){$("#busqueda").classList.add("d-none")}
function resaltar(t,q){const i=limpio(t).indexOf(q);return i<0||!q?t:t.slice(0,i)+"<mark>"+t.slice(i,i+q.length)+"</mark>"+t.slice(i+q.length)}
function buscar(){
  const q=limpio($("#texto").value.trim());
  $("#filtros").innerHTML=FILTROS.map(([k,t,i])=>`<button data-f="${k}" class="${filtroB===k?"on":""}">${ic(i,14)} ${t}</button>`).join("");
  $$("#filtros button").forEach(b=>b.onclick=()=>{filtroB=b.dataset.f;buscar();$("#texto").focus()});
  resB=indice.filter(x=>(filtroB==="todo"||x.t===filtroB)&&(!q||limpio(x.ti+" "+x.sub).includes(q))).sort((a,b)=>(limpio(a.ti).startsWith(q)?0:1)-(limpio(b.ti).startsWith(q)?0:1)).slice(0,q?24:12);
  selB=0;
  $("#resultados").innerHTML=(q?"":"<h6>Sugerencias</h6>")+(resB.map((x,i)=>`<button class="res ${i?"":"sel"}" data-i="${i}"><span class="logo">${ic(x.ico,19)}</span><span><b>${resaltar(x.ti,q)}</b><small>${x.sub}</small></span><span class="tipo">${FILTROS.find(f=>f[0]===x.t)[1].replace(/s$/,"")}</span></button>`).join("")||'<div class="vacio">Sin resultados. Prueba con “fémur”, “bíceps” o “rodilla”.</div>');
  $$("#resultados .res").forEach(b=>b.onclick=()=>irA(resB[+b.dataset.i]));
}
function irA(x){
  cerrarBusqueda();
  if(x.t==="articulacion"){abrir("componentes");abrirArticulacion(x.art)}else abrir(x.m,x.id);
}
$("#lupa").onclick=abrirBusqueda;
$("#texto").oninput=buscar;
$("#busqueda").onclick=e=>{if(e.target.id==="busqueda")cerrarBusqueda()};
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();abrirBusqueda();return}
  if($("#busqueda").classList.contains("d-none"))return;
  if(e.key==="Escape")cerrarBusqueda();
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();selB=(selB+(e.key==="ArrowDown"?1:-1)+resB.length)%Math.max(resB.length,1);$$("#resultados .res").forEach((b,i)=>{b.classList.toggle("sel",i===selB);if(i===selB)b.scrollIntoView({block:"nearest"})})}
  else if(e.key==="Enter"&&resB[selB])irA(resB[selB]);
});

/* ---------- Arranque ---------- */
setTimeout(()=>{
  Modelo=cuerpo();visor=new Visor3D($("#c3d"),Modelo.partes);
  visor.margen=1.42;visor.subir=visor.subirBase=.24;
  visor.alTocar=alTocar;visor.alDibujar=colocar;
  biblioteca();$("#carga").remove();
  const q=new URLSearchParams(location.search),pedido=q.get("hueso"),mod=q.get("modelo"),hoja=q.get("hoja");
  if(pedido){const p=visor.partes.find(x=>x.ficha===pedido);if(p)abrir("huesos",p.id)}
  else if(mod&&EXTRA[mod]){abrir(mod);if(hoja&&HOJAS[hoja])abrirHoja(hoja)}
},60);

/* ---------- Movimientos de las articulaciones (modelo muscular) ---------- */
const artCorta=k=>k==="cara"?"Cara":k==="cervical"?"Cuello":ARTIC[k].es.replace(/ \(.*\)/,"").replace("Articulación ","").replace("del ","").replace("de la ","");
const nombreMov=m=>`${artCorta(m.art)}: ${m.es.toLowerCase()}`;
const idsMusc=claves=>new Set(visor.partes.filter(p=>p.tipo==="musculo"&&claves.includes(p.clave)).map(p=>p.id));
function ejDe(m){
  if(m.ej)return m.ej;
  const k=m.musc[0],e=MUSCULOS[k].ejercicio,c=e.lastIndexOf(", ");
  return {n:e.slice(0,c),d:e.slice(c+2),p:"",x:MUSC_INFO[k]?.c||"",e:""};
}
const VISTA_COMPLETA={c:[0,86,0],r:100,vw:LAT};
function vistaMov(m,modo){
  const movil=innerWidth<700;
  visor.lateral=movil?0:-.2;visor.subir=movil?.37:.04;
  if(modo==="ej"&&m.ops){const v={...VISTA_COMPLETA,...(m.vista||{})};visor.orientar(0,v.vw);visor.ir(v.c,v.r,v.r*.8,true);return}
  const v=VISTA_ART[m.art],r=v[3]*(m.ops?2.1:1.9)+(m.ops?10:0);
  visor.orientar(0,m.vw??0);visor.ir([v[0],v[1],v[2]],r,r*.8,true);
}
function limpiarPose(){visor.pose=null;visor.glob=null;visor.props=[];visor.bulto=0}
function detenerMov(volver){
  cancelAnimationFrame(animMov?.raf);animMov=null;limpiarPose();visor.resalte=new Set();
  if(volver){visor.lateral=0;visor.subir=visor.subirBase;visor.orientar(0,0);completo(true)}
  pintar();
}
function iniciarMov(id,modo){
  const m=MOV_ID[id];if(!m)return;
  cancelAnimationFrame(animMov?.raf);cerrarTip();cerrarHoja();
  if(!modo)modo=m.ops&&m.ejops?"ej":"mov";
  const habia=S.sel.length>0;
  if(habia)cambiar(s=>{s.sel=[];s.aislar=false});
  if(S.capas<2)S.capas=2;
  const ops=modo==="ej"&&m.ejops?m.ejops:m.ops,g=modo==="ej"?m.glob:null;
  limpiarPose();
  if(modo==="ej"&&m.props){
    const p0=ops?poseDe(ops,0):[],G0=globDe(g,p0);
    visor.props=construirProps(visor,m.props,{cadY:91.8+(G0?G0.T[1]:0)});
  }
  animMov={id,modo,pausa:false,raf:0,s:0};visor.resalte=idsMusc(m.musc);
  pintar();vistaMov(m,modo);panelMov(m,modo);
  const t0=performance.now()+(habia?800:0);
  const paso=t=>{
    if(!animMov||animMov.id!==id)return;
    if(ops&&t>=t0&&!animMov.pausa){
      const s=ritmo((t-t0)/1000),pose=poseDe(ops,s);
      visor.pose=pose;visor.bulto=.55*s;
      if(g)visor.glob=globDe(g.fijo0?{...g,fijo0:0}:g,g.fijo0?poseDe(ops,0):pose);
      visor.dibujar();
    }
    animMov.raf=requestAnimationFrame(paso)};
  animMov.raf=requestAnimationFrame(paso);
}
const chipsMusc=lista=>lista.map(x=>x.c.length?`<button data-m="${x.c[0]}"><i class="pto"></i>${x.n}</button>`:`<span class="chip-prof" title="Músculo profundo: no tiene parte propia visible en este modelo"><i class="pto vacio"></i>${x.n}</span>`).join("");
function panelMov(m,modo){
  const e=ejDe(m),a=m.art==="cara"?null:ARTIC[m.art];
  const otros=(MOV_POR_ART[m.art]||[]).filter(x=>x!==m.id);
  const lista=m.lista||m.musc.map(k=>({n:MUSCULOS[k].es,c:[k]}));
  panel("mov",`<span class="etiqueta">${ic("activity",14)} ${artCorta(m.art)}</span><h2 class="h5 mt-2">${m.es}</h2>
    ${m.ops&&m.ejops?`<div class="seg"><button data-modo="ej" class="${modo==="ej"?"on":""}">Ejercicio</button><button data-modo="mov" class="${modo==="mov"?"on":""}">Movimiento aislado</button></div>`:""}
    <div class="bloque ejercicio"><h3>${ic("dumbbell",15)} Ejercicio de fortalecimiento</h3><p class="mb-1"><b>${e.n}</b></p><p class="small mb-2">Dosis: ${e.d}</p>
      ${e.p?`<p class="small mb-1"><b>Postura:</b> ${e.p}</p><p class="small mb-1"><b>Ejecución:</b> ${e.x}</p><p class="small mb-0"><b>Evita:</b> ${e.e}</p>`:`<p class="small mb-0">${e.x}</p>`}</div>
    <div class="bloque"><h3>${ic("muscle",15)} Músculos que lo realizan</h3><div class="art">${chipsMusc(lista)}</div>
      <p class="small mt-2 mb-0">${m.ops?"Los de la parte visible se resaltan en amarillo en el cuerpo.":"Este músculo se resalta en amarillo; es un movimiento fino y el cuerpo no cambia de posición."}</p></div>
    ${otros.length?`<div class="bloque"><h3>${ic("joint",15)} Otros movimientos</h3><div class="art">${otros.map(x=>`<button data-mov="${x}">${MOV_ID[x].es}</button>`).join("")}</div></div>`:""}
    <div class="d-flex gap-2 mt-3 flex-wrap">${m.ops?`<button class="btn btn-sm btn-outline-light" id="pausaMov">${ic("pause",15)} Pausar</button>`:""}<button class="btn btn-sm btn-outline-light" id="volverMov">${ic("back",15)} ${a?"Volver a "+artCorta(m.art).toLowerCase():"Volver al cuerpo"}</button></div>`);
  $$("#contenido [data-mov]").forEach(b=>b.onclick=()=>iniciarMov(b.dataset.mov));
  $$("#contenido [data-modo]").forEach(b=>b.onclick=()=>iniciarMov(m.id,b.dataset.modo));
  $$("#contenido [data-m]").forEach(b=>b.onclick=()=>{detenerMov(false);const p=visor.partes.find(x=>x.clave===b.dataset.m&&/izq/.test(x.es))||visor.partes.find(x=>x.clave===b.dataset.m);elegir(p.id)});
  const pz=$("#pausaMov");if(pz)pz.onclick=()=>{animMov.pausa=!animMov.pausa;pz.innerHTML=animMov.pausa?`${ic("play",15)} Reanudar`:`${ic("pause",15)} Pausar`};
  $("#volverMov").onclick=()=>{const k=m.art;if(a||k==="cervical"){detenerMov(false);abrirMovArt(k)}else{$("#panel").classList.add("d-none");detenerMov(true)}};
}
function abrirMovArt(k){
  const a=ARTIC[k],ids=MOV_POR_ART[k]||[],claves=[...new Set(ids.flatMap(i=>MOV_ID[i].musc))];
  cancelAnimationFrame(animMov?.raf);animMov=null;limpiarPose();cerrarTip();
  if(S.capas<2)S.capas=2;
  visor.resalte=idsMusc(claves);pintar();
  vistaMov({art:k,vw:0},"mov");
  const bloque=i=>{const m=MOV_ID[i],lista=m.lista||m.musc.map(c=>({n:MUSCULOS[c].es,c:[c]}));
    return `<div class="mvblock"><button class="mvbtn" data-mov="${i}">${ic(m.ops?"play":"muscle",14)}<span>${m.es}</span></button><div class="art">${chipsMusc(lista)}</div></div>`};
  panel("movart",`<span class="etiqueta">${ic("joint",14)} Articulación</span><h2 class="h5 mt-2">${a.es}</h2>
    <p class="small mb-0"><b>Tipo:</b> ${a.tipo}</p>
    <div class="bloque"><h3>${ic("activity",15)} Movimientos y músculos</h3><p class="small mb-2">Toca un movimiento para ver la animación y el ejercicio de fortalecimiento. Todos los músculos de la articulación están resaltados en amarillo.</p>
      ${ids.map(bloque).join("")}</div>
    <button class="btn btn-sm btn-outline-light mt-3" id="vc">${ic("joint",15)} Ver sus componentes</button>`);
  $$("#contenido [data-mov]").forEach(b=>b.onclick=()=>iniciarMov(b.dataset.mov));
  $$("#contenido [data-m]").forEach(b=>b.onclick=()=>{detenerMov(false);const p=visor.partes.find(x=>x.clave===b.dataset.m&&/izq/.test(x.es))||visor.partes.find(x=>x.clave===b.dataset.m);elegir(p.id)});
  $("#vc").onclick=()=>{detenerMov(false);cerrarPanel();abrir("componentes");abrirArticulacion(k)};
}
