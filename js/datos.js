/* ===== DATOS DEL PROYECTO =====
   Aquí está todo el contenido. Para cambiar textos o reparos óseos,
   edita este archivo: el atlas y el dashboard se actualizan solos. */

const HUESOS = {
  craneo:     {es:"Cráneo", en:"Skull", info:"Protege el encéfalo y da soporte a la cara.", reparos:["Apófisis mastoides","Protuberancia occipital externa","Arco cigomático","Foramen magno"]},
  mandibula:  {es:"Mandíbula", en:"Mandible", info:"Único hueso móvil del cráneo; participa en la masticación.", reparos:["Cóndilo mandibular","Apófisis coronoides","Ángulo mandibular","Agujero mentoniano"]},
  cervical:   {es:"Vértebra cervical", en:"Cervical vertebra", info:"Siete vértebras que sostienen la cabeza y permiten gran movilidad.", reparos:["Agujero transverso","Apófisis espinosa bífida","Diente del axis (C2)"]},
  toracica:   {es:"Vértebra torácica", en:"Thoracic vertebra", info:"Doce vértebras que se articulan con las costillas.", reparos:["Fositas costales","Apófisis transversa","Apófisis espinosa larga"]},
  lumbar:     {es:"Vértebra lumbar", en:"Lumbar vertebra", info:"Cinco vértebras robustas que soportan la carga del tronco.", reparos:["Cuerpo vertebral","Apófisis mamilar","Apófisis espinosa cuadrilátera"]},
  sacro:      {es:"Sacro", en:"Sacrum", info:"Cinco vértebras fusionadas que transmiten el peso a la pelvis.", reparos:["Promontorio","Agujeros sacros","Cresta sacra media","Superficie auricular"]},
  coccix:     {es:"Cóccix", en:"Coccyx", info:"Segmento final de la columna; da inserción a músculos del suelo pélvico.", reparos:["Astas del cóccix"]},
  esternon:   {es:"Esternón", en:"Sternum", info:"Hueso plano anterior del tórax.", reparos:["Manubrio","Ángulo esternal","Cuerpo","Apófisis xifoides"]},
  costilla:   {es:"Costilla", en:"Rib", info:"Forma la caja torácica, protege corazón y pulmones y participa en la respiración.", reparos:["Cabeza","Cuello","Tubérculo","Ángulo costal","Surco costal"]},
  clavicula:  {es:"Clavícula", en:"Clavicle", info:"Une el miembro superior con el tronco.", reparos:["Extremo esternal","Extremo acromial","Tubérculo conoideo"]},
  escapula:   {es:"Escápula", en:"Scapula", info:"Hueso plano posterior de la cintura escapular.", reparos:["Espina","Acromion","Apófisis coracoides","Cavidad glenoidea","Ángulo inferior"]},
  humero:     {es:"Húmero", en:"Humerus", info:"Hueso largo del brazo.", reparos:["Cabeza","Troquíter (tubérculo mayor)","Troquín (tubérculo menor)","Tuberosidad deltoidea","Epicóndilo","Epitróclea","Tróclea","Cóndilo"]},
  radio:      {es:"Radio", en:"Radius", info:"Hueso lateral del antebrazo; gira sobre el cúbito.", reparos:["Cabeza","Tuberosidad radial","Apófisis estiloides"]},
  cubito:     {es:"Cúbito (ulna)", en:"Ulna", info:"Hueso medial del antebrazo.", reparos:["Olécranon","Apófisis coronoides","Escotadura troclear","Apófisis estiloides"]},
  carpo:      {es:"Huesos del carpo", en:"Carpal bones", info:"Ocho huesos cortos de la muñeca.", reparos:["Escafoides","Semilunar","Piramidal","Pisiforme","Trapecio","Trapezoide","Grande","Ganchoso"]},
  mano:       {es:"Metacarpianos y falanges", en:"Metacarpals and phalanges", info:"Permiten la prensión y la motricidad fina.", reparos:["Base","Cuerpo","Cabeza"]},
  coxal:      {es:"Hueso coxal", en:"Hip bone", info:"Fusión de ilion, isquion y pubis.", reparos:["Cresta ilíaca","Espina ilíaca anterosuperior","Acetábulo","Tuberosidad isquiática","Agujero obturador","Sínfisis del pubis"]},
  femur:      {es:"Fémur", en:"Femur", info:"El hueso más largo y resistente del cuerpo.", reparos:["Cabeza","Cuello","Trocánter mayor","Trocánter menor","Línea áspera","Cóndilos","Epicóndilos"]},
  rotula:     {es:"Rótula (patela)", en:"Patella", info:"Hueso sesamoideo que mejora la palanca del cuádriceps.", reparos:["Base","Vértice","Carillas articulares"]},
  tibia:      {es:"Tibia", en:"Tibia", info:"Hueso medial de la pierna; soporta el peso.", reparos:["Meseta tibial","Tuberosidad anterior","Cresta anterior","Maléolo medial"]},
  perone:     {es:"Peroné (fíbula)", en:"Fibula", info:"Hueso lateral de la pierna; da inserción muscular.", reparos:["Cabeza","Cuello","Maléolo lateral"]},
  tarso:      {es:"Huesos del tarso", en:"Tarsal bones", info:"Siete huesos que forman el retropié y mediopié.", reparos:["Astrágalo","Calcáneo","Navicular","Cuboides","Cuneiformes"]},
  pie:        {es:"Metatarsianos y falanges", en:"Metatarsals and phalanges", info:"Forman el antepié y ayudan al impulso en la marcha.", reparos:["Base","Cuerpo","Cabeza","Tuberosidad del 5.º metatarsiano"]}
};

/* region: cabeza, tronco, superior, inferior */
const MUSCULOS = {
  temporal:   {es:"Temporal", en:"Temporalis", region:"cabeza", accion:"Elevación y retracción de la mandíbula", ejercicio:"Cierre mandibular isométrico suave, 5 s × 8"},
  masetero:   {es:"Masetero", en:"Masseter", region:"cabeza", accion:"Elevación de la mandíbula", ejercicio:"Isométrico de cierre con resistencia ligera, 5 s × 8"},
  ecm:        {es:"Esternocleidomastoideo", en:"Sternocleidomastoid", region:"cabeza", accion:"Flexión del cuello; inclinación homolateral y rotación contralateral", ejercicio:"Isométrico de flexión lateral con la mano, 5 s × 10"},
  trapecio:   {es:"Trapecio", en:"Trapezius", region:"tronco", accion:"Elevación, retracción y depresión de la escápula", ejercicio:"Encogimiento de hombros y remo alto con banda, 3 × 12"},
  pectoral:   {es:"Pectoral mayor", en:"Pectoralis major", region:"tronco", accion:"Aducción, rotación medial y flexión del hombro", ejercicio:"Flexiones en pared o press con banda, 3 × 10"},
  dorsal:     {es:"Dorsal ancho", en:"Latissimus dorsi", region:"tronco", accion:"Extensión, aducción y rotación medial del hombro", ejercicio:"Jalón al pecho con banda, 3 × 12"},
  recto:      {es:"Recto abdominal", en:"Rectus abdominis", region:"tronco", accion:"Flexión del tronco", ejercicio:"Elevación parcial de tronco (curl-up), 3 × 12"},
  oblicuo:    {es:"Oblicuo externo", en:"External oblique", region:"tronco", accion:"Rotación contralateral e inclinación del tronco", ejercicio:"Plancha lateral, 3 × 20 s"},
  erector:    {es:"Erector de la columna", en:"Erector spinae", region:"tronco", accion:"Extensión e inclinación de la columna", ejercicio:"Perro-pájaro (bird dog), 3 × 10 por lado"},
  deltoides:  {es:"Deltoides", en:"Deltoid", region:"superior", accion:"Abducción del hombro (fibras medias); flexión y extensión", ejercicio:"Elevaciones laterales hasta 90°, 3 × 12"},
  biceps:     {es:"Bíceps braquial", en:"Biceps brachii", region:"superior", accion:"Flexión del codo y supinación", ejercicio:"Curl con mancuerna o banda, 3 × 12"},
  triceps:    {es:"Tríceps braquial", en:"Triceps brachii", region:"superior", accion:"Extensión del codo", ejercicio:"Extensión de codo con banda, 3 × 12"},
  flexores:   {es:"Flexores del antebrazo", en:"Forearm flexors", region:"superior", accion:"Flexión de muñeca y dedos", ejercicio:"Curl de muñeca, 3 × 15"},
  extensores: {es:"Extensores del antebrazo", en:"Forearm extensors", region:"superior", accion:"Extensión de muñeca y dedos", ejercicio:"Curl inverso de muñeca, 3 × 15"},
  iliopsoas:  {es:"Iliopsoas", en:"Iliopsoas", region:"inferior", accion:"Flexión de la cadera", ejercicio:"Marcha sentada con banda, 3 × 12"},
  gluteomayor:{es:"Glúteo mayor", en:"Gluteus maximus", region:"inferior", accion:"Extensión y rotación lateral de la cadera", ejercicio:"Puente de glúteo, 3 × 12"},
  gluteomedio:{es:"Glúteo medio", en:"Gluteus medius", region:"inferior", accion:"Abducción de la cadera y estabilidad pélvica", ejercicio:"Abducción en decúbito lateral, 3 × 12"},
  aductores:  {es:"Aductores", en:"Adductors", region:"inferior", accion:"Aducción de la cadera", ejercicio:"Apretar un balón entre las rodillas, 5 s × 12"},
  cuadriceps: {es:"Cuádriceps femoral", en:"Quadriceps femoris", region:"inferior", accion:"Extensión de la rodilla (el recto femoral también flexiona la cadera)", ejercicio:"Sentadilla parcial o extensión de rodilla, 3 × 12"},
  isquios:    {es:"Isquiotibiales", en:"Hamstrings", region:"inferior", accion:"Flexión de rodilla y extensión de cadera", ejercicio:"Curl de rodilla con banda, 3 × 12"},
  tibial:     {es:"Tibial anterior", en:"Tibialis anterior", region:"inferior", accion:"Dorsiflexión e inversión del pie", ejercicio:"Elevar la punta del pie con banda, 3 × 15"},
  gemelos:    {es:"Gastrocnemio", en:"Gastrocnemius", region:"inferior", accion:"Flexión plantar; ayuda a flexionar la rodilla", ejercicio:"Elevación de talones de pie, 3 × 15"},
  soleo:      {es:"Sóleo", en:"Soleus", region:"inferior", accion:"Flexión plantar", ejercicio:"Elevación de talones sentado, 3 × 15"}
};

const FUNCIONES = [
  ["support","Sostén","El esqueleto es el armazón del cuerpo: sostiene los tejidos blandos y da inserción a los tendones.","La columna vertebral sostiene el tronco."],
  ["shield","Protección","Resguarda órganos internos de lesiones.","El cráneo protege el encéfalo; la caja torácica, corazón y pulmones."],
  ["activity","Movimiento","Los huesos actúan como palancas y las articulaciones como puntos de apoyo cuando los músculos se contraen.","El bíceps tracciona el radio y flexiona el codo."],
  ["mineral","Homeostasis mineral","Almacena calcio y fósforo y los libera a la sangre según se necesiten.","Contiene cerca del 99 % del calcio corporal."],
  ["drop","Producción de células sanguíneas","La médula ósea roja realiza la hematopoyesis: eritrocitos, leucocitos y plaquetas.","En el adulto: pelvis, costillas, esternón y vértebras."],
  ["battery","Almacenamiento de triglicéridos","La médula ósea amarilla guarda adipocitos como reserva de energía.","Cavidad medular de los huesos largos."]
];

const PARTES_HUESO = [
  ["Epífisis","Extremos proximal y distal del hueso. Forman las articulaciones."],
  ["Metáfisis","Zona entre diáfisis y epífisis. En crecimiento contiene la placa epifisaria; en el adulto, la línea epifisaria."],
  ["Diáfisis","Cuerpo o eje largo del hueso; resiste las cargas."],
  ["Cartílago articular","Cartílago hialino que cubre la epífisis; reduce la fricción y absorbe impactos."],
  ["Hueso esponjoso","Trabéculas, sobre todo en las epífisis; aligera el hueso y aloja médula roja."],
  ["Hueso compacto","Capa densa y resistente, gruesa en la diáfisis."],
  ["Periostio","Membrana externa de tejido conectivo; nutre, protege, repara y permite la inserción de tendones y ligamentos."],
  ["Cavidad medular","Espacio dentro de la diáfisis que contiene médula amarilla en el adulto."],
  ["Endostio","Membrana delgada que reviste la cavidad medular; participa en el remodelado."]
];

const ARTICULACION = [
  ["Cartílago articular","Superficie lisa que disminuye la fricción y distribuye cargas."],
  ["Cápsula articular (membrana fibrosa)","Envuelve la articulación y le da estabilidad."],
  ["Membrana sinovial","Capa interna de la cápsula; secreta líquido sinovial."],
  ["Líquido sinovial","Lubrica y nutre el cartílago."],
  ["Cavidad sinovial","Espacio entre los huesos que permite el movimiento libre."],
  ["Ligamentos","Unen hueso con hueso y limitan movimientos excesivos."],
  ["Meniscos y discos","Fibrocartílago que mejora la congruencia y amortigua."],
  ["Bursas","Sacos con líquido que reducen la fricción entre tendones, piel y hueso."]
];

const CONTRACCION = [
  ["Impulso nervioso","El potencial de acción de la neurona motora llega al botón sináptico; entra Ca²⁺ a la terminal."],
  ["Liberación de acetilcolina","Las vesículas liberan acetilcolina (ACh) a la hendidura sináptica."],
  ["Potencial de acción muscular","La ACh se une a receptores nicotínicos, entra Na⁺ y se despolariza el sarcolema."],
  ["Túbulos T y retículo","El potencial viaja por los túbulos T y el retículo sarcoplásmico libera Ca²⁺."],
  ["Calcio y troponina","El Ca²⁺ se une a la troponina C; la tropomiosina se desplaza y descubre los sitios de unión de la actina."],
  ["Puentes cruzados","La cabeza de miosina, energizada (con ADP + Pi), se une a la actina."],
  ["Golpe de potencia","La cabeza gira, desliza la actina hacia la línea M y libera Pi y ADP."],
  ["Desprendimiento","Un nuevo ATP se une a la miosina y la separa de la actina."],
  ["Reenergización","La hidrólisis del ATP recoloca la cabeza. El ciclo se repite mientras haya Ca²⁺ y ATP."],
  ["Relajación","La acetilcolinesterasa degrada la ACh, la bomba SERCA regresa el Ca²⁺ al retículo y la tropomiosina vuelve a cubrir la actina."]
];

const MOVIMIENTOS = {
  cabeza:[["Flexión de cuello","ecm"],["Elevación mandibular (cerrar la boca)","masetero"],["Retracción mandibular","temporal"]],
  tronco:[["Flexión de tronco","recto"],["Extensión de columna","erector"],["Rotación de tronco","oblicuo"],["Aducción horizontal del hombro","pectoral"],["Extensión del hombro","dorsal"],["Retracción escapular","trapecio"]],
  superior:[["Abducción de hombro","deltoides"],["Flexión de codo","biceps"],["Extensión de codo","triceps"],["Flexión de muñeca","flexores"],["Extensión de muñeca","extensores"]],
  inferior:[["Flexión de cadera","iliopsoas"],["Extensión de cadera","gluteomayor"],["Abducción de cadera","gluteomedio"],["Aducción de cadera","aductores"],["Extensión de rodilla","cuadriceps"],["Flexión de rodilla","isquios"],["Dorsiflexión","tibial"],["Flexión plantar","gemelos"],["Flexión plantar (rodilla flexionada)","soleo"]]
};
const REGIONES = {cabeza:"Cabeza y cuello", tronco:"Tronco", superior:"Miembro superior", inferior:"Miembro inferior"};
