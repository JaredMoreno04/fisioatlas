/* ===== REPAROS ÓSEOS SOBRE EL HUESO =====
   Cada reparo se coloca buscando, dentro de una zona del hueso, el punto que sobresale más en una dirección.
   [tipo, nombre específico, dirección [x,y,z], ventana [x0,x1,y0,y1,z0,z1] (fracciones 0–1 de la caja del hueso)]
   Se escribe para el lado izquierdo (x+ = lateral) y se refleja solo si el hueso es derecho.
   tipo debe coincidir con un reparo de js/fichas.js (de ahí sale "para qué sirve"). */
const T=(...a)=>a;
const REP={
  "Hueso frontal":[T("Foramen","Foramen supraorbitario",[.5,-.6,1],[.55,.8,0,.25,.6,1]),T("Cresta","Arco superciliar",[.3,.2,1],[.5,.75,.15,.35,.7,1]),T("Fosa","Fosa temporal (cara lateral)",[1,0,.2],[.9,1,.2,.7,0,.7]),T("Foramen","Foramen supraorbitario",[-.5,-.6,1],[.2,.45,0,.25,.6,1])],
  "Hueso parietal":[T("Cresta","Línea temporal superior",[1,.4,0],[.8,1,.25,.6,.3,.8]),T("Foramen","Foramen parietal",[.2,1,-.5],[0,.4,.8,1,0,.3])],
  "Hueso temporal":[T("Meato","Meato acústico externo",[1,-.2,0],[.85,1,.25,.5,.5,.8]),T("Fosa","Fosa mandibular",[.6,-1,.3],[.6,1,0,.3,.7,1]),T("Conducto","Conducto carotídeo / foramen estilomastoideo",[-.2,-1,-.3],[0,.6,0,.2,.2,.7]),T("Cresta","Cresta supramastoidea",[1,.5,-.6],[.8,1,.4,.7,0,.3])],
  "Hueso occipital":[T("Foramen","Foramen magno",[0,-1,.2],[.4,.6,0,.15,.5,1]),T("Cóndilo","Cóndilo occipital",[.5,-1,.4],[.55,.7,0,.15,.6,1]),T("Cresta","Protuberancia y cresta occipital externa",[0,0,-1],[.4,.6,.2,.6,0,.2]),T("Fosa","Fosa cerebelosa",[0,.2,-1],[.2,.4,.1,.35,0,.3])],
  "Esfenoides":[T("Fisura","Fisura orbitaria superior",[.5,.3,1],[.65,.85,.5,1,.6,1]),T("Fosa","Silla turca (fosa hipofisaria)",[0,1,0],[.4,.6,.5,1,.2,.7]),T("Foramen","Foramen redondo y oval",[.6,-1,0],[.65,.85,0,.3,.2,.7]),T("Conducto","Conducto óptico",[.3,.4,1],[.55,.7,.6,1,.7,1])],
  "Etmoides":[T("Cresta","Crista galli",[0,1,0],[.3,.7,.7,1,.2,.6]),T("Foramen","Lámina cribosa (forámenes olfatorios)",[.3,1,.1],[.6,1,.6,1,.4,.9]),T("Fosa","Fosa olfatoria",[.7,.5,.8],[.6,1,.5,.9,.4,1])],
  "Hueso nasal":[T("Línea","Sutura internasal",[-1,0,.5],[0,.3,0,1,0,1]),T("Fosa","Surco etmoidal",[-.6,-.5,-1],[0,.6,0,.6,0,.4])],
  "Maxilar":[T("Apófisis","Apófisis frontal",[.2,1,.6],[0,.4,.8,1,.7,1]),T("Apófisis","Apófisis cigomática",[1,.3,.3],[.8,1,.4,.8,.5,.9]),T("Apófisis","Apófisis alveolar",[0,-1,.8],[.3,.7,0,.2,.7,1]),T("Fosa","Fosa canina",[.5,0,1],[.5,.8,.3,.5,.8,1]),T("Apófisis","Apófisis palatina",[-1,-.5,-.2],[0,.3,0,.3,.3,.6])],
  "Hueso cigomático":[T("Apófisis","Apófisis temporal",[1,0,-1],[.6,1,.2,.7,0,.4]),T("Apófisis","Apófisis frontal",[.2,1,0],[.6,1,.8,1,0,1]),T("Línea","Margen orbitario",[-.5,.2,1],[0,.4,.3,.8,.7,1])],
  "Mandíbula":[T("Cóndilo","Cóndilo mandibular",[1,1,-.5],[.8,1,.8,1,0,.3]),T("Apófisis","Apófisis coronoides",[.7,1,.5],[.8,1,.8,1,.25,.6]),T("Línea","Línea oblicua",[1,0,.3],[.8,1,.2,.6,.3,.6]),T("Fosa","Fosa digástrica",[0,-1,.5],[.4,.6,0,.2,.7,1])],
  "Hueso lagrimal":[T("Fosa","Fosa del saco lagrimal",[1,0,.3],[0,1,0,1,0,1]),T("Línea","Cresta lagrimal posterior",[.5,0,-1],[0,1,0,1,0,.4])],
  "Hueso palatino":[T("Apófisis","Apófisis piramidal",[1,-1,-1],[.5,1,0,.5,0,.5]),T("Línea","Cresta palatina",[-.3,-1,.5],[0,.5,0,.3,.4,1])],
  "Cornete nasal inferior":[T("Apófisis","Apófisis maxilar",[1,0,0],[.6,1,0,1,0,1]),T("Línea","Cresta del cornete",[-1,.2,0],[0,.4,0,1,0,1])],
  "Vómer":[T("Línea","Surco nasopalatino",[0,1,.6],[0,1,.7,1,.4,1]),T("Apófisis","Ala del vómer",[0,.5,-1],[0,1,.5,1,0,.3])],
  "Escápula":[T("Espina","Espina de la escápula",[0,.3,-1],[.3,.7,.6,.85,0,.3]),T("Apófisis","Acromion",[1,.5,0],[.8,1,.8,1,.3,1]),T("Apófisis","Apófisis coracoides",[.5,0,1],[.7,1,.7,1,.7,1]),T("Fosa","Fosa supraespinosa",[-.2,1,-.8],[.2,.6,.85,1,0,.4]),T("Fosa","Fosa infraespinosa",[0,-.3,-1],[.2,.7,.1,.5,0,.25]),T("Fosa","Cavidad glenoidea",[1,0,.4],[.85,1,.5,.75,.5,1])],
  "Húmero":[T("Cabeza","Cabeza del húmero",[-.7,1,-.3],[0,.7,.85,1,0,1]),T("Tubérculo","Tubérculo mayor",[1,.7,0],[.4,1,.8,1,0,1]),T("Surco","Surco intertubercular",[0,0,1],[0,1,.75,.92,.7,1]),T("Tuberosidad","Tuberosidad deltoidea",[1,0,0],[0,1,.4,.7,0,1]),T("Epicóndilo","Epicóndilo lateral",[1,-.3,0],[0,1,0,.12,0,1]),T("Epicóndilo","Epicóndilo medial (epitróclea)",[-1,-.3,0],[0,1,0,.12,0,1])],
  "Radio":[T("Cabeza","Cabeza del radio",[-.5,1,0],[0,1,.9,1,0,1]),T("Tuberosidad","Tuberosidad radial",[-1,0,.6],[0,1,.7,.88,0,1]),T("Surco","Surco de los tendones extensores",[0,-.2,-1],[0,1,0,.12,0,1])],
  "Ilion":[T("Cresta","Cresta ilíaca",[.4,1,0],[0,1,.85,1,0,1]),T("Espina","Espina ilíaca anterosuperior",[.3,.5,1],[0,1,.5,1,.8,1]),T("Espina","Espina ilíaca posterosuperior",[-.3,.5,-1],[0,1,.5,1,0,.2]),T("Foramen","Escotadura ciática mayor",[0,-.5,-1],[0,.6,0,.4,0,.3])],
  "Isquion":[T("Tuberosidad","Tuberosidad isquiática",[.3,-1,-.5],[0,1,0,.3,0,1]),T("Espina","Espina isquiática",[-.5,.3,-1],[0,1,.5,1,0,.3]),T("Foramen","Foramen obturador (borde)",[-.3,0,1],[0,1,.4,.9,.6,1])],
  "Pubis":[T("Foramen","Foramen obturador",[.3,-1,.2],[.5,.9,0,1,0,1]),T("Cresta","Cresta púbica",[-.5,1,1],[0,.3,.7,1,0,1]),T("Espina","Tubérculo púbico (espina)",[-.3,1,1],[.2,.4,.8,1,0,1])],
  "Fémur":[T("Cabeza","Cabeza del fémur",[-1,.6,.3],[0,.5,.8,1,0,1]),T("Línea","Línea áspera",[0,0,-1],[0,1,.3,.7,0,1]),T("Epicóndilo","Epicóndilo lateral",[1,-.2,0],[0,1,0,.15,0,1]),T("Epicóndilo","Epicóndilo medial",[-1,-.2,0],[0,1,0,.15,0,1]),T("Cóndilo","Cóndilo medial",[-.4,-1,-.8],[0,.55,0,.15,0,1]),T("Cóndilo","Cóndilo lateral",[.4,-1,-.8],[.4,1,0,.15,0,1])],
  "Tibia":[T("Cóndilo","Cóndilo medial",[-1,.5,0],[0,1,.85,1,0,1]),T("Cóndilo","Cóndilo lateral",[1,.5,0],[0,1,.85,1,0,1]),T("Espina","Eminencia intercondílea (espina tibial)",[0,1,0],[.3,.7,.9,1,.3,.7]),T("Tubérculo","Tubérculo de Gerdy",[1,0,.5],[0,1,.82,1,0,1]),T("Tuberosidad","Tuberosidad tibial",[0,-.2,1],[0,1,.78,.93,0,1]),T("Cresta","Cresta anterior",[0,0,1],[0,1,.3,.65,0,1]),T("Línea","Línea del sóleo",[0,0,-1],[0,1,.65,.82,0,1])]
};
/* Columna, costillas: se marcan en vértebras y costillas representativas */
const REP_VERT={
  cervical:[T("Espina","Apófisis espinosa bífida",[0,-.2,-1],[0,1,0,1,0,1]),T("Apófisis","Apófisis transversa",[1,0,0],[0,1,0,1,0,1]),T("Foramen","Foramen vertebral",null,[.5,.5,.55]),T("Faceta","Faceta articular superior",[.7,1,-.3],[.6,1,.6,1,0,1])],
  toracica:[T("Faceta","Faceta costal",[1,.3,.6],[.7,1,0,1,.5,1]),T("Apófisis","Apófisis transversa",[1,0,-.6],[0,1,0,1,0,.6]),T("Espina","Apófisis espinosa",[0,-.6,-1],[0,1,0,1,0,1])],
  lumbar:[T("Foramen","Foramen vertebral",null,[.5,.5,.55]),T("Apófisis","Apófisis mamilar",[.8,1,-.4],[.5,1,.7,1,0,1]),T("Surco","Escotadura vertebral inferior",[.7,-1,-.4],[.4,.8,0,.3,0,1])],
  sacro:[T("Foramen","Forámenes sacros",[.5,0,1],[0,1,.3,.6,.5,1]),T("Faceta","Superficie auricular",[1,0,0],[.7,1,.6,1,0,1]),T("Espina","Cresta sacra media",[0,0,-1],[.3,.7,.3,.7,0,.3])],
  coccix:[T("Apófisis","Cuerno del cóccix",[1,1,0],[0,1,.7,1,0,1])]
};
const REP_COSTILLA=[T("Cabeza","Cabeza de la costilla",[-.6,0,-1],[0,.2,0,1,0,.25]),T("Faceta","Faceta articular del tubérculo",[.4,0,-1],[.2,.4,0,1,0,.25])];

/* Busca el punto más saliente en una dirección dentro de una ventana; devuelve posición y normal */
function buscarVertice(p,d,w,c){
  const g=p.geo,mn=p.min,mx=p.max,cx=(mn[0]+mx[0])/2,lado=Math.abs(cx)<1.2?1:Math.sign(cx);
  const fx=lado<0&&w?[1-w[1],1-w[0]]:w?[w[0],w[1]]:[0,1];
  const dd=d?[d[0]*lado,d[1],d[2]]:null;
  const fr=(v,k)=>(v-mn[k])/((mx[k]-mn[k])||1);
  let mejor=-1,mejorV=-1e9;
  const fc=c?[lado<0?1-c[0]:c[0],c[1],c[2]]:null;
  for(let i=0;i<g.pos.length;i++){
    const q=g.pos[i];
    if(fc){const a=[0,1,2].map(k=>mn[k]+(mx[k]-mn[k])*fc[k]),v=-Math.hypot(q[0]-a[0],q[1]-a[1],q[2]-a[2]);if(v>mejorV){mejorV=v;mejor=i}continue}
    if(w){const a=fr(q[0],0),b=fr(q[1],1),e=fr(q[2],2);if(a<fx[0]||a>fx[1]||b<w[2]||b>w[3]||e<w[4]||e>w[5])continue}
    const v=q[0]*dd[0]+q[1]*dd[1]+q[2]*dd[2];if(v>mejorV){mejorV=v;mejor=i}
  }
  if(mejor<0&&d)return buscarVertice(p,d,null,null); // ventana vacía: sin restricción
  return mejor<0?null:{pos:g.pos[mejor],nor:g.nor[mejor]};
}
const baseNombre=n=>(n||"").replace(/,? ?\(?(izquierd|derech)\w*\)?/g,"").trim();
/* Marcadores de reparos para un conjunto de piezas desprendidas (ids) */
function reparosDe(partes,ids){
  const sel=partes.filter(p=>ids.has(p.id)),res=[];
  const poner=(p,esp)=>esp.forEach(([tipo,nom,d,w])=>{
    const r=d?buscarVertice(p,d,w):buscarVertice(p,null,null,w);
    if(r&&!res.some(x=>x.nom===nom&&x.id===p.id))res.push({tipo,nom,pos:r.pos,nor:r.nor,id:p.id});
  });
  const f=sel[0]?.ficha;
  if(f==="columna"){
    const hueso=partes.filter(p=>p.ficha==="columna"&&p.tipo==="hueso");
    const por=(re)=>hueso.find(p=>re.test(p.es));
    [[/C5$/,"cervical"],[/T6$/,"toracica"],[/L3$/,"lumbar"],[/^Sacro/,"sacro"],[/^Cóccix/,"coccix"]].forEach(([re,k])=>{const p=por(re);if(p)poner(p,REP_VERT[k])});
  }else if(f==="costillas"){
    const n={ "Costillas verdaderas":4,"Costillas falsas":9,"Costillas flotantes":11 }[sel[0].gf];
    const costilla=partes.find(p=>p.clave==="costilla"&&p.tipo==="hueso"&&new RegExp("^"+n+"\\.ª.*izquierda").test(p.es));
    if(costilla)poner(costilla,REP_COSTILLA);
  }else sel.forEach(p=>{if(p.tipo==="hueso"&&REP[baseNombre(p.gf)])poner(p,REP[baseNombre(p.gf)])});
  return res.map((r,i)=>({...r,n:i+1}));
}
