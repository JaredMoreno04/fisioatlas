# FisioAtlas 3D
Proyecto educativo de fisioterapia: página de inicio, dashboard de información y atlas anatómico 3D interactivo.

## Tecnologías
HTML5, CSS3, JavaScript, WebGL y Bootstrap 5.3 (por CDN).

## Estructura
- `index.html` inicio · `dashboard.html` información · `atlas.html` visor 3D
- `css/estilos.css` diseño
- `js/fichas.js` huesos, reparos y fisiología de clase · `js/datos.js` textos · `js/componentes.js` músculos adicionales
- `js/malla.js` geometría 3D (generada) · `js/modelo.js` la carga · `js/motor3d.js` render
- `js/inicio.js` · `js/dashboard.js` · `js/atlas.js` lógica de cada página
- `fuente/` código que esculpe el modelo (`node fuente/generar.js`, solo si cambias formas o puntos señalados)
- `img/` logo, esquemas y miniaturas

El modelo 3D es una representación propia con fines educativos.


## Novedades de la versión 4
- Colores azul y celeste, íconos minimalistas (js/iconos.js) y buscador tipo paleta (Ctrl+K).
- Los tres modelos desprenden la pieza elegida (hueso, músculo) para girarla y moverla.
- Esqueleto: círculos numerados sobre cada reparo óseo (js/reparos.js); sin tarjetas. Botón inferior izquierdo: hueso largo.
- Muscular: círculos en las articulaciones que cruza el músculo; panel derecho con ejercicio de fortalecimiento, origen, inserción y composición (js/musculos_info.js). Botón inferior izquierdo: contracción muscular en 8 pasos (js/contraccion.js).
- Articulaciones: círculos en cada articulación y panel con dibujo y lista de componentes (js/articulaciones.js).
- El dashboard ya no incluye hueso largo, ejercicios ni contracción: están dentro del atlas 3D.

## Versión 5
- Se quitó el recuadro de capas musculares en los modelos óseo y componentes (solo existe en el muscular).
- Círculos de marcadores mucho más pequeños, sin borde.
- Panel de componentes más alto.
- Esqueleto del inicio sin ojos ni orejas (igual que el óseo) y cráneo rehecho (órbitas, apertura nasal, mentón y dientes) tomando como referencia una imagen real.

## Versión 6 (diseño del sistema muscular)
- Capa de fascia crema bajo los músculos (zonas blancas entre ellos: línea alba, fascia lumbar, tendones, cabeza, rodillas).
- Músculos más gruesos y de color salmón-rojo; glúteos y piernas más llenos.
- Ojos cerrados (párpados con línea de cierre) en el cuerpo muscular.
- Corregidas las zonas negras (normales invertidas) en abdomen y cara.
- En el modelo muscular los huesos quedan ocultos por defecto (se pueden activar en Filtrar).

## Versión 7
- Manos y pies completos en el cuerpo muscular (dedos, fascia, retináculos de muñeca y tobillo).
- Nuevos músculos clicables con información, ejercicio, zoom y desprendimiento: eminencia tenar, eminencia hipotenar, interóseos de la mano, abductor del dedo gordo, abductor del dedo pequeño, extensor corto de los dedos e interóseos del pie.
- Imágenes de las tarjetas de inicio (img/musculos.png, huesos.png, componentes.png) regeneradas con los modelos actuales.

## Versión 8
- Números de los reparos centrados dentro del círculo (óseo y componentes).
- Hoja de contracción muscular compacta: sin barra de desplazamiento.
- Sistema muscular: círculos en cada articulación; al tocarlos se resaltan (amarillo) los músculos que la forman y se listan sus movimientos.
- Cada movimiento (hombro, codo, muñeca, columna, cuello, ATM, cadera, rodilla, tobillo) anima el cuerpo, resalta los músculos que trabajan y muestra un ejercicio de fortalecimiento (con animación de otras extremidades cuando aplica, p. ej. empuje de pecho). Cada músculo también tiene botones de movimiento.
- Nuevo archivo js/movimientos.js.

### Versión 8.1 (animación y ejercicios)
- Lista de músculos por movimiento reemplazada por la información de clase (cuello, hombro, columna, codo, muñeca, cadera, rodilla, tobillo). Los músculos profundos sin parte propia en el modelo se muestran con círculo hueco (no se resaltan).
- Motor de animación mejorado: cada articulación mueve solo su región (ya no se deforman manos al mover piernas ni aparecen láminas estiradas), el músculo resaltado se abulta al contraerse y se admiten posturas de cuerpo completo (tumbado, colgado, sentado, inclinado) con accesorios (mancuernas, banco, barra).
- Cada movimiento tiene un ejercicio típico de gimnasio con postura, ejecución y errores a evitar; botón "Ejercicio / Movimiento aislado".
