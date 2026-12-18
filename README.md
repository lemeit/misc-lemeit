# misc-lemeit

Sitio **misc.lemeit.ar**: juegos y proyectos varios de Lemeit. Es un sitio estático (sin servidor ni build), publicado en Cloudflare Pages.

## Estructura

```
public/                  ← lo único que se publica en misc.lemeit.ar
  index.html             portada (una línea por proyecto)
  elcerco/index.html     El Cerco (un solo HTML autocontenido)
  resistencia/index.html resistencIA (un solo HTML autocontenido)
fuentes/                 ← no se publica
  elcerco/               guion.md, VERSIONES.md, README.md, mapa OSM, historial, gen/ (generadores)
  resistencia/           app/, musica/, pixelart/, test/, base/, LEEME.md
_referencia/             ← material de terceros, no se sube a GitHub (.gitignore)
```

## Cómo agregar un proyecto nuevo

1. Crear `public/<slug>/index.html` (un solo HTML con todo embebido).
2. Sumar una línea en `public/index.html`:
   `<a href="slug/"><b>Título</b> · tipo<small>descripción</small></a>`
3. Guardar las fuentes en `fuentes/<slug>/`.
4. `git add . && git commit -m "..." && git push` → Cloudflare Pages publica solo.

## Cloudflare Pages (proyecto `lemeit-misc`)

- Framework: ninguno. Comando de build: vacío.
- **Directorio de salida: `public`** (así el guion y las fuentes nunca quedan en la web).
- Dominio: `misc.lemeit.ar`.

## Notas

- El Cerco: se edita directamente `public/elcerco/index.html`. La versión está en la constante `VERSION` y cada cambio se registra en `fuentes/elcerco/VERSIONES.md`.
- Los generadores del mapa y de los motores (Fortran, radio AM/FM) están en `fuentes/elcerco/gen/`; el HTML ya los trae embebidos.
- Datos del mapa de El Cerco: © OpenStreetMap contributors (ODbL).
