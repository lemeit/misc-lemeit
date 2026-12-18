# Registro de versiones — El Cerco

## v0.7.1 — 16/12/2026 — versión activa
- Marcas de época: computadora IBM Personal Computer AT (1985), radio VHF Yaesu FT-23, radio de la cocina Sanyo M2540. Los modelos son aproximados; se cambian en una línea.

## v0.7.0 — 16/12/2026
- Radio de la cocina AM/FM: ya está en la mochila desde el principio (no hace falta buscarla ni repararla). Dial con aguja, selector FM/AM, sintonía, volumen y búsqueda de emisora anterior/siguiente.
- FM de Saladillo (90.7 a 106.9 MHz) y AM de Buenos Aires, La Plata, Colonia y pueblos vecinos, cada una con distinta fuerza de señal. Lista editable en la constante `ESTACIONES` (revisar vigencia de las frecuencias antes de publicar).
- Sonido sintético: ruido entre emisoras, música generada y voces simuladas. Más adelante se pueden reemplazar por audios reales.
- Alerta municipal: cada 50 s, durante 10 s, suena a la vez y con las mismas palabras en todas las emisoras. Al notarla en 3 emisoras distintas se muestra la frase del registro 11.
- ESCUCHAR RADIO abre la radio de la cocina; la VHF se abre con ABRIR RADIO VHF.

## v0.6.0 — 16/12/2026
- La computadora es una consola real (prompt `C:\SARA>`): se escribe con el teclado, se compila con `GFORTRAN a.f90 -o a` y se ejecuta por separado (`./a`).
- Errores de sintaxis al compilar (línea y mensaje estilo gfortran, sin ejecutable); errores de cálculo al ejecutar (ej. división por cero, SIGFPE).
- `READ *,` pausa el programa y espera el dato. Ctrl+C interrumpe.
- Comandos: DIR, TYPE, EDIT (Ctrl+S guarda, Esc sale), GFORTRAN, COPY, DEL, CLS, AYUDA. Archivos guardados en el navegador.
- Disquete con CALCULO.F90 y CAUDAL.F90 (tiene un error para corregir).
- Mapa: la Ruta 205 llega hasta la rotonda con la RP 51 (tramo de Vialidad Nacional); nombres de calles residenciales al acercar el zoom.

## v0.5.1 — 16/12/2026 · versión activa

- Mapa nuevo dibujado con datos de OpenStreetMap (`mapa-osm-saladillo.json`): calles por jerarquía, nombres de avenidas, plazas y espacios deportivos (se tocan para ver el nombre), ferrocarril, edificios.
- Se deja de usar `mapa-saladillo-base.png` (tenía textos de la Municipalidad). El archivo queda en la carpeta pero el juego no lo carga.
- Ruta Nacional 205 en verde (OSM dentro del pueblo, Vialidad Nacional/IGN afuera) y Ruta Provincial 51 en naranja (traza DVBA, tramo con hueco a trazos).
- Zoom ampliado para ver varias decenas de km; base para sumar pueblos vecinos.
- Crédito "© OpenStreetMap contributors" siempre visible sobre el mapa.
- El botón CERRAR pasa a una barra de título propia en todas las ventanas (radio, computadora, mapa, versiones); ya no se superpone con la radio.
- Los datos del mapa están incluidos dentro de `el-cerco.html` (no hace falta ningún archivo extra para jugar).

## v0.5.0 — 16/12/2026

- `el-cerco.html` reescrito desde cero, en un solo archivo con tres partes: VERSIÓN, CONTENIDO (historia) y MOTOR/PANTALLA.
- Se corrige el error que impedía mostrar radio y PC (el panel de estado borraba un elemento que el código seguía usando).
- Radio VHF con tres perillas que giran (frecuencia, volumen, squelch) con arrastre, rueda y flechas; la frecuencia y el squelch afectan la señal; recepción de Morse con cuaderno de copia y manipulador para transmitir.
- PC con monitor ámbar, teclado tipo IBM, intérprete tipo Fortran (PRINT, DO, IF) con errores explicados, botón CERRAR y Esc.
- Mapa con la imagen `mapa-saladillo-base.png`, zoom, arrastre y marcas (posiciones provisorias).
- Panel de estado con luces, barras, detalle al tocar y alerta pulsante.
- Portada con introducción y viñetas con frases del guion; partida guardada en el navegador.
- Equipos ocultos hasta encontrarlos y repararlos (banco de pruebas provisorio).
- Archivo anterior guardado en `_historial/el-cerco-v0.4.4-chatgpt.html`.

## v0.4.4 — 16/12/2026

- Se establece `el-cerco.html` como único archivo para abrir y jugar.
- Se elimina la separación entre lanzador y motor: `el-cerco.html` contiene directamente el juego activo.
- Las maquetas anteriores y los laboratorios independientes se mueven a `_historial/` para no mezclarlos con el juego.
- La versión visible se mantiene en la cabecera y el pie de la aplicación.
- Se rehace la pantalla inicial con la introducción narrativa y el contexto científico del escenario.
- Se incorpora una consola retro de fósforo ámbar con botón de cierre y tecla Escape.
- Se incorpora una radio VHF visual con perillas manipulables de frecuencia, volumen y squelch.
- La consola narrativa usa tipografía monoespaciada estilo terminal HAL/MUTHUR.
- Se devuelve la interfaz narrativa a una tipografía moderna y legible; el estilo monoespaciado retro queda reservado a la terminal.
- Se rediseñan los diales para que tengan respuesta visual y movimiento al hacer clic o usar la rueda.
- Se agrega una representación visual de monitor y teclado IBM a la computadora.
- Se marca `BUSCAR`/`REPARAR` como comandos temporales de prueba, no como adquisición narrativa definitiva.

## v0.3.1 — 16/12/2026

- Se quitó la marca lemeit del encabezado del juego.
- Se agregó “Proyectos lemeit ↗” como referencia discreta en el pie.

## v0.3.2 — 16/12/2026

- Se aplicó tipografía monoespaciada retro al texto narrativo, comandos, registros y datos.
- Se agregó espaciado y brillo sutil inspirado en terminales antiguas y computadoras de ciencia ficción.

## v0.4 — 16/12/2026

- Nueva interfaz limpia sin marca junto al título.
- “Proyectos lemeit ↗” ubicado únicamente en el pie.
- Radio, mapa y computadora no aparecen al comienzo.
- Los objetos se encuentran, se reparan y se agregan a la mochila.
- Los dispositivos sólo se habilitan después de repararlos.

## v0.4.1 — 16/12/2026

- El pie usa el formato del repositorio SimProX: “Proyectos lemeit ↗”.
- Se quitó cualquier tratamiento de marca junto al título.

## v0.4.2 — 16/12/2026

- Se incorporó literalmente la firma HTML del repositorio SimProX:
  `lemeit-signature` y `footer-wordmark`.
- Se conservaron el enlace, `target="_blank"` y `rel="noopener noreferrer"`.

## v0.4.3 — 16/12/2026

- Se corrigió el cierre de la ventana de la computadora.
- La radio incorpora perillas visuales de frecuencia, volumen y squelch.
- La perilla de frecuencia puede manipularse con rueda y clic.
- Nueva interfaz experimental basada en el sistema visual de design.lemeit.ar.
- Paleta con fondo, superficies, bordes, naranja de acento y estados verde/amarillo/rojo.
- Tipografía sans para interfaz y monoespaciada para datos.
- Nueva composición de tres columnas: objetivo/estado, historia y herramientas.
- Mapa esquemático propio, sin reutilizar el mapa institucional.

## v0.3 — 16/12/2026

- Se incorporó un banco de frases para viñetas, transmisiones y transiciones.
- Se reforzó el tono de misterio, encierro, dependencia y resistencia comunitaria.
- Se separaron frases de SARA, frases de resistencia, frases de transición y frases de esperanza.
- El guion continúa siendo una base editable de la novela y del prototipo jugable.

## v0.2 — 16/12/2026

- Se diseñó una interfaz experimental nueva para probar la experiencia del jugador.

## v0.1 — 15/12/2026

- Se creó la primera base narrativa de Saladillo 2030, SARA, radio, Morse, Fortran y mapa.
