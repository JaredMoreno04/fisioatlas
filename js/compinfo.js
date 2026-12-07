/* ===== Información de componentes articulares (texto de clase) ===== */
const COMP_CLASE={
  interosea:["Membrana interósea","Tejido: conectivo denso regular.","Función: estabiliza huesos, distribuye cargas y tiene inserción muscular.","Irrigación: moderada.","Inervación: moderada."],
  ligamentos:["Ligamentos","Tejido: conectivo denso regular.","Función: estabiliza articulaciones, limita movimientos excesivos y contribuye a la propiocepción.","Irrigación: escasa.","Inervación: terminaciones nerviosas libres, mecanorreceptores."],
  cartilago:["Cartílago","Tipo: cartílago hialino.","Irrigación: avascular.","Función: disminuye fricción, distribuye cargas y amortigua la compresión.","Inervación: denervada."],
  retinaculos:["Retináculos","Tejido: conectivo denso regular.","Irrigación: variable.","Función: trayecto guía normalmente de tendón para eficiencia mecánica.","Inervación: variable."],
  sinovial:["Membrana sinovial y cápsula articular","Tejido: TCTR.","Irrigación: abundante.","Función: produce líquido sinovial, envuelve, estabiliza y limita desplazamientos excesivos.","Inervación: sí."],
  liquido:["Líquido sinovial","Composición: agua, ácido yalurónico, electrolitos, proteínas y nutrientes.","Función: lubrica, reduce fricción y nutre cartílago."],
  menisco:["Menisco","Tejido: cartílago fibroso.","Irrigación: periferia.","Función: congruencia articular, distribuye cargas y estabilidad.","Inervación: periferia y cuernos."],
  rodete:["Rodete articular","Tejido: cartílago fibroso.","Irrigación: periferia.","Función: profundiza la cavidad, congruencia articular y estabilidad.","Inervación: periferia."],
  bursas:["Bursas","Tejido: conectivo de ancho irregular.","Irrigación: sí.","Función: reduce fricción y facilita desplazamiento entre estructuras.","Inervación: sí."],
  disco:["Disco intervertebral","Tejido: cartílago fibroso.","Irrigación: núcleo pulposo avascular.","Función: distribuye cargas compresivas y movilidad de columna.","Irrigación: periferia."]
};
const BURSAS_REGION={hombro:"Hombro: bursas subacromial, subteltoidea, subcoracoidea y coracoclavicular.",rodilla:"Rodilla: bolsas suprapatelar, pre rotuliana, infrarrotuliana y la bolsa de la pata de ganso.",
  codo:"Codo: bursa olécraniana.",cadera:"Cadera: bursa trocantera.",tobillo:"Talón y pie: bursa retrocalcania."};
const BURSAS_TODAS=["Bursas principales según la región:",...Object.values(BURSAS_REGION)];
const _bloqueClase=(k,art)=>{
  const [,...l]=COMP_CLASE[k],ln=l.map(t=>{const i=t.indexOf(":");return i>0&&i<16?`<b>${t.slice(0,i+1)}</b>${t.slice(i+1)}`:t});
  if(k==="bursas")ln.push(BURSAS_REGION[art]?`<b>${BURSAS_REGION[art].split(":")[0]}:</b>${BURSAS_REGION[art].split(":")[1]}`:BURSAS_TODAS.map(t=>t.replace(/^([^:]+:)/,"<b>$1</b>")).join("<br>"));
  return ln.join("<br>");
};
/* Devuelve el HTML de la información de clase para un componente, o null si no corresponde */
function infoComp(nombre,art){
  const n=nombre.toLowerCase();let k=[];
  if(/interósea/.test(n))k=["interosea"];
  else if(/disco intervertebral/.test(n))k=["disco"];
  else if(/menisco/.test(n))k=["menisco"];
  else if(/rodete|labrum/.test(n))k=["rodete"];
  else if(/^bursa|bursas$/.test(n)||/^bolsa/.test(n))k=["bursas"];
  else if(/retináculo/.test(n))k=["retinaculos"];
  else if(/membrana y líquido sinovial/.test(n))k=["sinovial","liquido"];
  else if(/líquido sinovial/.test(n))k=["liquido"];
  else if(/cápsula|membrana sinovial/.test(n))k=["sinovial"];
  else if(/^ligamento/.test(n))k=["ligamentos"];
  else if(/cartílago|platillos/.test(n))k=["cartilago"];
  else return null;
  let h=k.map(x=>k.length>1?`<b>${COMP_CLASE[x][0]}</b><br>`+_bloqueClase(x,art):_bloqueClase(x,art)).join("<br>");
  if(/bursas$/.test(n)&&k[0]!=="bursas")h+="<br>"+_bloqueClase("bursas",art);
  return h;
}
/* Componentes con texto mixto: se conserva la descripción propia y se añade la información de clase */
function infoCompTotal(nombre,desc,art){
  const n=nombre.toLowerCase();
  if(/tendón calcáneo|ligamento patelar y bursas/.test(n))return `${desc}<br>`+_bloqueClase("bursas",art);
  return infoComp(nombre,art)||desc;
}
