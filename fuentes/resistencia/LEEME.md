# resistencIA — carpeta de trabajo (a 18/12/2026)

Publicado en: https://misc.lemeit.ar/resistencia/ (Cloudflare Pages, proyecto `lemeit-misc`).
`resistencia_publicada_index.html` = el HTML final, idéntico al publicado.

## Cómo se genera el juego
app/build.py  ->  lee template.html + game_ui.js + photos.json + scenes.json + musA/D/J/K.b64
                  y escribe resistencia.html (~5 MB, todo embebido).
- El MOTOR del juego (habitaciones, objetos, parser) NO está en un archivo propio: está como
  reemplazos de texto dentro de build.py sobre base/la-caida_motor_original.html. engine_body.js y
  engine_test.js se GENERAN al construir: no editarlos a mano, editar build.py.
- Para correr build.py hay que copiar base/la-caida_motor_original.html a /home/claude/la-caida.html
  (o cambiar la ruta dentro de build.py).
- template.html: trailer, audio (Audio.*), nieve, mapa, Ayuda, Créditos, portada.
- game_ui.js: interfaz del juego (log, escenas pixel art con nieve, selector de fuente, jingles).
- scenes.json: 13 escenas 128x48 en base64 + rectángulos donde cae la nieve.
- musA/D/J/K.b64: mp3 en base64 (A y D música del tráiler, J y K jingles de logro).

## Carpetas
- app/        fuente del juego y build.py
- test/       pruebas Playwright (play.js recorre el juego completo; imprime STATE "B" true si pasa).
              Uso: NODE_PATH=$(npm root -g) node play.js  (necesita Chrome en /usr/bin/google-chrome)
- musica/     scripts que sintetizan la música (numpy/scipy) y los mp3 finales
- pixelart/   scenes.py dibuja las escenas originales 192x72; las finales (128x48) son la conversión
              a paleta fija con contorno (escenas_finales/*.png). ega.py = prueba EGA descartada.
- portal/     index.html del portal misc.lemeit.ar

## Publicación
Zip con index.html (portal) + resistencia/index.html -> panel de Cloudflare Pages
(lemeit-misc > Create deployment). Cada subida reemplaza TODO el sitio: incluir todos los juegos.

## Pendientes
Créditos de fotos (Street View), permisos (Radio Club, dron, homenaje a Valentino), probar música y
nieve en celular, texto con colores (lugar cian / diálogos rojo / órdenes magenta), repo de GitHub.
