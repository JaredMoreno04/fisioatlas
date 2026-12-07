/* ===== Movimientos articulares, músculos que los realizan y ejercicios (modelo muscular) ===== */
const EJE={x:[1,0,0],y:[0,1,0],z:[0,0,1],brazo:[-.219,.975,.006],antebrazo:[-.119,.992,-.092]};
/* Regiones que se mueven con cada articulación (lado izquierdo; el derecho se refleja solo).
   R = [dirección x,y,z, centro, ancho] de rampas suaves que reparten el giro entre las dos partes. */
const PRE={
  hombro:{no:["dorsal","serrato","trapecio","redondo","cuadriceps","gemelos","gluteomayor","gluteomedio","iliopsoas","isquios","oblicuo","peroneos","sartorio","tfl","~Fascia del tronco","~Fascia del cuello","~Fascia de la cabeza","~Fascia de la pierna","~Pie","~Retináculo del tobillo"],P:[17.4,138,-1],R:[[1,0,0,14.6,4]]},
  codo:{P:[24.3,107.3,-1.2],R:[[0,-1,0,-107.3,6],[1,0,0,20,4]]},
  antebrazo:{P:[24.3,107.3,-1.2],R:[[0,-1,0,-98,16],[1,0,0,20,4]]},
  muneca:{P:[27.4,81.4,1.2],R:[[0,-1,0,-81.4,3],[1,0,0,20,4]]},
  cadera:{P:[10.6,91.8,.8],R:[[0,-1,0,-91.8,7],[1,0,0,.5,2]]},
  rodilla:{P:[9.9,46.6,.4],R:[[0,-1,0,-46.6,6],[1,0,0,2,4]]},
  tobillo:{P:[9.8,6.8,.4],R:[[0,-1,0,-6.8,3],[1,0,0,2,4]]},
  columna:{P:[0,100,-3],R:[[0,1,0,100,14]],sim:false},
  cuello:{P:[0,148,-3],R:[[0,1,0,148,6]],sim:false},
  mandibula:{P:[0,157,.5],R:[[0,-1,0,-157.3,2.5],[0,0,1,-2,3],[0,1,0,149.5,2]],sim:false}
};
const VISTA_ART={atm:[0,157,3,9],hombro:[14,126,0,30],codo:[22,108,0,28],muneca:[26,90,0,20],columna:[0,118,0,40],cervical:[0,150,0,16],cadera:[10,80,0,38],rodilla:[10,55,0,34],tobillo:[10,16,4,20],cara:[0,162,4,12]};
const LAT=-Math.PI/2, FR=0, TRES=-.75;
/* ops: [articulación, eje, ángulo inicial, ángulo final] (grados). Se ordenan de la parte distal a la proximal. */
const MOVS=[
 /* ---- Hombro ---- */
 {id:"hom_flex",art:"hombro",es:"Flexión",vw:LAT,ops:[["hombro","x",0,-150]],musc:["deltoides","pectoral","biceps","serrato"],
  ej:["Elevación frontal con mancuernas","3 × 12","De pie, sostén una mancuerna por delante de los muslos y elévala con el codo casi extendido hasta la altura de los hombros; baja en 3 segundos."]},
 {id:"hom_ext",art:"hombro",es:"Extensión",vw:LAT,ops:[["hombro","x",0,40]],musc:["dorsal","redondo","triceps","deltoides"],
  ej:["Extensión de hombro con banda elástica","3 × 15","Ancla la banda al frente a la altura del pecho y lleva los brazos hacia atrás con los codos rectos, apretando los omóplatos al final."]},
 {id:"hom_abd",art:"hombro",es:"Abducción",vw:FR,ops:[["hombro","z",0,130]],musc:["deltoides","infraespinoso","trapecio","serrato"],
  ej:["Elevación lateral con mancuernas","3 × 12","Con los codos ligeramente flexionados, separa los brazos hasta la altura de los hombros y baja despacio sin balancear el tronco."]},
 {id:"hom_add",art:"hombro",es:"Aducción",vw:FR,ops:[["hombro","z",90,0]],musc:["pectoral","dorsal","redondo"],
  ej:["Aducción con polea o banda","3 × 15","Con la banda anclada por encima del hombro, baja el brazo recto hasta pegarlo al costado, sosteniendo 2 segundos."]},
 {id:"hom_rotext",art:"hombro",es:"Rotación externa",vw:FR,ops:[["codo","x",-90,-90],["hombro","brazo",0,70]],musc:["infraespinoso","deltoides"],
  ej:["Rotación externa con banda","3 × 15","Codo a 90° pegado a la cadera (con una toalla enrollada), gira el antebrazo hacia afuera contra la banda y regresa lento."]},
 {id:"hom_rotint",art:"hombro",es:"Rotación interna",vw:FR,ops:[["codo","x",-90,-90],["hombro","brazo",0,-60]],musc:["pectoral","dorsal","redondo"],
  ej:["Rotación interna con banda","3 × 15","Codo a 90° pegado a la cadera, lleva la mano hacia el abdomen contra la banda, sin separar el codo."]},
 {id:"hom_empuje",art:"hombro",es:"Aducción horizontal (empuje de pecho)",vw:LAT,ops:[["codo","x",-115,-8],["hombro","x",-88,-88]],musc:["pectoral","deltoides","serrato","triceps"],
  ej:["Press de pecho / flexiones de brazos","3 × 10","Con los brazos al frente a la altura del pecho, empuja hacia adelante hasta extender los codos y regresa en 3 segundos. Se mueven hombros y codos."]},
 {id:"hom_jalon",art:"hombro",es:"Tracción hacia abajo (jalón)",vw:FR,ops:[["codo","x",-4,-95],["hombro","z",165,70]],musc:["dorsal","redondo","biceps","infraespinoso"],
  ej:["Jalón al pecho","3 × 12","Agarra la barra con los brazos arriba y tira hacia el pecho llevando los codos hacia abajo y atrás; sube controlando."]},
 /* ---- Codo ---- */
 {id:"cod_flex",art:"codo",es:"Flexión",vw:LAT,ops:[["codo","x",0,-140]],musc:["biceps","braquial","braquiorradial"],
  ej:["Curl de bíceps con mancuerna","3 × 12","De pie, con el codo pegado al costado y la palma al frente, flexiona el codo hasta llevar la mano al hombro y baja en 3 segundos."]},
 {id:"cod_ext",art:"codo",es:"Extensión",vw:LAT,ops:[["codo","x",-140,0]],musc:["triceps"],
  ej:["Extensión de tríceps sobre la cabeza","3 × 12","Con una mancuerna sostenida con ambas manos detrás de la cabeza, extiende los codos hacia el techo y baja despacio."],
  ejops:[["codo","x",-125,-4],["hombro","x",-168,-168]]},
 {id:"cod_pron",art:"codo",es:"Pronación",vw:TRES,ops:[["antebrazo","antebrazo",0,-85],["codo","x",-90,-90]],musc:["flexores","braquiorradial"],
  ej:["Pronación con martillo o mancuerna","3 × 15","Codo a 90° apoyado en el muslo, sostén un martillo por el extremo y gira la palma hacia abajo despacio; regresa controlando."]},
 {id:"cod_sup",art:"codo",es:"Supinación",vw:TRES,ops:[["antebrazo","antebrazo",-85,0],["codo","x",-90,-90]],musc:["biceps","extensores"],
  ej:["Supinación con martillo o mancuerna","3 × 15","Codo a 90° apoyado en el muslo, empieza con la palma hacia abajo y gira hacia arriba (como sosteniendo sopa) lentamente."]},
 /* ---- Muñeca y mano ---- */
 {id:"mun_flex",art:"muneca",es:"Flexión",vw:LAT,ops:[["muneca","x",0,-75]],musc:["flexores","palma"],
  ej:["Curl de muñeca (palma arriba)","3 × 15","Antebrazo apoyado en una mesa con la mano libre, sostén una pesa ligera y flexiona la muñeca hacia ti; baja lento."]},
 {id:"mun_ext",art:"muneca",es:"Extensión",vw:LAT,ops:[["muneca","x",0,65]],musc:["extensores"],
  ej:["Extensión de muñeca (palma abajo)","3 × 15","Antebrazo apoyado y palma hacia abajo, levanta la mano llevando el dorso hacia ti con una pesa ligera."]},
 {id:"mun_rad",art:"muneca",es:"Desviación radial",vw:FR,ops:[["muneca","z",0,25]],musc:["extensores","flexores"],
  ej:["Desviación radial con martillo","3 × 15","Sostén un martillo por el extremo con el antebrazo apoyado de canto y sube la cabeza hacia el techo moviendo solo la muñeca."]},
 {id:"mun_cub",art:"muneca",es:"Desviación cubital",vw:FR,ops:[["muneca","z",0,-35]],musc:["extensores","flexores"],
  ej:["Desviación cubital con martillo","3 × 15","Con el antebrazo apoyado de canto, baja la cabeza del martillo hacia el suelo moviendo solo la muñeca."]},
 {id:"mun_tenar",art:"muneca",es:"Oposición del pulgar",fijo:true,musc:["tenar"]},
 {id:"mun_hipo",art:"muneca",es:"Abducción del meñique",fijo:true,musc:["hipotenar"]},
 {id:"mun_inter",art:"muneca",es:"Abrir y cerrar los dedos",fijo:true,musc:["interoseos"]},
 /* ---- Columna (tronco) ---- */
 {id:"col_flex",art:"columna",es:"Flexión del tronco",vw:LAT,ops:[["columna","x",0,45]],musc:["recto","oblicuo","iliopsoas"],
  ej:["Abdominales tipo crunch","3 × 15","Acostada con las rodillas flexionadas, eleva los hombros del suelo llevando las costillas hacia la pelvis; baja sin relajar el abdomen."]},
 {id:"col_ext",art:"columna",es:"Extensión del tronco",vw:LAT,ops:[["columna","x",0,-30]],musc:["erector"],
  ej:["Extensión lumbar (superman)","3 × 12","Boca abajo, eleva el pecho y los brazos del suelo sin forzar el cuello; sostén 2 segundos y baja."]},
 {id:"col_incl",art:"columna",es:"Inclinación lateral",vw:FR,ops:[["columna","z",-30,30]],musc:["oblicuo","erector","recto"],
  ej:["Inclinación lateral con mancuerna","3 × 12 por lado","De pie con una mancuerna en una mano, inclina el tronco hacia ese lado y regresa usando el oblicuo del lado contrario."]},
 {id:"col_rot",art:"columna",es:"Rotación del tronco",vw:FR,ops:[["columna","y",-40,40]],musc:["oblicuo","erector","dorsal"],
  ej:["Rotación de tronco con banda","3 × 12 por lado","De pie, sujeta la banda anclada a un costado y gira el tronco llevando las manos al lado contrario, con la pelvis estable."]},
 /* ---- Cuello ---- */
 {id:"cue_flex",art:"cervical",es:"Flexión del cuello",vw:LAT,ops:[["cuello","x",0,40]],musc:["ecm","escaleno","esternohioideo"],
  ej:["Flexión cervical isométrica","3 × 10 s","Coloca la mano en la frente y empuja la cabeza hacia ella sin que se mueva; mantén 10 segundos."]},
 {id:"cue_ext",art:"cervical",es:"Extensión del cuello",vw:LAT,ops:[["cuello","x",0,-45]],musc:["trapecio","occipital"],
  ej:["Extensión cervical isométrica","3 × 10 s","Entrelaza las manos detrás de la cabeza y empuja la cabeza hacia atrás contra ellas, sin movimiento, 10 segundos."]},
 {id:"cue_incl",art:"cervical",es:"Inclinación lateral",vw:FR,ops:[["cuello","z",-35,35]],musc:["escaleno","ecm","trapecio"],
  ej:["Inclinación lateral isométrica","3 × 10 s","Apoya la mano en un lado de la cabeza y empuja la oreja hacia el hombro contra la mano, sin movimiento."]},
 {id:"cue_rot",art:"cervical",es:"Rotación del cuello",vw:FR,ops:[["cuello","y",-60,60]],musc:["ecm","escaleno","trapecio"],
  ej:["Rotación cervical isométrica","3 × 10 s","Apoya la mano en la mejilla y gira la cabeza hacia la mano resistiendo con ella, sin mover el cuello."]},
 /* ---- Articulación temporomandibular ---- */
 {id:"atm_abrir",art:"atm",es:"Apertura de la boca",vw:LAT,ops:[["mandibula","x",0,24]],musc:["esternohioideo"],
  ej:["Apertura controlada con resistencia","3 × 10","Coloca el puño bajo el mentón y abre la boca lentamente contra una resistencia suave, sin dolor ni chasquidos."]},
 {id:"atm_cerrar",art:"atm",es:"Cierre de la boca",vw:LAT,ops:[["mandibula","x",24,0]],musc:["masetero","temporal"],
  ej:["Cierre isométrico","3 × 10 s","Con los dedos sobre el masetero, aprieta suavemente los dientes y mantén 10 segundos, sin apretar con fuerza."]},
 /* ---- Cadera ---- */
 {id:"cad_flex",art:"cadera",es:"Flexión",vw:LAT,ops:[["cadera","x",0,-100]],musc:["iliopsoas","sartorio","tfl","cuadriceps"],
  ej:["Elevación de rodilla (marcha en el lugar)","3 × 15","De pie, lleva la rodilla hacia el pecho sin inclinar el tronco y baja con control."],
  ejops:[["rodilla","x",80,80],["cadera","x",0,-90]]},
 {id:"cad_ext",art:"cadera",es:"Extensión",vw:LAT,ops:[["cadera","x",0,35]],musc:["gluteomayor","isquios"],
  ej:["Patada de glúteo con banda","3 × 15","En cuadrupedia o de pie, lleva la pierna hacia atrás con la rodilla recta apretando el glúteo, sin arquear la espalda."]},
 {id:"cad_abd",art:"cadera",es:"Abducción",vw:FR,ops:[["cadera","z",0,45]],musc:["gluteomedio","tfl","sartorio"],
  ej:["Abducción de cadera con banda","3 × 15","De pie con la banda en los tobillos, separa la pierna hacia el lado sin inclinar el tronco y regresa lento."]},
 {id:"cad_add",art:"cadera",es:"Aducción",vw:FR,ops:[["cadera","z",40,0]],musc:["aductores","gracil"],
  ej:["Aducción con banda o polea","3 × 15","Con la pierna separada y la banda anclada, júntala con la otra venciendo la resistencia, sin rotar la pelvis."]},
 {id:"cad_rotext",art:"cadera",es:"Rotación externa",vw:FR,ops:[["cadera","y",0,40]],musc:["gluteomayor","sartorio"],
  ej:["Almeja (clamshell) con banda","3 × 15","De lado con las rodillas dobladas y la banda sobre ellas, abre la rodilla de arriba sin mover la pelvis."]},
 {id:"cad_rotint",art:"cadera",es:"Rotación interna",vw:FR,ops:[["cadera","y",0,-35]],musc:["gluteomedio","tfl","aductores"],
  ej:["Rotación interna sentada con banda","3 × 15","Sentada con la banda en el tobillo, lleva el pie hacia afuera para rotar el muslo hacia adentro, de forma lenta."]},
 /* ---- Rodilla ---- */
 {id:"rod_flex",art:"rodilla",es:"Flexión",vw:LAT,ops:[["rodilla","x",0,130]],musc:["isquios","gemelos","sartorio","gracil"],
  ej:["Curl femoral de pie","3 × 12","De pie, lleva el talón hacia el glúteo sin mover el muslo; sostén 1 segundo y baja despacio."]},
 {id:"rod_ext",art:"rodilla",es:"Extensión",vw:LAT,ops:[["rodilla","x",90,0],["cadera","x",-90,-90]],musc:["cuadriceps"],
  ej:["Extensión de rodilla sentada","3 × 12","Sentada con la espalda apoyada, estira la rodilla hasta alinear la pierna, aprieta el muslo 2 segundos y baja lento."]},
 /* ---- Tobillo y pie ---- */
 {id:"tob_dorsi",art:"tobillo",es:"Dorsiflexión",vw:LAT,ops:[["tobillo","x",0,-25]],musc:["tibial","extdedos","ext_corto"],
  ej:["Elevación de puntas de los pies","3 × 15","De pie con la espalda apoyada en la pared, levanta la punta de los pies manteniendo los talones en el suelo."]},
 {id:"tob_plant",art:"tobillo",es:"Flexión plantar",vw:LAT,ops:[["tobillo","x",0,45]],musc:["gemelos","soleo","peroneos"],
  ej:["Elevación de talones","3 × 15","De pie, sube sobre las puntas de los pies lo más alto posible, sostén 1 segundo y baja controlando."]},
 {id:"tob_inv",art:"tobillo",es:"Inversión",vw:FR,ops:[["tobillo","z",0,-25]],musc:["tibial"],
  ej:["Inversión del pie con banda","3 × 15","Sentada con la banda en el antepié, gira la planta del pie hacia adentro y regresa lentamente."]},
 {id:"tob_ever",art:"tobillo",es:"Eversión",vw:FR,ops:[["tobillo","z",0,22]],musc:["peroneos","extdedos"],
  ej:["Eversión del pie con banda","3 × 15","Sentada con la banda en el antepié, gira la planta del pie hacia afuera y regresa lentamente."]},
 {id:"tob_gordo",art:"tobillo",es:"Abducción del dedo gordo",fijo:true,musc:["abd_hallux"]},
 {id:"tob_quinto",art:"tobillo",es:"Abducción del dedo pequeño",fijo:true,musc:["abd_quinto"]},
 {id:"tob_dedos",art:"tobillo",es:"Extensión de los dedos del pie",fijo:true,musc:["ext_corto"]},
 {id:"tob_inter",art:"tobillo",es:"Abrir los dedos del pie",fijo:true,musc:["interoseos_pie"]},
 /* ---- Cara (expresión; sin articulación) ---- */
 ...[["frontal","Elevar las cejas"],["orbicular","Cerrar los ojos con fuerza"],["procero","Fruncir el entrecejo"],["nasal","Dilatar las fosas nasales"],
  ["elevador","Elevar el labio superior"],["cigomatico","Sonreír (elevar la comisura)"],["cigomaticomenor","Mostrar los dientes superiores"],
  ["orbboca","Fruncir los labios (beso)"],["buccinador","Inflar las mejillas"],["risorio","Retraer la comisura de la boca"],
  ["depresorangulo","Bajar la comisura de la boca"],["depresorlabio","Bajar el labio inferior"],["mentoniano","Elevar el mentón"]]
  .map(([m,n])=>({id:"cara_"+m,art:"cara",es:n,fijo:true,musc:[m]}))
];
const MOV_ID=Object.fromEntries(MOVS.map(m=>[m.id,m]));
const MOV_POR_MUSC={};MOVS.forEach(m=>m.musc.forEach(k=>(MOV_POR_MUSC[k]=MOV_POR_MUSC[k]||[]).push(m.id)));
const MOV_POR_ART={};MOVS.forEach(m=>(MOV_POR_ART[m.art]=MOV_POR_ART[m.art]||[]).push(m.id));
const suave=x=>x*x*(3-2*x);
const ritmo=t=>{const u=(t%4.4)/4.4;return u<.34?suave(u/.34):u<.48?1:u<.82?1-suave((u-.48)/.34):0};
/* Devuelve la pose del cuerpo (ambos lados) para un instante s ∈ [0,1] */
function poseDe(ops,s){
  const out=[];
  ops.forEach(([k,e,a0,a1])=>{const P=PRE[k],ax=Array.isArray(e)?e:EJE[e],ang=(a0+(a1-a0)*s)*Math.PI/180;
    out.push({P:P.P,A:ax,R:P.R,ang,no:P.no});
    if(P.sim!==false)out.push({P:[-P.P[0],P.P[1],P.P[2]],A:[ax[0],-ax[1],-ax[2]],R:P.R.map(r=>[-r[0],r[1],r[2],r[3],r[4]]),ang,no:P.no})});
  return out;
}
