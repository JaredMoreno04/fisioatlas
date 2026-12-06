/* Músculos adicionales del cuerpo completo (mismo formato que en datos.js) */
Object.assign(MUSCULOS,{
  frontal:{es:"Frontal",en:"Frontalis",region:"cabeza",accion:"Elevación de las cejas",ejercicio:"Elevar las cejas y sostener 3 s × 10"},
  orbicular:{es:"Orbicular de los ojos",en:"Orbicularis oculi",region:"cabeza",accion:"Cierre de los párpados",ejercicio:"Cierre suave de ojos, 3 s × 10"},
  cigomatico:{es:"Cigomático mayor",en:"Zygomaticus major",region:"cabeza",accion:"Eleva la comisura labial (sonreír)",ejercicio:"Sonrisa amplia sostenida, 3 s × 10"},
  orbboca:{es:"Orbicular de la boca",en:"Orbicularis oris",region:"cabeza",accion:"Cierre y protrusión de los labios",ejercicio:"Fruncir los labios, 3 s × 10"},
  escaleno:{es:"Escalenos",en:"Scalene muscles",region:"cabeza",accion:"Inclinación del cuello; ayudan a la inspiración",ejercicio:"Isométrico de inclinación lateral, 5 s × 8"},
  infraespinoso:{es:"Infraespinoso",en:"Infraspinatus",region:"superior",accion:"Rotación lateral del hombro",ejercicio:"Rotación externa con banda, 3 × 12"},
  serrato:{es:"Serrato anterior",en:"Serratus anterior",region:"tronco",accion:"Protracción y rotación superior de la escápula",ejercicio:"Flexión escapular contra la pared, 3 × 12"},
  braquial:{es:"Braquial",en:"Brachialis",region:"superior",accion:"Flexión del codo",ejercicio:"Curl martillo, 3 × 12"},
  braquiorradial:{es:"Braquiorradial",en:"Brachioradialis",region:"superior",accion:"Flexión del codo en posición neutra",ejercicio:"Curl con agarre neutro, 3 × 12"},
  palma:{es:"Músculos tenares",en:"Thenar muscles",region:"superior",accion:"Movimientos del pulgar, como la oposición",ejercicio:"Oposición pulgar-dedos, 3 × 10"},
  tfl:{es:"Tensor de la fascia lata y tracto iliotibial",en:"Tensor fasciae latae and iliotibial tract",region:"inferior",accion:"Abducción, flexión y rotación medial de la cadera",ejercicio:"Abducción de cadera con ligera flexión, 3 × 12"},
  sartorio:{es:"Sartorio",en:"Sartorius",region:"inferior",accion:"Flexión, abducción y rotación lateral de cadera; flexión de rodilla",ejercicio:"Elevar el talón hacia la rodilla contraria, 3 × 10"},
  gracil:{es:"Grácil",en:"Gracilis",region:"inferior",accion:"Aducción de cadera y flexión de rodilla",ejercicio:"Aducción con banda, 3 × 12"},
  peroneos:{es:"Peroneos",en:"Fibularis muscles",region:"inferior",accion:"Eversión del pie; ayudan a la flexión plantar",ejercicio:"Eversión con banda, 3 × 15"},
  extdedos:{es:"Extensor largo de los dedos",en:"Extensor digitorum longus",region:"inferior",accion:"Extensión de los dedos y dorsiflexión",ejercicio:"Elevar los dedos del pie, 3 × 15"}
});
Object.assign(MUSCULOS,{
  tenar:{es:"Eminencia tenar",en:"Thenar eminence",region:"superior",accion:"Abducción, flexión y oposición del pulgar",ejercicio:"Oposición del pulgar con banda elástica, 3 × 12"},
  hipotenar:{es:"Eminencia hipotenar",en:"Hypothenar eminence",region:"superior",accion:"Abducción, flexión y oposición del meñique",ejercicio:"Abrir el meñique contra una liga, 3 × 12"},
  interoseos:{es:"Interóseos de la mano",en:"Interossei of the hand",region:"superior",accion:"Abducción y aducción de los dedos; flexión de las articulaciones metacarpofalángicas",ejercicio:"Abrir y cerrar los dedos contra una liga, 3 × 15"},
  abd_hallux:{es:"Abductor del dedo gordo",en:"Abductor hallucis",region:"inferior",accion:"Abducción y flexión del dedo gordo; sostiene el arco medial",ejercicio:"Pie corto (acortar el pie sin encoger los dedos), 3 × 10"},
  abd_quinto:{es:"Abductor del dedo pequeño",en:"Abductor digiti minimi (foot)",region:"inferior",accion:"Abducción y flexión del 5.º dedo; sostiene el arco lateral",ejercicio:"Separar el 5.º dedo con una liga, 3 × 12"},
  ext_corto:{es:"Extensor corto de los dedos",en:"Extensor digitorum brevis",region:"inferior",accion:"Extensión de los dedos del pie",ejercicio:"Elevar los dedos sin despegar el talón, 3 × 15"},
  interoseos_pie:{es:"Interóseos del pie",en:"Interossei of the foot",region:"inferior",accion:"Abducción y aducción de los dedos del pie; flexión de las articulaciones metatarsofalángicas",ejercicio:"Separar y juntar los dedos del pie, 3 × 15"}
});
Object.assign(MUSCULOS,{
  occipital:{es:"Occipital (vientre posterior)",en:"Occipitalis",region:"cabeza",accion:"Tracciona hacia atrás el cuero cabelludo",ejercicio:"Elevar cejas y llevar el cuero cabelludo atrás, 3 s × 10"},
  procero:{es:"Prócer",en:"Procerus",region:"cabeza",accion:"Arruga la piel entre las cejas",ejercicio:"Fruncir el puente nasal, 3 s × 10"},
  nasal:{es:"Nasal",en:"Nasalis",region:"cabeza",accion:"Comprime y dilata las fosas nasales",ejercicio:"Abrir y cerrar las narinas, 3 s × 10"},
  elevador:{es:"Elevador del labio superior",en:"Levator labii superioris",region:"cabeza",accion:"Eleva el labio superior",ejercicio:"Mostrar los dientes superiores, 3 s × 10"},
  cigomaticomenor:{es:"Cigomático menor",en:"Zygomaticus minor",region:"cabeza",accion:"Eleva el labio superior",ejercicio:"Sonrisa suave elevando el labio, 3 s × 10"},
  buccinador:{es:"Buccinador",en:"Buccinator",region:"cabeza",accion:"Comprime la mejilla contra los dientes",ejercicio:"Soplar con resistencia o inflar mejillas, 5 s × 10"},
  risorio:{es:"Risorio",en:"Risorius",region:"cabeza",accion:"Lleva la comisura hacia lateral",ejercicio:"Sonrisa horizontal sostenida, 3 s × 10"},
  depresorangulo:{es:"Depresor del ángulo de la boca",en:"Depressor anguli oris",region:"cabeza",accion:"Desciende la comisura labial",ejercicio:"Bajar las comisuras, 3 s × 10"},
  depresorlabio:{es:"Depresor del labio inferior",en:"Depressor labii inferioris",region:"cabeza",accion:"Desciende el labio inferior",ejercicio:"Mostrar los dientes inferiores, 3 s × 10"},
  mentoniano:{es:"Mentoniano",en:"Mentalis",region:"cabeza",accion:"Eleva y protruye el labio inferior",ejercicio:"Subir el mentón (puchero), 3 s × 10"},
  esternohioideo:{es:"Esternohioideo",en:"Sternohyoid",region:"cabeza",accion:"Desciende el hueso hioides tras la deglución",ejercicio:"Deglución con esfuerzo, 3 × 8"},
  redondo:{es:"Redondo mayor",en:"Teres major",region:"superior",accion:"Extensión, aducción y rotación medial del hombro",ejercicio:"Remo con banda y codo pegado, 3 × 12"}
});
