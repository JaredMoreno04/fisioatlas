/* ===== ARTICULACIONES: datos + dibujo esquemático de sus componentes =====
   pos = centro de la articulación en el modelo 3D (lado izquierdo; el derecho se refleja)
   duenio = hueso sobre el que se dibuja el círculo
   comp = [nombre, para qué sirve, x, y] ; x,y = lugar del número en el dibujo (360 × 300) */
const ARTIC={
  atm:{es:"Articulación temporomandibular",en:"Temporomandibular joint",tipo:"Sinovial bicondílea con disco articular",huesos:"Temporal y mandíbula",
    mov:"Apertura y cierre de la boca, protrusión, retrusión y movimientos laterales (masticación).",pos:[5.3,158.2,.3],duenio:"mandibula",
    comp:[["Cóndilo mandibular y fosa temporal","Superficies óseas que se articulan. El cóndilo se desliza sobre la eminencia articular al abrir la boca.",210,126],
      ["Disco articular","Fibrocartílago que divide la articulación en dos cavidades y amortigua la masticación.",205,92],
      ["Cavidad sinovial superior","Permite el deslizamiento (traslación) del disco y el cóndilo.",150,84],
      ["Cavidad sinovial inferior","Permite el giro (bisagra) del cóndilo bajo el disco.",245,106],
      ["Cápsula articular","Envuelve la articulación; es laxa y se une al borde del disco.",285,100],
      ["Ligamento temporomandibular (lateral)","Refuerzo principal; limita el desplazamiento posterior y el exceso de apertura.",258,150],
      ["Tendón del pterigoideo lateral","Se inserta en el cuello del cóndilo y en el disco; lo lleva hacia delante al abrir.",118,128],
      ["Ligamentos accesorios","Estilomandibular y esfenomandibular: suspenden la mandíbula y limitan su movimiento.",160,215]],
    dib:()=>`<path class="hu" d="M30 8H335V72C305 62 288 46 262 60C240 76 214 58 192 60C168 62 150 86 118 86C86 86 56 80 30 70Z"/>
      <path class="hu" d="M168 160C150 120 188 108 222 112C258 116 276 142 258 164L270 292H196L184 190Z"/>
      <path class="liq" d="M130 84C160 86 178 62 198 62C222 62 238 82 268 70C262 86 236 92 214 92C180 92 154 100 130 84Z"/>
      <path class="liq" d="M168 118C190 108 236 106 262 122C240 126 200 124 168 118Z"/>
      <path class="cf" d="M142 96C168 100 186 74 206 74C226 74 242 94 268 86C262 106 236 112 210 108C178 106 158 112 142 96Z" style="fill:#b9a8ff;stroke:#8472e0"/>
      <path class="ca" d="M176 134C190 118 238 114 256 134" style="stroke-width:5"/>
      <path class="cap" d="M118 60C140 74 160 66 180 60M150 100C140 118 156 150 176 152M284 70C310 100 292 140 262 156"/>
      <path class="lg" d="M300 64C290 100 270 124 252 146"/>
      <path class="td" d="M60 150C92 144 120 134 168 128"/>
      <path class="lg" d="M150 176C170 196 188 214 196 236M92 222C130 224 160 226 196 232" style="stroke-width:4"/>`},
  hombro:{es:"Articulación glenohumeral (hombro)",en:"Glenohumeral (shoulder) joint",tipo:"Sinovial esferoidea (enartrosis)",huesos:"Escápula (cavidad glenoidea) y húmero (cabeza)",
    mov:"Flexión, extensión, abducción, aducción, rotación medial y lateral y circunducción. Es la articulación más móvil del cuerpo.",pos:[17.2,138.6,-.8],duenio:"humero",
    comp:[["Cartílago articular","Cubre la cabeza del húmero y la glenoides; reduce la fricción y reparte las cargas.",166,140],
      ["Cápsula articular","Envuelve la articulación; es laxa para permitir gran movilidad.",262,160],
      ["Membrana y líquido sinovial","Revisten la cápsula, lubrican y nutren el cartílago.",214,186],
      ["Rodete glenoideo (labrum)","Anillo fibrocartilaginoso que profundiza la cavidad glenoidea y da estabilidad.",148,176],
      ["Ligamentos glenohumerales","Refuerzan la cápsula por delante y limitan la rotación lateral extrema.",172,166],
      ["Ligamento coracoacromial","Forma el arco coracoacromial sobre la cabeza del húmero.",148,56],
      ["Manguito rotador (tendón del supraespinoso)","Tendones que centran y estabilizan la cabeza humeral durante el movimiento.",236,98],
      ["Bursa subacromial","Saco con líquido que reduce la fricción entre el acromion y el manguito.",214,70],
      ["Tendón de la cabeza larga del bíceps","Pasa por el surco intertubercular y ayuda a estabilizar la cabeza humeral.",192,132]],
    dib:()=>`<path class="hu" d="M92 62C118 52 146 62 148 90L152 170C138 194 106 198 90 178C84 140 86 100 92 62Z"/>
      <path class="hu" d="M163 130C165 98 195 88 222 98C252 108 260 142 246 166L254 294H178L180 190C168 176 162 154 163 130Z"/>
      <path class="liq" d="M144 80C186 50 250 70 260 126L262 190C220 214 160 208 140 178Z"/>
      <path class="hu" d="M118 40C170 14 252 18 288 52L284 68C240 48 178 50 132 72Z"/>
      <path class="hu" d="M104 66C94 84 106 100 130 98L134 82Z"/>
      <path class="ca" d="M148 94C156 124 154 150 148 168M168 112C160 128 162 148 174 166" style="stroke-width:6"/>
      <path class="mn" d="M146 86L158 94L146 104ZM148 160L160 168L148 178Z"/>
      <path class="cap" d="M140 70C190 40 250 64 262 120L262 190C220 214 160 208 138 176"/>
      <path class="td" d="M170 104C192 84 232 86 250 110"/>
      <path class="bu" d="M178 70a36 9 0 1 0 72 0a36 9 0 1 0-72 0Z" style="transform:translate(-2px,0)"/>
      <path class="lg" d="M126 84C132 66 142 58 154 54"/>
      <path class="lg" d="M152 122C170 132 178 142 190 152" style="stroke-width:5"/>
      <path class="td" d="M150 98C160 104 180 124 196 190" style="stroke-width:4"/>`},
  codo:{es:"Articulación del codo",en:"Elbow joint",tipo:"Sinovial: bisagra (húmero-cubital) y trocoide (radio-cubital proximal)",huesos:"Húmero, cúbito y radio",
    mov:"Flexión y extensión del codo; pronación y supinación del antebrazo.",pos:[24.3,107.3,-1.2],duenio:"humero",
    comp:[["Cartílago articular","Cubre la tróclea, el cóndilo del húmero y las cavidades del cúbito y radio.",180,140],
      ["Cápsula articular","Una sola cápsula rodea las tres articulaciones del codo.",262,118],
      ["Membrana y líquido sinovial","Lubrican la articulación y nutren el cartílago.",150,128],
      ["Ligamento colateral ulnar (medial)","Estabiliza el codo contra fuerzas en valgo (hacia fuera).",124,126],
      ["Ligamento colateral radial (lateral)","Estabiliza el codo contra fuerzas en varo y sostiene la cabeza del radio.",238,124],
      ["Ligamento anular del radio","Rodea la cabeza radial y la mantiene contra el cúbito al pronar y supinar.",216,164],
      ["Bursa olecraniana","Amortigua la punta del olécranon bajo la piel.",110,172],
      ["Tendones del bíceps y del tríceps","El bíceps flexiona (se inserta en el radio) y el tríceps extiende (se inserta en el olécranon).",236,206]],
    dib:()=>`<path class="hu" d="M112 8H248L256 86C258 122 224 142 182 138C140 142 108 122 108 88Z"/>
      <path class="hu" d="M118 156C136 142 178 142 190 158L178 294H136L124 196Z"/>
      <path class="hu" d="M200 152C200 138 238 138 242 152L236 294H206Z"/>
      <path class="liq" d="M110 100C108 130 136 144 182 144C228 144 258 128 258 100C250 150 112 150 110 100Z"/>
      <path class="cap" d="M104 70C100 130 130 170 190 170C250 170 266 130 262 70"/>
      <path class="ca" d="M126 124C150 142 210 142 238 124" style="stroke-width:6"/>
      <path class="lg" d="M112 96C118 118 124 140 130 160" style="stroke-width:9"/>
      <path class="lg" d="M248 96C246 118 240 138 238 154" style="stroke-width:6"/>
      <path class="lg" d="M196 160C214 150 232 150 244 162" style="stroke-width:6"/>
      <path class="bu" d="M92 168a14 24 0 1 0 28 0a14 24 0 1 0-28 0Z"/>
      <path class="td" d="M222 204C228 190 232 180 232 168"/>
      <path class="td" d="M98 60C112 70 118 82 124 100M150 22L150 8" style="stroke-width:7;opacity:.9"/>`},
  muneca:{es:"Articulación de la muñeca (radiocarpiana)",en:"Wrist (radiocarpal) joint",tipo:"Sinovial elipsoidea (condílea)",huesos:"Radio, disco articular y huesos del carpo (escafoides, semilunar, piramidal)",
    mov:"Flexión, extensión, desviación radial y cubital y circunducción de la mano.",pos:[27.4,81.4,1.2],duenio:"radio",
    comp:[["Cartílago articular","Cubre la superficie distal del radio y las caras proximales de los huesos del carpo.",214,128],
      ["Cápsula articular","Envuelve la articulación radiocarpiana y se refuerza con ligamentos.",290,140],
      ["Membrana y líquido sinovial","Lubrican la articulación y nutren el cartílago.",190,150],
      ["Disco articular (complejo fibrocartilaginoso triangular)","Amortigua y estabiliza la unión del cúbito con el carpo.",134,118],
      ["Ligamento colateral radial","Une el radio con el escafoides y limita la desviación cubital.",270,118],
      ["Ligamento colateral ulnar","Une el cúbito con el piramidal y limita la desviación radial.",96,128],
      ["Ligamentos radiocarpianos palmares","Son los más fuertes; impiden que el carpo se desplace hacia delante.",180,176],
      ["Retináculo flexor y tendones","Mantiene los tendones flexores en el túnel del carpo; el nervio mediano pasa por debajo.",200,222]],
    dib:()=>`<path class="hu" d="M170 8H262L270 104C250 124 196 126 176 108Z"/>
      <path class="hu" d="M88 8H146L150 102L96 108Z"/>
      <path class="liq" d="M150 114C170 130 262 130 274 112L286 168L120 170Z"/>
      ${[[142,148,26,20],[184,142,34,24],[224,144,32,24],[262,150,26,22],[130,186,28,22],[166,184,28,22],[206,184,32,24],[246,188,30,24]].map(([x,y,w,h])=>`<ellipse class="hu" cx="${x}" cy="${y}" rx="${w/2}" ry="${h/2}"/>`).join("")}
      <path class="mn" d="M116 108C128 124 160 126 170 112L166 100C146 108 130 106 118 98Z"/>
      <path class="cap" d="M84 100C100 140 120 176 150 176M290 100C300 140 290 176 270 178"/>
      <path class="ca" d="M174 112C200 128 246 128 268 112" style="stroke-width:5"/>
      <path class="lg" d="M268 110C282 128 280 144 268 156M96 104C92 124 110 142 124 146"/>
      <path class="lg" d="M160 118L150 168M200 124L196 170M238 124L240 170" style="stroke-width:4"/>
      <path class="td" d="M70 236C120 218 240 218 300 236" style="stroke-width:12;opacity:.85"/>
      ${[0,1,2,3].map(i=>`<path class="hu" d="M${108+i*40} 210L${116+i*40} 292H${100+i*40}Z"/>`).join("")}`},
  columna:{es:"Articulaciones de la columna (segmento intervertebral)",en:"Spinal joints (vertebral motion segment)",tipo:"Anfiartrosis (disco) y sinoviales planas (articulaciones facetarias)",huesos:"Dos vértebras consecutivas y su disco intervertebral",
    mov:"Flexión, extensión, inclinación lateral y rotación; amortigua cargas y protege la médula espinal.",pos:[0,106.8,-2.4],duenio:"lumbar",
    comp:[["Disco intervertebral: anillo fibroso","Anillos de fibrocartílago que resisten la tensión y mantienen el núcleo en su sitio.",92,142],
      ["Disco intervertebral: núcleo pulposo","Centro gelatinoso rico en agua; reparte y amortigua la compresión.",120,142],
      ["Platillos vertebrales (cartílago)","Capa de cartílago que une el disco con el cuerpo vertebral y lo nutre.",120,112],
      ["Ligamento longitudinal anterior","Recorre el frente de los cuerpos; limita la extensión.",58,142],
      ["Ligamento longitudinal posterior","Recorre el dorso de los cuerpos; limita la flexión y contiene al disco.",166,142],
      ["Articulación facetaria (cigapofisaria)","Articulación sinovial con cápsula y cartílago; guía la dirección del movimiento.",212,140],
      ["Ligamento amarillo","Elástico, une las láminas; ayuda a volver a la postura erguida.",196,168],
      ["Ligamentos interespinoso y supraespinoso","Unen las espinosas y limitan la flexión excesiva.",292,150],
      ["Raíz nerviosa y médula espinal","Pasan por el conducto vertebral y por el foramen intervertebral.",180,100]],
    dib:()=>`<rect class="hu" x="70" y="20" width="100" height="90" rx="18"/><rect class="hu" x="70" y="172" width="100" height="100" rx="18"/>
      <path class="hu" d="M170 40L210 46L330 62L326 90L206 84L178 98Z"/><path class="hu" d="M170 232L210 226L330 232L328 262L206 252L178 244Z"/>
      <path class="hu" d="M186 108C198 112 226 114 232 122L228 150L204 140Z"/><path class="hu" d="M186 176C198 172 226 170 232 162L230 148L206 150Z"/>
      <rect x="64" y="108" width="112" height="66" rx="22" style="fill:#a8c7ff;stroke:#5f8fe0;stroke-width:2"/>
      <ellipse cx="120" cy="141" rx="34" ry="19" style="fill:#e4f0ff;stroke:#7ba6ee;stroke-width:2"/>
      <path d="M78 140C92 118 148 118 162 140M78 140C92 164 148 164 162 140" style="fill:none;stroke:#5f8fe0;stroke-width:1.5"/>
      <rect class="ca" x="72" y="108" width="96" height="6" rx="3" style="stroke:none;fill:#7fd0ff"/><rect x="72" y="168" width="96" height="6" rx="3" style="fill:#7fd0ff"/>
      <path class="lg" d="M58 40L58 244" style="stroke-width:9"/><path class="lg" d="M172 52L172 232" style="stroke-width:5"/>
      <path class="cap" d="M190 124C214 114 236 118 238 140C236 162 214 168 190 156"/>
      <path class="ca" d="M200 130C214 122 228 126 230 140" style="stroke-width:4"/>
      <path class="lg" d="M196 112L196 176" style="stroke-width:8;stroke:#e6c04a"/>
      <path class="lg" d="M300 84L300 232M326 66L324 236" style="stroke-width:5"/>
      <path class="ner" d="M186 22L186 288" style="stroke:#f0e0a0;stroke-width:12;opacity:.85"/><circle cx="198" cy="140" r="9" style="fill:#ffe27a;stroke:#d4a93a;stroke-width:2"/>`},
  cadera:{es:"Articulación coxofemoral (cadera)",en:"Hip joint",tipo:"Sinovial esferoidea (enartrosis)",huesos:"Hueso coxal (acetábulo) y fémur (cabeza)",
    mov:"Flexión, extensión, abducción, aducción, rotación medial y lateral y circunducción; soporta el peso del tronco.",pos:[10.6,91.8,.8],duenio:"femur",
    comp:[["Cartílago articular","Cubre la cabeza femoral y la superficie semilunar del acetábulo.",196,118],
      ["Cápsula articular","Gruesa y resistente; rodea la cabeza y el cuello del fémur.",282,128],
      ["Membrana y líquido sinovial","Lubrican la articulación y nutren el cartílago.",150,142],
      ["Rodete acetabular (labrum)","Anillo de fibrocartílago que profundiza el acetábulo y sella la articulación.",120,110],
      ["Ligamento de la cabeza femoral","Lleva un pequeño vaso sanguíneo a la cabeza del fémur.",172,102],
      ["Ligamento iliofemoral","El más fuerte del cuerpo; limita la extensión de la cadera.",230,92],
      ["Ligamentos pubofemoral e isquiofemoral","Refuerzan la cápsula por debajo y por detrás; limitan abducción y rotación.",160,176],
      ["Bursa trocantérica","Reduce la fricción entre el trocánter mayor y la fascia lata o el glúteo.",300,196]],
    dib:()=>`<path class="hu" d="M40 8H250L262 60C236 100 150 160 100 124L70 76Z"/>
      <path class="hu" d="M158 130C170 98 228 100 252 130C262 160 240 186 206 188C174 190 150 160 158 130Z"/>
      <path class="hu" d="M176 176C196 200 252 200 278 176L300 214L282 294H222L212 220Z"/>
      <path class="liq" d="M110 118C140 150 214 170 264 150L270 190C230 216 168 200 150 176Z"/>
      <path class="ca" d="M112 112C138 140 172 150 196 146M176 118C200 108 232 112 248 130" style="stroke-width:6"/>
      <path class="mn" d="M104 104L122 112L114 126ZM182 100L196 110L186 120Z" style="opacity:.95"/>
      <path class="cap" d="M96 126C140 176 200 224 292 198M110 112C150 90 228 90 268 130"/>
      <path class="lg" d="M200 138C190 126 182 118 168 110" style="stroke-width:5"/>
      <path class="lg" d="M120 84C170 78 210 96 246 152" style="stroke-width:11"/>
      <path class="lg" d="M118 150C150 178 176 186 200 188M92 116C100 150 130 180 170 194" style="stroke-width:6"/>
      <path class="bu" d="M276 196a14 24 0 1 0 28 0a14 24 0 1 0-28 0Z"/>`},
  rodilla:{es:"Articulación de la rodilla",en:"Knee joint",tipo:"Sinovial bicondílea (bisagra modificada) y plana (femoropatelar)",huesos:"Fémur, tibia y rótula (el peroné no participa)",
    mov:"Flexión, extensión y una pequeña rotación cuando está flexionada.",pos:[9.9,46.6,.4],duenio:"femur",
    comp:[["Cartílago articular","Cubre los cóndilos femorales, la meseta tibial y la cara posterior de la rótula.",150,134],
      ["Cápsula articular","Rodea la articulación; la membrana sinovial es la más extensa del cuerpo.",266,126],
      ["Membrana y líquido sinovial","Lubrican y nutren el cartílago; llenan la cavidad articular.",204,120],
      ["Meniscos medial y lateral","Fibrocartílagos en forma de C que amortiguan y mejoran el encaje entre fémur y tibia.",118,156],
      ["Ligamento cruzado anterior (LCA)","Evita que la tibia se deslice hacia delante y controla la rotación.",202,146],
      ["Ligamento cruzado posterior (LCP)","Evita que la tibia se deslice hacia atrás.",158,146],
      ["Ligamento colateral medial (LCM)","Estabiliza la cara interna contra fuerzas en valgo.",108,206],
      ["Ligamento colateral lateral (LCL)","Estabiliza la cara externa contra fuerzas en varo.",262,196],
      ["Ligamento patelar y bursas","Une la rótula con la tibia; las bursas prepatelar e infrapatelar reducen la fricción.",180,232]],
    dib:()=>`<path class="hu" d="M110 6H250L258 84C252 126 218 150 180 146C142 150 108 126 102 86Z"/>
      <path class="hu" d="M114 172C152 162 208 162 246 172L236 294H126Z"/>
      <path class="hu" d="M250 196H280L276 294H254Z"/>
      <ellipse cx="180" cy="62" rx="34" ry="30" style="fill:#f4ead2;stroke:#a78f5c;stroke-width:2;opacity:.75"/>
      <path class="liq" d="M104 90C104 130 140 156 180 154C220 156 256 130 256 90C250 128 112 128 104 90Z"/>
      <path class="cap" d="M96 80C94 130 130 176 180 176C230 176 270 130 264 80"/>
      <path class="ca" d="M112 112C130 136 160 146 180 144C204 146 232 136 248 112" style="stroke-width:6"/>
      <path class="mn" d="M108 158C108 138 148 142 168 160C150 176 114 178 108 158ZM252 158C252 138 212 142 192 160C210 176 246 178 252 158Z"/>
      <path class="lg" d="M170 100L196 162M192 98L166 162" style="stroke-width:7"/>
      <path class="lg" d="M108 96C112 140 118 200 124 238" style="stroke-width:11"/>
      <path class="lg" d="M254 98C256 140 264 170 266 196" style="stroke-width:6"/>
      <path class="td" d="M180 96L180 228" style="stroke-width:10"/>
      <path class="bu" d="M146 104a12 8 0 1 0 24 0a12 8 0 1 0-24 0Z M192 206a14 10 0 1 0 28 0a14 10 0 1 0-28 0Z" style="opacity:.9"/>
      <path class="td" d="M180 8L180 34" style="stroke-width:12;opacity:.9"/>`},
  tobillo:{es:"Articulación del tobillo (talocrural)",en:"Ankle (talocrural) joint",tipo:"Sinovial: bisagra (tróclea)",huesos:"Tibia, peroné (maléolos) y astrágalo",
    mov:"Flexión dorsal y flexión plantar del pie (la inversión y eversión ocurren en la articulación subastragalina).",pos:[9.6,6.6,.4],duenio:"tibia",
    comp:[["Cartílago articular","Cubre la tróclea del astrágalo y la superficie inferior de la tibia y los maléolos.",196,150],
      ["Cápsula articular","Envuelve la mortaja tibioperonea y el astrágalo; es delgada por delante y por detrás.",290,154],
      ["Membrana y líquido sinovial","Lubrican y nutren el cartílago.",168,158],
      ["Ligamento deltoideo (medial)","Abanico muy fuerte que estabiliza el lado interno; limita la eversión.",110,170],
      ["Ligamento talofibular anterior","El más lesionado en los esguinces de tobillo por inversión.",262,176],
      ["Ligamento calcaneofibular","Estabiliza el lado externo entre el peroné y el calcáneo.",250,216],
      ["Ligamento talofibular posterior","Resiste el desplazamiento posterior del astrágalo.",232,150],
      ["Sindesmosis tibioperonea","Ligamentos que mantienen unidos tibia y peroné en la mortaja.",240,102],
      ["Tendón calcáneo (de Aquiles) y bursa retrocalcánea","Transmite la fuerza del tríceps sural; la bursa lo protege del calcáneo.",322,150]],
    dib:()=>`<path class="hu" d="M118 8H218L222 112C210 142 160 144 138 122L122 164L110 128Z"/>
      <path class="hu" d="M236 8H274L280 150L262 190L244 150Z"/>
      <path class="hu" d="M132 156C164 138 232 136 250 160L258 208C226 232 166 232 130 208Z"/>
      <path class="hu" d="M112 232H258L282 262L270 288L108 290Z"/>
      <path class="liq" d="M136 130C168 144 216 142 240 130L252 164C226 144 164 146 134 164Z"/>
      <path class="cap" d="M118 118C112 150 108 180 120 216M262 150C300 160 300 200 284 232"/>
      <path class="ca" d="M138 142C168 130 224 130 246 150" style="stroke-width:6"/>
      <path class="lg" d="M122 164C112 190 120 210 138 232M122 164C150 190 170 210 186 232M122 164C132 190 134 206 136 220" style="stroke-width:5"/>
      <path class="lg" d="M262 190C262 170 262 160 258 154" style="stroke-width:6"/>
      <path class="lg" d="M262 190C260 210 252 224 240 234" style="stroke-width:6"/>
      <path class="lg" d="M252 150C240 160 232 166 228 168" style="stroke-width:5"/>
      <path class="lg" d="M228 88L252 92M226 112L252 118" style="stroke-width:6"/>
      <path class="td" d="M326 10C330 80 322 180 296 262" style="stroke-width:16;opacity:.9"/>
      <path class="bu" d="M286 230a12 24 0 1 0 22 0a12 24 0 1 0-22 0Z" style="transform:translate(-8px,-2px)"/>`}
};
const ARTIC_ORDEN=["atm","hombro","codo","muneca","columna","cadera","rodilla","tobillo"];

/* Articulación sinovial en general (para el botón de la parte inferior) */
const SINOVIAL_GENERAL={
  es:"Articulación sinovial (esquema general)",
  comp:[["Cartílago articular","Superficie lisa que disminuye la fricción y distribuye cargas.",150,126],
    ["Cápsula articular (membrana fibrosa)","Envuelve la articulación y le da estabilidad.",290,100],
    ["Membrana sinovial","Capa interna de la cápsula; secreta líquido sinovial.",262,150],
    ["Líquido sinovial","Lubrica y nutre el cartílago.",190,150],
    ["Cavidad sinovial","Espacio entre los huesos que permite el movimiento libre.",216,150],
    ["Ligamentos","Unen hueso con hueso y limitan movimientos excesivos.",90,104],
    ["Meniscos y discos","Fibrocartílago que mejora la congruencia y amortigua.",110,150],
    ["Bursas","Sacos con líquido que reducen la fricción entre tendones, piel y hueso.",300,200]],
  dib:()=>`<path class="hu" d="M110 8H250L258 86C250 126 214 140 180 138C146 140 110 126 102 88Z"/>
    <path class="hu" d="M116 170C152 162 208 162 244 170L236 294H124Z"/>
    <path class="liq" d="M104 100C112 144 248 144 258 100L262 190C228 172 134 172 100 190Z"/>
    <path class="ca" d="M112 112C130 134 160 142 180 140C204 142 232 134 248 112M120 178C150 170 210 170 240 178" style="stroke-width:6"/>
    <path class="mn" d="M104 154C104 140 144 146 162 160C146 172 108 172 104 154ZM256 154C256 140 216 146 198 160C214 172 252 172 256 154Z"/>
    <path class="cap" d="M92 70C86 120 92 170 108 210M268 70C274 120 268 170 252 210"/>
    <path class="lg" d="M96 80C92 120 98 160 106 200" style="stroke-width:8"/>
    <path class="bu" d="M286 190a14 22 0 1 0 28 0a14 22 0 1 0-28 0Z"/>`
};

/* Dibujo completo (SVG) con los números sobre cada componente */
function dibujoArticulacion(a){
  const base=`<defs><linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6edd6"/><stop offset="1" stop-color="#d5c298"/></linearGradient></defs>`;
  const pines=a.comp.map(([n,d,x,y],i)=>`<g class="pin" data-i="${i}" tabindex="0"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y+4}">${i+1}</text></g>`).join("");
  return `<svg viewBox="0 0 360 300" role="img" aria-label="${a.es}">${base}${a.dib()}${pines}</svg>`;
}

/* Columna cervical: mismo esquema del segmento intervertebral, con otra posición y texto */
ARTIC.cervical={...ARTIC.columna,es:"Articulaciones de la columna cervical",en:"Cervical spine joints",
  tipo:"Anfiartrosis (discos) y sinoviales (facetarias, atlantooccipital y atlantoaxoidea)",huesos:"Occipital, atlas (C1), axis (C2) y vértebras C3–C7",
  mov:"Flexión, extensión, inclinación y rotación de la cabeza y el cuello (el atlas permite el “sí” y el axis el “no”).",pos:[0,149.6,-3.2],duenio:"cervical"};
ARTIC_ORDEN.splice(5,0,"cervical");
