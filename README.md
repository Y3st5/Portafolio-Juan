# Y3st - Portafolio

Sitio estático (HTML, CSS y JavaScript, sin build) con un portafolio bilingüe ES/EN, un fondo topográfico Three.js y una biblioteca de proyectos basada en JSON.

## Añadir proyectos

Toda la vitrina se genera desde [`projects.json`](./projects.json). Para publicar un proyecto nuevo basta con añadir un objeto dentro de `projects`, sin tocar el HTML.

### Categorías

Las categorías actuales son:

| `id` | Español | English |
| --- | --- | --- |
| `videojuegos` | Videojuegos | Games |
| `simulaciones` | Simulaciones | Simulations |
| `shaders-tech` | Shaders / Tech | Shaders / Tech |

Cada categoría crea automáticamente su botón de filtro. Si añades una categoría nueva al array `categories`, el filtro aparece solo. Si usas una categoría no declarada en un proyecto, la web crea un filtro de respaldo con ese `id` como nombre.

### Estructura de un proyecto

```json
{
  "id": "mi-proyecto",
  "category": "videojuegos",
  "layout": "standard",
  "visual": "generic",
  "mediaCode": "GAME.04",
  "engine": "UNITY",
  "tech": {
    "es": "Unity · C# · Sistemas de combate",
    "en": "Unity · C# · Combat systems"
  },
  "tags": {
    "es": "VIDEOJUEGO // RPG",
    "en": "GAME // RPG"
  },
  "preview": {
    "es": "DEMO JUGABLE",
    "en": "PLAYABLE DEMO"
  },
  "title": {
    "es": "Nombre del proyecto",
    "en": "Project name"
  },
  "description": {
    "es": "Descripción breve para la tarjeta.",
    "en": "Short description for the card."
  },
  "specs": ["GAMEPLAY", "C#", "UNITY"],
  "link": {
    "url": "https://github.com/usuario/repositorio",
    "label": {
      "es": "GitHub",
      "en": "GitHub"
    }
  },
  "details": {
    "es": {
      "challenge": "Reto técnico del proyecto.",
      "solution": "Arquitectura y solución aplicada.",
      "metrics": "Resultado o telemetría."
    },
    "en": {
      "challenge": "Technical challenge of the project.",
      "solution": "Architecture and solution applied.",
      "metrics": "Result or telemetry."
    }
  }
}
```

### Campos

- `id`: identificador único, sin espacios. Se usa para abrir la ficha técnica.
- `category`: uno de los `id` del array `categories`.
- `layout`: `featured` (tarjeta grande), `standard` (tarjeta normal) o `wide` (fila completa).
- `visual`: `sweetdream`, `gremios`, `whatif`, `fastwaiter`, `fluid`, `boids` o cualquier otro valor para usar el arte genérico.
- `mediaCode` y `engine`: etiquetas cortas que aparecen sobre la portada.
- `tech`: texto técnico de la tarjeta y de la ficha. Acepta un string o un objeto `{ "es": "...", "en": "..." }`.
- `tags`, `preview`, `title`, `description`: textos bilingües. También aceptan un string si es igual en ambos idiomas.
- `specs`: etiquetas cortas de la tarjeta.
- `link.url`: URL opcional. Si está vacía, el enlace no se muestra. Si se rellena, se abre en una pestaña nueva.
- `details`: contenido de la ficha técnica en español e inglés.
- `page`: página propia del proyecto (por ejemplo `./juegos/sweet-dream.html` o `./juegos/duelo-de-gremios.html`). Si existe, la tarjeta enlaza a ella en lugar de abrir el modal.

### Ficha con capturas

Los proyectos que incluyen `media` abren una ficha ampliada con galería, descripción y datos del juego. Los proyectos sin `media` conservan la ficha técnica compacta. [`sweet-dream`](./projects.json), [`duelo-de-gremios`](./projects.json), [`what-if`](./projects.json) y [`fast-waiter`](./projects.json) son los ejemplos completos; su material vive en `assets/sweet-dream/`, `assets/duelo-de-gremios/`, `assets/what-if/` y `assets/fast-waiter/`.

```json
"media": {
  "video": {
    "src": "./assets/mi-proyecto/trailer.mp4",
    "poster": "./assets/mi-proyecto/poster.webp",
    "type": "video/mp4",
    "duration": "00:12",
    "caption": { "es": "Tráiler de gameplay.", "en": "Gameplay trailer." }
  },
  "gallery": [
    {
      "src": "./assets/mi-proyecto/shot-01.webp",
      "alt": { "es": "Descripción de la captura.", "en": "Screenshot description." },
      "caption": { "es": "Secuencia de apertura", "en": "Opening sequence" }
    }
  ]
},
"sheet": {
  "eyebrow": { "es": "DEMO EN DESARROLLO // BUILD 0.1", "en": "WORK IN PROGRESS // BUILD 0.1" },
  "overview": { "es": "Descripción larga del juego.", "en": "Long game overview." },
  "facts": [
    { "label": { "es": "Género", "en": "Genre" }, "value": { "es": "Terror", "en": "Horror" } }
  ],
  "features": [
    { "title": { "es": "Sistema", "en": "System" }, "text": { "es": "Detalle del sistema.", "en": "System detail." } }
  ],
  "tech": [
    { "label": { "es": "Motor", "en": "Engine" }, "value": "Unity" }
  ],
  "note": { "es": "Material del proyecto.", "en": "Project material." }
}
```

- `media.video`: `src` y `poster` aceptan rutas relativas (`./assets/...`) o URLs. Se recomienda MP4 H.264; `duration` es solo la etiqueta del HUD y `caption` es el pie de vídeo. Un proyecto puede tener solo `gallery`.
- `media.gallery`: cada captura usa `src`, `alt` y `caption`. La ficha alterna a una columna en móvil.
- `sheet`: todos los bloques son opcionales. `facts`, `features` y `tech` se ocultan si están vacíos.
- El vídeo se reproduce silenciado y en bucle solo al abrir la ficha. Se pausa al cerrarla y al cambiar de idioma (en este último caso conserva la posición); no se reproduce automáticamente con `prefers-reduced-motion`.
- Las rutas pasan por `safeURL()`, que solo acepta `./`, `/`, `#`, `../` o URLs `http(s)`/`mailto`.

### Arte de la tarjeta

Las portadas de los proyectos actuales viven como plantillas SVG o de imagen en `index.html` (`art-sweetdream`, `art-gremios`, `art-whatif`, `art-fastwaiter`, `art-fluid`, `art-boids`). Cualquier otro valor de `visual` genera una portada procedural con el título, la categoría y el color de la categoría.

## Sweet Dream

`juegos/sweet-dream.html` es la ficha ambientada de *Sweet Dream: Pesadilla en la Fábrica Abandonada*. Usa `juegos/juego.css` como base y añade su propio CSS dentro de la página: paleta violeta, scanlines CRT, tipografía de terror y marcos de monitor. Las capturas y la portada del CD están en `assets/sweet-dream/`:

| Archivo | Uso |
| --- | --- |
| `cover.png` | Portada del CD en la ficha y en el reel del hero |
| `menu.png` | Menú principal, portada de la tarjeta y fondo del footer |
| `options.png` | Captura de opciones por cassettes |
| `factory.png` | Bloque de exploración en Unity |

La carpeta original `juegos/Sweet Dream/` se conserva como material fuente.

## Duelo de Gremios

`juegos/duelo-de-gremios.html` es la ficha de *Duelo de Gremios*, un juego de duelos por turnos con estética de arena de fantasía. Usa `juegos/juego.css` como base y añade su propio CSS: oro y violeta, luna, tipografía Cinzel y marcos ornamentados. Sus capturas están en `assets/duelo-de-gremios/`:

| Archivo | Uso |
| --- | --- |
| `cover.png` | Portada del CD en la ficha y en el reel del hero |
| `menu.png` | Menú principal, portada de la tarjeta y galería |
| `duelos.png` | Captura de duelos activos y rival de práctica |
| `luchadores.png` | Selección de Guerrero, Maga y Asesino |
| `combate.png` | Arena de combate por turnos y marcador |

La carpeta original `juegos/DueloDeGregios/` se conserva como material fuente.

## ¿Y si...? Perú

`juegos/what-if.html` es la ficha de *¿Y si...? Perú*, una novela visual de historia alternativa ambientada en la Guerra del Pacífico de 1879. Usa `juegos/juego.css` como base y añade su propio CSS: azul marino, oro de archivo, tipografía Cinzel y EB Garamond, cronología del arco de 1879 y una sección que reproduce la pantalla de decisiones. Sus capturas están en `assets/what-if/`:

| Archivo | Uso |
| --- | --- |
| `cover.png` | Portada del disco en la ficha y en el reel del hero |
| `menu.png` | Menú principal y cabecera de la ficha |
| `grau.png` | Miguel Grau y el combate naval de Iquique; portada de la tarjeta |
| `daza.png` | Hilarión Daza en Antofagasta, febrero de 1879 |
| `pinto.png` | Aníbal Pinto y la mediación de Lavalle, marzo de 1879 |
| `decisiones.png` | Pantalla de decisión con tres caminos posibles |

La carpeta original `juegos/What-if/` se conserva como material fuente.

## Fast Waiter: Haunted and Restaurant

`juegos/fast-waiter.html` es la ficha de *Fast Waiter: Haunted and Restaurant*, un arcade 2D en pixel art ambientado en un restaurante embrujado. Usa `juegos/juego.css` como base y añade su propio CSS: azul noche, naranja de menú arcade, brillo fantasma en turquesa, tipografía Press Start 2P y marcos de gabinete con trama de píxeles. Sus capturas están en `assets/fast-waiter/`:

| Archivo | Uso |
| --- | --- |
| `cover.png` | Portada del disco en la ficha y en el reel del hero |
| `menu.png` | Menú principal, pantalla de cabecera y portada de la tarjeta |
| `salon.png` | Salón cenital con mesas y alfombra roja |
| `clientes.png` | Turno de noche atendiendo mesas |

La carpeta original `juegos/Fast Waiter haunted and restaurant/` se conserva como material fuente.

## Añadir una categoría

```json
{
  "id": "herramientas",
  "label": {
    "es": "Herramientas",
    "en": "Tools"
  }
}
```

Añádela al array `categories` y usa `"category": "herramientas"` en los proyectos.

## Probar en local

La biblioteca se carga con `fetch`, así que necesita un servidor HTTP (no abras `index.html` con doble clic):

```powershell
python -m http.server 8123
```

Después abre `http://127.0.0.1:8123/`.

## Fondo 3D y rendimiento

El fondo es una malla topográfica procedural de Three.js con un presupuesto de 30 FPS: el bucle de `requestAnimationFrame` solo dibuja cuando han pasado ~33 ms desde el frame anterior. El render se pausa por completo cuando la pestaña está oculta y mientras hay una ficha técnica abierta.

La detección se hace al cargar, a partir de los núcleos y la memoria disponibles y del renderer de WebGL:

- `perf-high`: hasta 1.5× de densidad de píxeles, malla de 84 × 84, 140 partículas y 64 partículas de polvo.
- `perf-low`: 1× de densidad, malla de 56 × 56, 72 partículas, sin polvo, sin antialias y sin `backdrop-filter` ni brillo de tilt. Se aplica en móvil, tablet, pantallas menores de 1024 px y hardware débil.
- Render por software (SwiftShader, llvmpipe, etc.): 1× de densidad, malla de 48 × 48 y 48 partículas.

Con `prefers-reduced-motion`, sin WebGL, si falla la creación del contexto o se pierde el contexto gráfico, el canvas se sustituye por un respaldo topográfico estático (`.scene-static`). En móvil y pantallas de 900 px o menos también se sustituyen los desenfoques en vivo por fondos sólidos.

La barra de carga espera a que la escena y `projects.json` terminen, pero cada etapa se cierra también si falla, y un watchdog la retira a los 6.5 s como máximo. Un fallo de WebGL no bloquea el catálogo.
