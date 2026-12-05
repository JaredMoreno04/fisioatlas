/* ===== INFORMACIÓN DE CLASE (modo Esqueleto) =====
   Reparos: [nombre, para qué sirve]. Edita aquí si cambia algo. */
const R_VASOS="Permitir el paso de nervios y vasos.";
const R_INS="Inserción muscular o ligamentosa.";
const SANGRE="Producción sanguínea", MINERAL="Homeostasis mineral", TRIG="Almacenamiento de triglicéridos";
const FICHAS={
  neuro:{titulo:"Cráneo · Neurocráneo",huesos:["Frontal","Parietales","Temporales","Occipital","Esfenoides","Etmoides"],
    reparos:[["Fisura",R_VASOS],["Foramen",R_VASOS],["Conducto",R_VASOS],["Cresta",R_INS],["Fosa","Alojar o recibir estructuras."],["Meato","Permitir el paso de estructuras."],["Cóndilo","Participar en una articulación."]],
    fisio:["Sostén","Protección",MINERAL,SANGRE]},
  cara:{titulo:"Cara · Viscerocráneo",huesos:["Nasales","Maxilares","Cigomáticos","Mandíbula","Lagrimales","Palatinos","Cornetes nasales inferiores","Vómer"],
    reparos:[["Fosa","Alojar o recibir estructuras."],["Apófisis","Inserción, articulación o palanca."],["Línea","Inserción muscular."],["Cóndilo","Participar en una articulación."]],
    fisio:["Sostén",MINERAL]},
  columna:{titulo:"Columna vertebral",huesos:["Vértebras cervicales","Vértebras torácicas","Vértebras lumbares","Sacro","Coxis"],
    reparos:[["Surco","Participar en una articulación."],["Foramen",R_VASOS],["Faceta","Participar en articulaciones."],["Apófisis","Inserción, articulación o palanca."],["Espina",R_INS]],
    fisio:["Sostén","Protección","Movimiento",MINERAL,SANGRE]},
  escapula:{titulo:"Escápula",huesos:["Escápula"],
    reparos:[["Fosa","Alojar o recibir estructuras."],["Apófisis","Inserción, articulación o palanca."],["Espina",R_INS]],
    fisio:["Sostén","Movimiento","Hombros",MINERAL]},
  humero:{titulo:"Húmero",huesos:["Húmero"],
    reparos:[["Surco","Dar paso o alojar tendones, vasos o nervios."],["Tubérculo",R_INS],["Tuberosidad",R_INS],["Epicóndilo","Inserción de músculos y ligamentos."],["Cabeza","Participar principalmente en una articulación."]],
    fisio:["Sostén","Movimiento",MINERAL,SANGRE,TRIG]},
  radio:{titulo:"Radio",huesos:["Radio"],
    reparos:[["Surco","Dar paso o alojar tendones, vasos o nervios."],["Tuberosidad",R_INS],["Cabeza","Participar principalmente en una articulación."]],
    fisio:["Sostén","Movimiento",MINERAL,TRIG]},
  costillas:{titulo:"Costillas",huesos:["Costillas verdaderas","Costillas falsas","Costillas flotantes"],
    reparos:[["Faceta","Participar en articulaciones."],["Cabeza","Participar principalmente en una articulación."]],
    fisio:["Sostén","Protección","Movimiento",MINERAL,SANGRE]},
  pelvis:{titulo:"Pelvis",huesos:["Ilion","Isquion","Pubis"],
    reparos:[["Foramen",R_VASOS],["Tuberosidad",R_INS],["Cresta",R_INS],["Espina",R_INS]],
    fisio:["Sostén","Protección","Movimiento",MINERAL,SANGRE]},
  femur:{titulo:"Fémur",huesos:["Fémur"],
    reparos:[["Línea","Inserción muscular."],["Epicóndilo","Inserción de músculos y ligamentos."],["Cóndilo","Participar en una articulación."],["Cabeza","Participar principalmente en una articulación."]],
    fisio:["Sostén","Movimiento",MINERAL,SANGRE,TRIG]},
  tibia:{titulo:"Tibia",huesos:["Tibia"],
    reparos:[["Tubérculo",R_INS],["Tuberosidad",R_INS],["Cresta",R_INS],["Línea","Inserción muscular."],["Espina",R_INS],["Cóndilo","Participar en una articulación."]],
    fisio:["Sostén","Movimiento",MINERAL,SANGRE,TRIG]}
};
