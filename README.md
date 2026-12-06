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
