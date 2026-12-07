/* ===== Movimientos articulares, músculos que los realizan y ejercicios (modelo muscular) ===== */
const EJE={x:[1,0,0],y:[0,1,0],z:[0,0,1],brazo:[-.219,.975,.006],antebrazo:[-.119,.992,-.092]};
/* Grupos de partes que se mueven con cada articulación (el lado derecho se refleja solo).
   "~Texto" = partes cuyo nombre empieza con ese texto (fascias, manos…). */
const G_MANO=["palma","tenar","hipotenar","interoseos","~Mano","~Retináculo de la muñeca"];
const G_ANT=["flexores","extensores","braquiorradial",...G_MANO];
const G_BRAZO=["biceps","triceps","braquial","deltoides","infraespinoso","~Fascia del brazo",...G_ANT];
const G_PIE=["abd_hallux","abd_quinto","ext_corto","interoseos_pie","gemelos","soleo","tibial","peroneos","extdedos","~Pie","~Retináculo del tobillo","~Fascia de la pierna"];
const G_PIERNA=[...G_PIE,"cuadriceps","isquios","aductores","gracil","sartorio","tfl"];
const G_CADERA=[...G_PIERNA,"gluteomayor","gluteomedio","iliopsoas"];
const PRE={
  hombro:{P:[17.4,138,-1],R:[[1,0,0,14.6,4]],m:{solo:[...G_BRAZO]}},
  codo:{P:[24.3,107.3,-1.2],R:[[0,-1,0,-107.3,9],[1,0,0,20,4]],m:{solo:["biceps","triceps","braquial",...G_ANT,"~Fascia del brazo"]}},
  antebrazo:{P:[24.3,107.3,-1.2],R:[[0,-1,0,-98,16],[1,0,0,20,4]],m:{solo:["biceps","braquial",...G_ANT,"~Fascia del brazo"]}},
  muneca:{P:[27.4,81.4,1.2],R:[[0,-1,0,-81.4,4],[1,0,0,20,4]],m:{solo:["flexores","extensores",...G_MANO]}},
  cadera:{P:[10.6,91.8,.8],R:[[0,-1,0,-91.8,9],[1,0,0,.5,2]],m:{solo:G_CADERA}},
  rodilla:{P:[9.9,46.6,.4],R:[[0,-1,0,-46.6,8],[1,0,0,2,4]],m:{solo:G_PIERNA}},
  tobillo:{P:[9.8,6.8,.4],R:[[0,-1,0,-6.8,3],[1,0,0,2,4]],m:{solo:G_PIE}},
  columna:{P:[0,100,-3],R:[[0,1,0,100,14]],sim:false,m:{no:G_PIERNA,full:G_BRAZO}},
  tronco:{P:[0,94,-2],R:[[0,1,0,94,12]],sim:false,m:{no:G_PIERNA,full:G_BRAZO}},
  cuello:{P:[0,148,-3],R:[[0,1,0,148,6]],sim:false,m:{no:[...G_BRAZO,...G_CADERA]}},
  mandibula:{P:[0,157,.5],R:[[0,-1,0,-157.3,2.5],[0,0,1,-2,3],[0,1,0,149.5,2]],sim:false}
};
const VISTA_ART={atm:[0,157,3,9],hombro:[14,126,0,30],codo:[22,108,0,28],muneca:[26,90,0,20],columna:[0,118,0,40],cervical:[0,150,0,16],cadera:[10,80,0,38],rodilla:[10,55,0,34],tobillo:[10,16,4,20],cara:[0,162,4,12]};
const LAT=-Math.PI/2, FR=0, TRES=-.75;
const FEM=[0,-.707,.707];   /* eje del fémur con la cadera flexionada 45° */

/* L: lista del movimiento, "Nombre|clave" (clave = parte del modelo que se resalta; vacío = músculo profundo sin parte propia).
   ops: [articulación, eje, ángulo inicial, ángulo final, lado opcional "i"/"d"] en grados.
   ej: {n nombre, d dosis, p postura, x ejecución, e errores a evitar}; ejops/glob/props/vista = animación del ejercicio. */
const MB=["mancuernas"];
const MOVS=[
 /* ---------------- CUELLO ---------------- */
 {id:"cue_flex",art:"cervical",es:"Flexión",vw:LAT,ops:[["cuello","x",0,40]],
  L:["Escalenos anterior, medio y posterior (izquierdo y derecho)|escaleno","Esternocleidomastoideo (ambos)|ecm","Largo del cuello y cabeza (izquierdo y derecho)|"],
  ej:{n:"Elevación de cabeza boca arriba",d:"3 × 10 con pausa de 3 s",p:"Acuéstate boca arriba en el banco con la cabeza fuera del borde, mirada al techo y rodillas dobladas.",x:"Mete la barbilla como si hicieras papada y despega la cabeza llevando el mentón al pecho. Sostén 3 s y baja lento.",e:"No eleves los hombros ni empujes con la mandíbula; el movimiento es pequeño y controlado."},
  ejops:[["cuello","x",0,38]],glob:{t:"sup",h:40},props:[["caja",{c:[0,36,-80],s:[34,8,150],col:[.18,.22,.3],fijo:1}]],vista:{c:[0,45,-85],r:105,vw:LAT}},
 {id:"cue_ext",art:"cervical",es:"Extensión",vw:LAT,ops:[["cuello","x",0,-45]],
  L:["Trapecio|trapecio","Esplenio (ambos)|","Semiespinosos (ambos)|"],
  ej:{n:"Extensión de cuello boca abajo",d:"3 × 10 con pausa de 3 s",p:"Boca abajo en el banco con la cabeza fuera del borde y los brazos a los lados, frente mirando al suelo.",x:"Sube la cabeza hasta alinearla con el tronco, sostén 3 s y baja despacio.",e:"No hiperextiendas el cuello mirando al frente; sube solo hasta la línea del tronco."},
  ejops:[["cuello","x",0,-40]],glob:{t:"pro",h:40},props:[["caja",{c:[0,36,80],s:[34,8,150],col:[.18,.22,.3],fijo:1}]],vista:{c:[0,45,85],r:105,vw:LAT}},
 {id:"cue_rot",art:"cervical",es:"Rotaciones",vw:FR,ops:[["cuello","y",-60,60]],
  L:["Esternocleidomastoideo (unilateral)|ecm","Esplenio (unilateral)|","Oblicuo mayor de la cabeza (unilateral)|"],
  ej:{n:"Rotación cervical activa con resistencia de la mano",d:"3 × 8 por lado",p:"De pie o sentado, espalda recta, hombros relajados y mirada al frente; coloca la mano en la mejilla.",x:"Gira la cabeza hacia el hombro contra la resistencia suave de la mano, sostén 3 s y vuelve al centro. Alterna lados.",e:"No encojas los hombros ni gires el tronco; evita empujar con fuerza."},
  ejops:[["cuello","y",-50,50]],vista:{c:[0,130,0],r:55,vw:FR}},
 {id:"cue_incl",art:"cervical",es:"Lateralizaciones",vw:FR,ops:[["cuello","z",-35,35]],
  L:["Escalenos anterior, medio y posterior (unilateral)|escaleno","Esternocleidomastoideo (unilateral)|ecm","Esplenio (unilateral)|"],
  ej:{n:"Inclinación lateral con resistencia de la mano",d:"3 × 8 por lado",p:"De pie, espalda recta, hombros abajo y mirada al frente; apoya la palma en un lado de la cabeza.",x:"Lleva la oreja hacia el hombro contra la mano durante 3 s y regresa. Repite hacia el otro lado.",e:"No subas el hombro hacia la oreja ni gires la cara."},
  ejops:[["cuello","z",-30,30]],vista:{c:[0,130,0],r:55,vw:FR}},

 /* ---------------- HOMBRO ---------------- */
 {id:"hom_flex",art:"hombro",es:"Flexión",vw:LAT,ops:[["hombro","x",0,-150]],
  L:["Bíceps braquial|biceps","Deltoides anterior|deltoides","Pectoral mayor|pectoral"],
  ej:{n:"Elevación frontal con mancuernas",d:"3 × 12",p:"De pie, pies al ancho de hombros, abdomen firme, una mancuerna en cada mano frente a los muslos.",x:"Con los codos casi extendidos, sube los brazos al frente hasta la altura de los hombros y baja en 3 s.",e:"No te balancees ni arquees la espalda; no subas por encima de los hombros."},
  ejops:[["codo","x",-8,-8],["hombro","x",-4,-90]],props:[["mancuernas",{}]]},
 {id:"hom_ext",art:"hombro",es:"Extensión",vw:LAT,ops:[["hombro","x",0,40]],
  L:["Dorsal ancho|dorsal","Redondo mayor|redondo","Deltoides posterior|deltoides"],
  ej:{n:"Remo inclinado con mancuernas",d:"4 × 10",p:"Pies al ancho de caderas, rodillas semiflexionadas, tronco inclinado unos 45° con la espalda recta, brazos colgando con mancuernas.",x:"Lleva los codos hacia atrás pegados al cuerpo, junta las escápulas, sostén 1 s y baja lento.",e:"No redondees la espalda ni te ayudes con el balanceo del tronco."},
  ejops:[["codo","x",-6,-95],["hombro","x",-52,-6],["rodilla","x",25,25],["cadera","x",-25,-25],["tronco","x",52,52]],glob:{t:"pie",apoyo:[10,1,3]},props:[["mancuernas",{}]]},
 {id:"hom_rotint",art:"hombro",es:"Rotación interna",vw:FR,ops:[["codo","x",-90,-90],["hombro","brazo",0,-60]],
  L:["Subescapular|","Pectoral mayor|pectoral","Deltoides anterior|deltoides"],
  ej:{n:"Rotación interna con mancuerna (de pie o de lado)",d:"3 × 12 por brazo",p:"De pie, codo pegado al costado doblado a 90° con una toalla enrollada entre el codo y el cuerpo, antebrazo hacia afuera.",x:"Lleva la mano hacia el abdomen manteniendo el codo fijo y regresa en 3 s.",e:"No separes el codo del cuerpo ni gires el tronco."},
  ejops:[["codo","x",-90,-90],["hombro","brazo",40,-50]],props:[["mancuernas",{}]],vista:{c:[0,100,0],r:100,vw:FR}},
 {id:"hom_rotext",art:"hombro",es:"Rotación externa",vw:FR,ops:[["codo","x",-90,-90],["hombro","brazo",0,70]],
  L:["Infraespinoso|infraespinoso","Redondo menor|","Deltoides posterior|deltoides"],
  ej:{n:"Rotación externa con mancuerna",d:"3 × 12 por brazo",p:"De pie, codo pegado al costado doblado a 90° con una toalla enrollada bajo el brazo, mancuerna ligera en la mano.",x:"Gira el antebrazo hacia afuera sin separar el codo, sostén 1 s y regresa lento.",e:"No eleves el hombro ni compenses girando el tronco."},
  ejops:[["codo","x",-90,-90],["hombro","brazo",-20,60]],props:[["mancuernas",{}]],vista:{c:[0,100,0],r:100,vw:FR}},
 {id:"hom_abd",art:"hombro",es:"Abducción",vw:FR,ops:[["hombro","z",0,130]],
  L:["Supraespinoso|","Deltoides medio|deltoides","Deltoides anterior|deltoides"],
  ej:{n:"Elevación lateral con mancuernas",d:"3 × 12",p:"De pie, rodillas ligeramente flexionadas, mancuernas a los lados, codos ligeramente doblados y hombros abajo.",x:"Sube los brazos hacia los lados hasta la altura de los hombros, pausa 1 s y baja en 3 s.",e:"No subas más de 90°, no encojas los trapecios ni balancees el tronco."},
  ejops:[["codo","x",-10,-10],["hombro","z",4,90]],vista:{c:[0,95,0],r:100,vw:FR},props:[["mancuernas",{}]]},
 {id:"hom_add",art:"hombro",es:"Aducción",vw:FR,ops:[["hombro","z",90,0]],
  L:["Coracobraquial|","Pectoral mayor|pectoral","Dorsal ancho|dorsal"],
  ej:{n:"Aducción en polea baja (cruce)",d:"3 × 12",p:"De pie junto a la polea, agarre en la mano más cercana, brazo separado ~80°, tronco recto y core firme.",x:"Lleva el brazo hacia el cuerpo con el codo casi recto hasta cruzar el muslo, pausa 1 s y regresa controlado.",e:"No rotes el tronco ni jales con el codo flexionado."},
  ejops:[["codo","x",-6,-6],["hombro","z",82,-5]],vista:{c:[0,95,0],r:100,vw:FR}},

 /* ---------------- COLUMNA ---------------- */
 {id:"col_flex",art:"columna",es:"Flexión",vw:LAT,ops:[["columna","x",0,45]],
  L:["Oblicuo externo|oblicuo","Recto del abdomen|recto","Psoas mayor (ambos)|iliopsoas"],
  ej:{n:"Abdominal tipo crunch",d:"3 × 15",p:"Boca arriba sobre la colchoneta, rodillas dobladas a 90°, plantas apoyadas y brazos cruzados sobre el pecho.",x:"Exhala y enrolla la cabeza y los hombros hacia las rodillas despegando solo las escápulas; baja lento.",e:"No jales el cuello ni te sientes completo; la zona lumbar se mantiene en contacto."},
  ejops:[["rodilla","x",100,100],["cadera","x",-65,-65],["hombro","x",-70,-70],["columna","x",0,38]],glob:{t:"sup",h:3},props:[["caja",{c:[0,1,-60],s:[45,2,200],col:[.2,.3,.5],fijo:1}]],vista:{c:[0,35,-60],r:110,vw:LAT}},
 {id:"col_ext",art:"columna",es:"Extensión",vw:LAT,ops:[["columna","x",0,-30]],
  L:["Espinoso torácico (ambos)|erector","Multífidos (ambos)|erector","Longísimo torácico (ambos)|erector"],
  ej:{n:"Superman (extensión lumbar en el suelo)",d:"3 × 12 con pausa de 2 s",p:"Boca abajo sobre la colchoneta con los brazos extendidos al frente y las piernas rectas.",x:"Eleva a la vez pecho, brazos y piernas, aprieta glúteos y espalda 2 s y baja con control.",e:"No eleves la cabeza mirando hacia adelante; evita el dolor lumbar al subir."},
  ejops:[["hombro","x",-170,-170],["columna","x",0,-26],["cadera","x",0,12]],glob:{t:"pro",h:3},props:[["caja",{c:[0,1,70],s:[45,2,200],col:[.2,.3,.5],fijo:1}]],vista:{c:[0,35,70],r:115,vw:LAT}},
 {id:"col_rot",art:"columna",es:"Rotaciones",vw:FR,ops:[["columna","y",-40,40]],
  L:["Multífidos|erector","Oblicuo externo|oblicuo","Rotadores cortos / rotadores largos|erector"],
  ej:{n:"Rotación de tronco con mancuernas",d:"3 × 12 por lado",p:"De pie, pies al ancho de hombros, rodillas suaves, mancuernas ligeras con los brazos extendidos al frente a la altura del pecho.",x:"Gira el tronco hacia un lado llevando el balón, vuelve al centro y alterna; las caderas permanecen al frente.",e:"No gires solo los brazos ni las rodillas; el movimiento nace del abdomen."},
  ejops:[["codo","x",-8,-8],["hombro","x",-88,-88],["columna","y",-40,40]],props:[["mancuernas",{}]],vista:{c:[0,100,0],r:90,vw:FR}},
 {id:"col_incl",art:"columna",es:"Lateralizaciones",vw:FR,ops:[["columna","z",-30,30]],
  L:["Oblicuo externo|oblicuo","Dorsal ancho|dorsal","Cuadrado lumbar|"],
  ej:{n:"Flexión lateral con mancuerna",d:"3 × 12 por lado",p:"De pie, pies al ancho de caderas, una mancuerna en la mano izquierda y la otra mano detrás de la cabeza.",x:"Inclina el tronco hacia el lado de la mancuerna y regresa a la vertical contrayendo el oblicuo contrario.",e:"No te inclines hacia adelante ni atrás; el movimiento es en el plano lateral."},
  ejops:[["columna","z",-26,8]],props:[["mancuerna_i",{}]],vista:{c:[0,95,0],r:100,vw:FR}},

 /* ---------------- CODO ---------------- */
 {id:"cod_flex",art:"codo",es:"Flexión",vw:LAT,ops:[["codo","x",0,-140]],
  L:["Bíceps|biceps","Braquial|braquial","Braquiorradial|braquiorradial"],
  ej:{n:"Curl de bíceps con mancuernas",d:"3 × 12",p:"De pie, pies al ancho de hombros, codos pegados al tronco, mancuernas con las palmas hacia adelante.",x:"Flexiona los codos subiendo las mancuernas hacia los hombros, aprieta arriba 1 s y baja en 3 s.",e:"No balancees el cuerpo ni adelantes los codos; no dejes caer el peso."},
  ejops:[["codo","x",0,-145]],props:[["mancuernas",{}]]},
 {id:"cod_ext",art:"codo",es:"Extensión",vw:LAT,ops:[["codo","x",-140,0]],
  L:["Tríceps|triceps","Ancóneo|"],
  ej:{n:"Extensión de tríceps sobre la cabeza",d:"3 × 12",p:"De pie o sentado, espalda recta, mancuerna sostenida con ambas manos sobre la cabeza y codos apuntando al frente.",x:"Baja la mancuerna detrás de la cabeza doblando los codos y extiéndelos hasta arriba sin mover los brazos.",e:"No abras los codos ni arquees la zona lumbar."},
  ejops:[["codo","x",-130,-5],["hombro","x",-168,-168]],props:[["mancuernas",{}]],vista:{c:[0,122,0],r:115,vw:LAT}},
 {id:"cod_sup",art:"codo",es:"Supinación",vw:TRES,ops:[["antebrazo","antebrazo",-85,0],["codo","x",-90,-90]],
  L:["Supinador|"],
  ej:{n:"Supinación con mancuerna o martillo",d:"3 × 15 por brazo",p:"Sentado con el antebrazo apoyado en el muslo, codo a 90°, sosteniendo una mancuerna ligera con la palma hacia abajo.",x:"Gira el antebrazo hasta dejar la palma hacia arriba, sostén 1 s y regresa lento.",e:"No muevas el codo ni el hombro; gira solo el antebrazo."},
  ejops:[["antebrazo","antebrazo",-85,5],["codo","x",-90,-90]],props:[["mancuernas",{}]]},
 {id:"cod_pron",art:"codo",es:"Pronación",vw:TRES,ops:[["antebrazo","antebrazo",0,-85],["codo","x",-90,-90]],
  L:["Pronador redondo|flexores"],
  ej:{n:"Pronación con mancuerna o martillo",d:"3 × 15 por brazo",p:"Sentado con el antebrazo apoyado en el muslo, codo a 90°, mancuerna ligera con la palma hacia arriba.",x:"Gira el antebrazo hasta que la palma mire hacia abajo, sostén 1 s y regresa controlado.",e:"No muevas el codo; el giro ocurre solo en el antebrazo."},
  ejops:[["antebrazo","antebrazo",5,-85],["codo","x",-90,-90]],props:[["mancuernas",{}]]},

 /* ---------------- MUÑECA ---------------- */
 {id:"mun_flex",art:"muneca",es:"Flexión",vw:LAT,ops:[["muneca","x",0,-75]],
  L:["Flexor radial del carpo|flexores","Palmar largo|flexores","Flexor cubital del carpo|flexores"],
  ej:{n:"Curl de muñeca con mancuerna",d:"3 × 15",p:"Sentado, antebrazo apoyado sobre el muslo con la palma hacia arriba y la mano fuera de la rodilla, mancuerna ligera.",x:"Flexiona la muñeca subiendo la mancuerna, sostén 1 s y baja lentamente hasta estirar los dedos.",e:"No levantes el antebrazo del muslo; evita pesos que te hagan perder el control."},
  ejops:[["muneca","x",8,-70],["codo","x",-90,-90]],props:[["mancuernas",{eje:"x"}]]},
 {id:"mun_ext",art:"muneca",es:"Extensión",vw:LAT,ops:[["muneca","x",0,65]],
  L:["Extensor radial largo / corto del carpo|extensores","Extensor de los dedos|extensores","Extensor cubital del carpo|extensores"],
  ej:{n:"Extensión de muñeca con mancuerna",d:"3 × 15",p:"Sentado, antebrazo apoyado en el muslo con la palma hacia abajo y la mano fuera de la rodilla, mancuerna ligera.",x:"Sube el dorso de la mano llevando la mancuerna hacia arriba, sostén 1 s y baja lento.",e:"No levantes el antebrazo; usa un peso menor que en el curl."},
  ejops:[["muneca","x",-8,60],["antebrazo","antebrazo",-85,-85],["codo","x",-90,-90]],props:[["mancuernas",{eje:"x"}]]},
 {id:"mun_rad",art:"muneca",es:"Desviación radial",vw:FR,ops:[["muneca","z",0,25]],
  L:["Extensor radial largo / corto del carpo|extensores","Flexor radial del carpo|flexores"],
  ej:{n:"Desviación radial con mancuerna (martillo)",d:"3 × 15",p:"Sentado, antebrazo apoyado en el muslo con el pulgar hacia arriba, sosteniendo una mancuerna por un extremo.",x:"Sube la mano en dirección del pulgar sin girar el antebrazo, sostén 1 s y baja lento.",e:"No gires el antebrazo ni muevas el codo."},
  ejops:[["muneca","z",-6,24],["antebrazo","antebrazo",-85,-85],["codo","x",-90,-90]],props:[["mancuernas",{}]]},
 {id:"mun_cub",art:"muneca",es:"Desviación cubital",vw:FR,ops:[["muneca","z",0,-35]],
  L:["Extensor cubital del carpo|extensores","Flexor cubital del carpo|flexores"],
  ej:{n:"Desviación cubital con mancuerna (martillo)",d:"3 × 15",p:"Sentado, antebrazo apoyado en el muslo con el pulgar hacia arriba, mancuerna sostenida por el extremo.",x:"Baja la mano hacia el lado del meñique, sostén 1 s y regresa lento.",e:"No gires el antebrazo; el movimiento es solo de la muñeca."},
  ejops:[["muneca","z",6,-34],["antebrazo","antebrazo",-85,-85],["codo","x",-90,-90]],props:[["mancuernas",{}]]},
 {id:"mun_tenar",art:"muneca",es:"Oposición del pulgar",fijo:true,musc:["tenar"]},
 {id:"mun_hipo",art:"muneca",es:"Abducción del meñique",fijo:true,musc:["hipotenar"]},
 {id:"mun_inter",art:"muneca",es:"Abrir y cerrar los dedos",fijo:true,musc:["interoseos"]},

 /* ---------------- CADERA ---------------- */
 {id:"cad_flex",art:"cadera",es:"Flexión",vw:LAT,ops:[["cadera","x",0,-100]],
  L:["Psoas mayor|iliopsoas","Recto femoral|cuadriceps","Glúteo medio y menor|gluteomedio"],
  ej:{n:"Elevación de piernas colgado en barra",d:"3 × 10",p:"Cuélgate de la barra con agarre al ancho de hombros, hombros activos, piernas juntas y rectas.",x:"Eleva las rodillas (o piernas) hacia el pecho sin balancearte y baja en 3 s controlando el vaivén.",e:"No te balancees ni arquees la espalda; si pierdes el control, dobla más las rodillas."},
  ejops:[["hombro","x",-172,-172],["rodilla","x",5,60],["cadera","x",0,-95]],glob:{t:"cuelga",dy:24},props:[["barra_fija",{y:224}]],vista:{c:[0,110,0],r:130,vw:-1.0}},
 {id:"cad_ext",art:"cadera",es:"Extensión",vw:LAT,ops:[["cadera","x",0,35]],
  L:["Glúteo mayor|gluteomayor","Glúteo medio|gluteomedio","Aductor mayor|aductores"],
  ej:{n:"Patada de glúteo en polea",d:"3 × 12 por pierna",p:"De pie frente a la polea baja, tobillera en un pie, sujeta el soporte con ambas manos y el tronco ligeramente inclinado.",x:"Lleva la pierna hacia atrás con la rodilla casi recta apretando el glúteo, pausa 1 s y regresa controlado.",e:"No arquees la zona lumbar ni gires la cadera; el rango termina cuando la pelvis empieza a moverse."},
  ejops:[["hombro","x",-72,-72],["cadera","x",-3,36,"i"],["tronco","x",22,22]],glob:{t:"pie",apoyo:[-10,1,3],lado:"d"},vista:{c:[0,90,0],r:110,vw:LAT}},
 {id:"cad_rotint",art:"cadera",es:"Rotación interna",vw:FR,ops:[["cadera","y",0,-35]],
  L:["Glúteo medio y menor|gluteomedio","Pectíneo|aductores","Tensor de la fascia lata|tfl"],
  ej:{n:"Rotación interna sentado con banda elástica",d:"3 × 15 por pierna",p:"Sentado en el banco con la espalda recta, cadera y rodilla a 90°, banda anclada en el tobillo desde el lado interno.",x:"Mueve el pie hacia afuera girando el muslo hacia adentro, sin despegar la rodilla, sostén 1 s y vuelve.",e:"No inclines el tronco ni levantes la pelvis del banco."},
  ejops:[["rodilla","x",90,90],["cadera","x",-90,-90],["cadera",[0,0,1],-3,26,"i"]],glob:{t:"pie",apoyo:[10,1,3],fijo0:1},props:[["asiento",{}]],vista:{c:[0,70,0],r:100,vw:FR}},
 {id:"cad_rotext",art:"cadera",es:"Rotación externa",vw:FR,ops:[["cadera","y",0,40]],
  L:["Glúteo mayor y medio|gluteomayor","Sartorio|sartorio","Pelvitrocantéreos (piramidal, gemelo superior, obturador interno, gemelo inferior, cuadrado femoral, obturador externo)|"],
  ej:{n:"Almeja (clamshell) con banda",d:"3 × 15 por lado",p:"Acostado de lado con las caderas flexionadas ~45° y las rodillas a 90°, talones juntos y banda sobre las rodillas.",x:"Sin separar los pies, abre la rodilla de arriba como una almeja, pausa 1 s y ciérrala lento.",e:"No gires la pelvis hacia atrás; el movimiento sale solo del muslo."},
  ejops:[["rodilla","x",90,90],["cadera","x",-45,-45],["cadera",FEM,0,-38,"i"]],glob:{t:"lat",h:3},props:[["caja",{c:[-80,1,0],s:[200,2,45],col:[.2,.3,.5],fijo:1}]],vista:{c:[-60,25,0],r:100,vw:FR}},
 {id:"cad_abd",art:"cadera",es:"Abducción",vw:FR,ops:[["cadera","z",0,45]],
  L:["Glúteo mayor|gluteomayor","Glúteo medio|gluteomedio","Glúteo menor|gluteomedio"],
  ej:{n:"Elevación lateral de pierna acostado",d:"3 × 15 por pierna",p:"Acostado de lado con el cuerpo alineado, pierna de abajo ligeramente doblada para estabilidad y pie neutro.",x:"Sube la pierna de arriba recta hasta ~40°, sostén 1 s y bájala en 3 s sin rotar la cadera.",e:"No dejes que la pelvis ruede hacia atrás; los dedos del pie miran al frente."},
  ejops:[["cadera","z",1,42,"i"]],glob:{t:"lat",h:3},props:[["caja",{c:[-80,1,0],s:[200,2,45],col:[.2,.3,.5],fijo:1}]],vista:{c:[-70,25,0],r:105,vw:FR}},
 {id:"cad_add",art:"cadera",es:"Aducción",vw:FR,ops:[["cadera","z",40,0]],
  L:["Aductor largo|aductores","Pectíneo|aductores","Aductor corto|aductores"],
  ej:{n:"Aducción de cadera en polea baja",d:"3 × 12 por pierna",p:"De pie de lado a la polea, tobillera en la pierna cercana, sujeto al soporte y tronco recto.",x:"Lleva la pierna hacia adentro cruzando frente a la otra, aprieta el aductor 1 s y regresa lento.",e:"No inclines el tronco ni gires el pie; evita balancear la pierna."},
  ejops:[["hombro","x",-60,-60],["cadera","z",32,-12,"i"]],glob:{t:"pie",apoyo:[-10,1,3],lado:"d"},vista:{c:[0,90,0],r:105,vw:FR}},

 /* ---------------- RODILLA ---------------- */
 {id:"rod_flex",art:"rodilla",es:"Flexión",vw:LAT,ops:[["rodilla","x",0,130]],
  L:["Isquiotibiales (bíceps femoral porción larga, semitendinoso, semimembranoso)|isquios","Sartorio|sartorio","Grácil|gracil","Bíceps femoral porción corta|isquios"],
  ej:{n:"Curl femoral tumbado",d:"4 × 12",p:"Boca abajo en la máquina, rodillas alineadas con el eje, rodillo sobre los tobillos y caderas pegadas al banco.",x:"Flexiona las rodillas llevando los talones hacia los glúteos, pausa 1 s y baja en 3 s.",e:"No despegues la cadera del banco ni uses impulso."},
  ejops:[["rodilla","x",3,115]],glob:{t:"pro",h:44},props:[["caja",{c:[0,40,60],s:[34,8,170],col:[.18,.22,.3],fijo:1}]],vista:{c:[0,50,60],r:115,vw:LAT}},
 {id:"rod_ext",art:"rodilla",es:"Extensión",vw:LAT,ops:[["rodilla","x",90,0],["cadera","x",-90,-90]],
  L:["Cuádriceps|cuadriceps"],
  ej:{n:"Extensión de rodilla en máquina",d:"4 × 12",p:"Sentado con la espalda en el respaldo, rodillas alineadas con el eje y rodillo sobre los tobillos.",x:"Extiende las rodillas hasta casi bloquear, aprieta el cuádriceps 1 s y baja en 3 s.",e:"No bloquees las rodillas de golpe ni despegues la cadera del asiento."},
  ejops:[["rodilla","x",90,8],["cadera","x",-88,-88]],glob:{t:"pie",apoyo:[10,1,3],fijo0:1},props:[["asiento",{resp:1}]],vista:{c:[0,70,25],r:110,vw:LAT}},

 /* ---------------- TOBILLO ---------------- */
 {id:"tob_dorsi",art:"tobillo",es:"Flexión dorsal",vw:LAT,ops:[["tobillo","x",0,-25]],
  L:["Extensor largo de los dedos|extdedos","Tibial anterior|tibial","Extensor largo del dedo gordo|"],
  ej:{n:"Elevación de puntas de pie",d:"3 × 20",p:"De pie con la espalda apoyada en la pared, talones a 30 cm de ella y pies al ancho de caderas.",x:"Levanta las puntas de ambos pies lo más alto posible sin despegar los talones, sostén 1 s y baja.",e:"No dobles las rodillas ni despegues la espalda."},
  ejops:[["tobillo","x",4,-30]],props:[["caja",{c:[0,60,-20],s:[60,200,3],col:[.2,.3,.5],fijo:1}]]},
 {id:"tob_plant",art:"tobillo",es:"Extensión (flexión plantar)",vw:LAT,ops:[["tobillo","x",0,45]],
  L:["Tríceps sural (gastrocnemios y sóleo)|gemelos,soleo","Plantar|","Tibial posterior|"],
  ej:{n:"Elevación de talones de pie",d:"4 × 15",p:"De pie sobre el borde de un escalón con las puntas apoyadas, mancuernas a los lados y espalda recta.",x:"Sube sobre las puntas lo más alto posible, sostén 1 s arriba y baja lento hasta estirar el talón.",e:"No flexiones las rodillas ni te balancees; el rango completo es clave."},
  ejops:[["tobillo","x",0,48]],glob:{t:"pie",apoyo:[10,1,10]},props:[["mancuernas",{}]]},
 {id:"tob_inv",art:"tobillo",es:"Inversión",vw:FR,ops:[["tobillo","z",0,-25]],
  L:["Flexor largo de los dedos|","Tibial anterior|tibial","Extensor largo del dedo gordo|"],
  ej:{n:"Inversión con banda elástica",d:"3 × 15 por pie",p:"Sentado en el suelo con las piernas estiradas, banda anclada en el lado externo y enrollada en el pie.",x:"Gira la planta del pie hacia adentro contra la banda, sostén 1 s y vuelve lento.",e:"No muevas la rodilla ni la cadera; solo el tobillo."},
  ejops:[["hombro","x",35,35],["cadera","x",-88,-88],["tobillo","z",0,-24]],glob:{t:"suelo"},props:[["caja",{c:[0,1,40],s:[60,2,200],col:[.2,.3,.5],fijo:1}]],vista:{c:[0,45,40],r:120,vw:LAT}},
 {id:"tob_ever",art:"tobillo",es:"Eversión",vw:FR,ops:[["tobillo","z",0,22]],
  L:["Peroneo largo|peroneos","Extensor largo de los dedos|extdedos","Peroneo corto|peroneos"],
  ej:{n:"Eversión con banda elástica",d:"3 × 15 por pie",p:"Sentado en el suelo con las piernas estiradas, banda anclada en el lado interno y enrollada en el pie.",x:"Gira la planta del pie hacia afuera contra la banda, sostén 1 s y vuelve lento.",e:"No muevas la rodilla ni la cadera; solo el tobillo."},
  ejops:[["hombro","x",35,35],["cadera","x",-88,-88],["tobillo","z",0,22]],glob:{t:"suelo"},props:[["caja",{c:[0,1,40],s:[60,2,200],col:[.2,.3,.5],fijo:1}]],vista:{c:[0,45,40],r:120,vw:LAT}},
 {id:"tob_gordo",art:"tobillo",es:"Abducción del dedo gordo",fijo:true,musc:["abd_hallux"]},
 {id:"tob_quinto",art:"tobillo",es:"Abducción del dedo pequeño",fijo:true,musc:["abd_quinto"]},
 {id:"tob_dedos",art:"tobillo",es:"Extensión de los dedos del pie",fijo:true,musc:["ext_corto"]},
 {id:"tob_inter",art:"tobillo",es:"Abrir los dedos del pie",fijo:true,musc:["interoseos_pie"]},
 /* ---- ATM ---- */
 {id:"atm_abrir",art:"atm",es:"Apertura de la boca",vw:LAT,ops:[["mandibula","x",0,24]],musc:["esternohioideo"]},
 {id:"atm_cerrar",art:"atm",es:"Cierre de la boca",vw:LAT,ops:[["mandibula","x",24,0]],musc:["masetero","temporal"]},
 /* ---- Cara (expresión; sin articulación) ---- */
 ...[["frontal","Elevar las cejas"],["orbicular","Cerrar los ojos con fuerza"],["procero","Fruncir el entrecejo"],["nasal","Dilatar las fosas nasales"],
  ["elevador","Elevar el labio superior"],["cigomatico","Sonreír (elevar la comisura)"],["cigomaticomenor","Mostrar los dientes superiores"],
  ["orbboca","Fruncir los labios (beso)"],["buccinador","Inflar las mejillas"],["risorio","Retraer la comisura de la boca"],
  ["depresorangulo","Bajar la comisura de la boca"],["depresorlabio","Bajar el labio inferior"],["mentoniano","Elevar el mentón"]]
  .map(([m,n])=>({id:"cara_"+m,art:"cara",es:n,fijo:true,musc:[m]}))
];
/* "Nombre|clave[,clave]" → lista [{n,c:[claves]}] y claves del modelo a resaltar */
MOVS.forEach(m=>{if(m.L){m.lista=m.L.map(t=>{const [n,c]=t.split("|");return {n,c:c?c.split(","):[]}});m.musc=[...new Set(m.lista.flatMap(x=>x.c))]}});
const MOV_ID=Object.fromEntries(MOVS.map(m=>[m.id,m]));
const MOV_POR_MUSC={};MOVS.forEach(m=>m.musc.forEach(k=>(MOV_POR_MUSC[k]=MOV_POR_MUSC[k]||[]).push(m.id)));
const MOV_POR_ART={};MOVS.forEach(m=>(MOV_POR_ART[m.art]=MOV_POR_ART[m.art]||[]).push(m.id));
const suave=x=>x*x*(3-2*x);
const ritmo=t=>{const u=(t%4.6)/4.6;return u<.36?suave(u/.36):u<.5?1:u<.86?1-suave((u-.5)/.36):0};

/* ---------- Pose: entradas de giro para el motor (ambos lados) ---------- */
function poseDe(ops,s){
  const out=[];
  ops.forEach(([k,e,a0,a1,lado])=>{const P=PRE[k],ax=Array.isArray(e)?e:EJE[e],ang=(a0+(a1-a0)*s)*Math.PI/180;
    if(lado!=="d")out.push({k,P:P.P,A:ax,R:P.R,ang,m:P.m});
    if(P.sim!==false&&lado!=="i")out.push({k,P:[-P.P[0],P.P[1],P.P[2]],A:[ax[0],-ax[1],-ax[2]],R:P.R.map(r=>[-r[0],r[1],r[2],r[3],r[4]]),ang,m:P.m})});
  return out;
}
/* ---------- Transformación global (tumbado, colgado, apoyo de pies) ---------- */
const rotA=(p,P,A,a)=>{const c=Math.cos(a),s=Math.sin(a),u=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],d=A[0]*u[0]+A[1]*u[1]+A[2]*u[2],
  x=[A[1]*u[2]-A[2]*u[1],A[2]*u[0]-A[0]*u[2],A[0]*u[1]-A[1]*u[0]];return [0,1,2].map(i=>P[i]+u[i]*c+x[i]*s+A[i]*d*(1-c))};
function globDe(g,pose){
  if(!g)return null;
  const I=[1,0,0,0,1,0,0,0,1],C=[0,0,0];let R=I,T=[0,0,0];
  if(g.t==="sup")R=[1,0,0,0,0,1,0,-1,0],T=[0,g.h+13,0];
  else if(g.t==="pro")R=[1,0,0,0,0,-1,0,1,0],T=[0,g.h+12,0];
  else if(g.t==="lat")R=[0,-1,0,1,0,0,0,0,1],T=[0,g.h+18,0];
  else if(g.t==="cuelga")T=[0,g.dy,0];
  else if(g.t==="suelo")T=[0,-83,0];
  else if(g.apoyo){
    const lado=g.lado==="d"?-1:1,pt0=g.apoyo.map((v,i)=>i===0?lado*Math.abs(v):v);let pt=pt0;
    pose.filter(o=>["tobillo","rodilla","cadera"].includes(o.k)&&Math.sign(o.P[0])===lado).forEach(o=>{pt=rotA(pt,o.P,o.A,o.ang)});
    T=[0,pt0[1]-pt[1],pt0[2]-pt[2]];
  }
  return {R,C,T};
}
/* ---------- Accesorios (mancuernas, barras, bancos) ---------- */
function _cil(g,eje,c,r,l,seg=18){
  const m=(u,v,w)=>eje==="x"?[w,u,v]:eje==="y"?[u,w,v]:[u,v,w],b=g.pos.length;
  for(let k=0;k<2;k++)for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,u=Math.cos(a),v=Math.sin(a),w=(k-.5)*l;
    const q=m(u*r,v*r,w),n=m(u,v,0);g.pos.push([c[0]+q[0],c[1]+q[1],c[2]+q[2]]);g.nor.push(n);g.ext.push([i/seg,k])}
  for(let i=0;i<seg;i++){const a=b+i,d=b+i+seg+1;g.idx.push(a,a+1,d,a+1,d+1,d)}
  for(let k=0;k<2;k++){const o=g.pos.length,n=m(0,0,k?1:-1),q=m(0,0,(k-.5)*l);g.pos.push([c[0]+q[0],c[1]+q[1],c[2]+q[2]]);g.nor.push(n);g.ext.push([0,0]);
    for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,p=m(Math.cos(a)*r,Math.sin(a)*r,(k-.5)*l);g.pos.push([c[0]+p[0],c[1]+p[1],c[2]+p[2]]);g.nor.push(n);g.ext.push([0,0])}
    for(let i=0;i<seg;i++)k?g.idx.push(o,o+1+i,o+2+i):g.idx.push(o,o+2+i,o+1+i)}
}
function _caja(g,c,s){
  const F=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]];
  F.forEach(([n,u,v])=>{const o=g.pos.length;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{
    g.pos.push([0,1,2].map(i=>c[i]+(n[i]+u[i]*a+v[i]*b)*s[i]/2));g.nor.push(n);g.ext.push([0,0])});
    g.idx.push(o,o+1,o+2,o,o+2,o+3,o,o+2,o+1,o,o+3,o+2)});
}
function _esfera(g,c,r,seg=16){
  const o=g.pos.length;
  for(let i=0;i<=seg;i++)for(let j=0;j<=seg*2;j++){const a=i/seg*Math.PI,b=j/(seg*2)*Math.PI*2,n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];
    g.pos.push([c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r]);g.nor.push(n);g.ext.push([0,0])}
  for(let i=0;i<seg;i++)for(let j=0;j<seg*2;j++){const a=o+i*(seg*2+1)+j,b=a+seg*2+1;g.idx.push(a,b,a+1,a+1,b,b+1)}
}
const _mancuerna=(g,c,eje)=>{const d=(w)=>eje==="x"?[c[0]+w,c[1],c[2]]:eje==="y"?[c[0],c[1]+w,c[2]]:[c[0],c[1],c[2]+w];
  _cil(g,eje,c,.9,11);[-4.4,4.4].forEach(w=>_cil(g,eje,d(w),3.6,2.4));[-6,6].forEach(w=>_cil(g,eje,d(w),2.2,1.2))};
const MANO_I=[29.5,77,2];
/* Construye los accesorios de un ejercicio. spec: [tipo, parámetros|función(ctx)] */
function construirProps(visor,lista,ctx){
  return (lista||[]).map(([t,q])=>{
    const a=typeof q==="function"?q(ctx):q,g={pos:[],nor:[],ext:[],idx:[]};let col=[.2,.21,.25],fijo=false,ancla=null;
    if(t==="mancuernas"||t==="mancuerna_i"||t==="mancuerna_d"){
      const eje=a.eje||"z",c=[...MANO_I];
      if(t!=="mancuerna_d")_mancuerna(g,c,eje);
      if(t==="mancuernas"||t==="mancuerna_d"){const h={pos:[],nor:[],ext:[],idx:[]};_mancuerna(h,[-c[0],c[1],c[2]],eje);
        const o=g.pos.length;g.pos.push(...h.pos);g.nor.push(...h.nor);g.ext.push(...h.ext);h.idx.forEach(i=>g.idx.push(i+o))}
      const L=visor.crear({geo:g,color:col,tipo:"prop",clave:"prop",es:"Mano prop"});return L;
    }
    if(t==="balon"){_esfera(g,[0,118,15],7.5);col=[.85,.45,.15];
      return {...visor.crear({geo:g,color:col,tipo:"prop",clave:"prop",es:"Mano prop"}),ancla:[29.5,77,2]};}
    if(t==="barra_fija"){_cil(g,"x",[0,a.y,-1],1.3,110);col=[.7,.72,.78];[-1,1].forEach(k=>_cil(g,"y",[k*56,a.y/2+10,-1],2,a.y-20));
      return visor.crear({geo:g,color:col,tipo:"prop",clave:"prop",es:"Fijo",fijo:true,sinOps:true});}
    if(t==="asiento"){const y=(ctx.cadY||50)-12;_caja(g,[0,y,-6],[36,5,40]);_caja(g,[0,y-y/2,-6],[6,y,6]);
      if(a.resp)_caja(g,[0,y+20,-24],[34,40,5]);col=[.18,.22,.3];
      return visor.crear({geo:g,color:col,tipo:"prop",clave:"prop",es:"Fijo",fijo:true,sinOps:true});}
    if(t==="caja"){_caja(g,a.c,a.s);col=a.col||col;
      return visor.crear({geo:g,color:col,tipo:"prop",clave:"prop",es:"Fijo",fijo:true,sinOps:true});}
    return null;
  }).filter(Boolean);
}
