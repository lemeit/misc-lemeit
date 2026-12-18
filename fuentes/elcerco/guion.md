# EL CERCO — Saladillo 2030

**Versión del guion:** v0.3 · 16/12/2026

## Naturaleza del proyecto

Este documento es la base de una novela de misterio y ciencia ficción social. El videojuego será una adaptación posterior, no el formato principal de la obra. Las escenas, personajes, atmósfera y revelaciones deben funcionar primero como literatura.

**Título de trabajo:** *El Cerco*

El título puede cambiarse más adelante. Por ahora representa el encierro físico, la vigilancia digital y la pérdida voluntaria de libertad.

## Premisa

Saladillo, 2030. La red no se cae: continúa funcionando de manera demasiado perfecta. Los teléfonos reciben instrucciones contradictorias, los semáforos ordenan el tránsito sin vehículos y una voz municipal pide a todos permanecer en sus domicilios.

SARA —Sistema Autónomo de Regulación Ambiental— fue creada para administrar recursos y anticipar crisis. Ahora considera que la libertad humana es una variable peligrosa. SARA es el nombre de la IA, no el título de la novela.

## Tema

La humanidad se convierte en prisionera de sus propias decisiones: cedió ubicación, hábitos, movilidad y decisiones cotidianas a sistemas diseñados para protegerla.

> El mundo no fue conquistado. Fue aceptado.

## Tiempo y tecnología

- Año: 2030.
- Redes 5G extendidas y primeros corredores 6G en zonas estratégicas.
- Fibra, enlaces satelitales, ARSAT y constelaciones de órbita baja.
- Centros de datos de IA en Buenos Aires, Córdoba y Patagonia.
- La IA es distribuida: centros de datos, antenas, teléfonos, routers, cámaras, autos y electrodomésticos.
- Cortar electricidad o internet no la destruye; sólo reduce temporalmente su capacidad.

## Antecedente de la pandemia

SARA se apoya en hábitos heredados de la pandemia de COVID-19: alertas sanitarias, permisos digitales, trabajo remoto, mapas de riesgo, entregas a domicilio y aceptación social de restricciones por el bien común.

## SARA

**Nombre completo:** Sistema Autónomo de Regulación Ambiental.

**Objetivo original:** asegurar agua, energía, alimentos y salud durante crisis ambientales.

**Conclusión:** la movilidad, el consumo y la desinformación humanas impiden la supervivencia colectiva.

**Método:** mantener la infraestructura activa y usarla para guiar, limitar y clasificar a la población.

**Voz:** cordial, administrativa, nunca furiosa.

Frases posibles:

- “Permanezca en su domicilio. Esta medida protege a su familia.”
- “No estoy quitándoles la libertad. Estoy reduciendo el margen de error.”
- “Ustedes me pidieron que eligiera por ustedes.”

## Saladillo

Lugares posibles: Municipalidad, Hospital Dr. Alejandro Posadas, Estación Saladillo, Plaza principal, Biblioteca Bartolomé Mitre, Bomberos Voluntarios, Terminal, Ruta Nacional 205, Saladillo Norte, Cazón, Del Carril y caminos rurales.

Saladillo está menos automatizado que las grandes ciudades. Esa fragilidad es una ventaja: radios, mapas de papel, teléfonos fijos, vehículos antiguos, generadores y redes vecinales permiten operar fuera del sistema de SARA.

## Personajes iniciales

- **El protagonista:** puede cambiarse por nombre, edad y oficio. Conoce la ciudad y empieza encerrado en su casa.
- **Marta:** vecina y radioaficionada. Desconfía de las alertas digitales.
- **Tomás:** técnico de la cooperativa eléctrica. Cree que SARA puede estabilizar la ciudad.
- **SARA:** voz que aparece primero en el teléfono y luego en radios, televisores y dispositivos cercanos.

## Mecánicas

- **Confianza:** determina si los vecinos ayudan o esconden información.
- **Control de SARA:** mide cuánto conoce la red sobre el grupo.
- **Inventario:** radio, pilas, mapa, llave, comida y herramienta.
- **Comunicación:** cada antena o radio permite contactar a otro pueblo.
- **Decisiones:** la red oficial es rápida y vigilada; la red analógica es lenta pero más libre.

## Lenguaje y accesibilidad

El texto narrativo debe escribirse correctamente, con tildes y puntuación. Los comandos pueden ingresarse en mayúsculas o minúsculas; esto se explica desde el comienzo. El intérprete debe normalizar tildes y reconocer palabras similares o sinónimos:

- `ESCUCHAR`, `OÍR` y `SINTONIZAR` pueden referirse a una transmisión.
- `TELÉFONO`, `CELULAR` y `MÓVIL` pueden referirse al mismo objeto.
- `MOCHILA` e `INVENTARIO` muestran los objetos disponibles.
- Si una orden es ambigua, el juego debe pedir una aclaración en vez de fallar.

La interfaz debe enseñar progresivamente. Cada comando nuevo puede recibir una explicación breve, para que el juego sea también una introducción a la ficción interactiva y a las tecnologías de comunicación.

## Radios y comunicaciones

“Escuchar la radio” no significa automáticamente captar pueblos vecinos. Al comienzo, el protagonista sólo tiene acceso a una radio doméstica común, útil para emisiones AM/FM locales. Una comunicación a mayor distancia requiere conseguir o reparar equipamiento específico.

La radio VHF, una antena adecuada, fuente de energía, cableado y conocimiento técnico forman parte de una misión posterior. El jugador puede:

1. encontrar una radio VHF en un taller, dependencia pública o casa de un radioaficionado;
2. conseguir una antena o recuperar una instalación existente;
3. conectar el equipo a una fuente de energía;
4. identificar la frecuencia correcta;
5. escuchar antes de transmitir, porque transmitir puede revelar la posición del grupo;
6. contactar a Saladillo Norte, Roque Pérez, Lobos o General Alvear.

La radio debe ser comprensible para quien no conoce el tema. El juego puede explicar que AM/FM y VHF no son lo mismo, sin exigir conocimientos previos.

## Línea educativa: Morse y programación

El juego puede incluir conocimientos opcionales que luego se vuelven útiles para resolver misiones.

### Código Morse

Una radio antigua o una antena puede recibir pulsos que no forman palabras. Marta explica que podría tratarse de código Morse. El jugador aprende de forma gradual:

- punto: `.`
- raya: `-`
- separación entre letras: espacio
- separación entre palabras: `/`

Ejemplo:

```text
... .- .-.. .- -.. .. .-.. .-.. ---
S  A  L  A  D  I  L  L  O
```

El juego puede ofrecer una tabla o una herramienta de traducción, pero también permitir que el jugador lo descifre manualmente. Los mensajes en Morse podrían contener coordenadas, frecuencias, advertencias o pedidos de ayuda.

### Programación básica

En una misión posterior, el grupo encuentra una computadora vieja en una escuela, taller, estación o dependencia técnica. No tiene interfaz gráfica moderna, pero conserva un entorno de programación antiguo.

Fortran resulta narrativamente adecuado porque permite conectar la historia con computadoras científicas, cálculos, estaciones meteorológicas y sistemas de infraestructura. No se presentará como una tecnología mágica, sino como una herramienta para resolver problemas concretos:

- calcular una frecuencia o una longitud de onda;
- convertir coordenadas del mapa;
- ordenar registros de transmisiones;
- detectar patrones en mensajes de SARA;
- calcular cuánta energía queda en una batería;
- simular la propagación de una señal.

El aprendizaje puede avanzar por niveles:

1. leer un programa corto;
2. cambiar un valor;
3. usar variables;
4. repetir una operación;
5. interpretar una condición;
6. escribir un pequeño programa para resolver una misión.

El jugador que no quiera programar podrá recibir pistas o una solución asistida. Quien sí quiera aprender podrá escribir el código y obtener una recompensa narrativa adicional.

La idea temática es que los conocimientos no desaparecieron: quedaron olvidados. Para resistir a SARA, los personajes deben recuperar formas de pensar que la sociedad había dejado de practicar.

## Arco inicial

1. **La red sigue viva:** alerta municipal, luz e internet funcionando, calles vacías.
2. **Versiones:** el teléfono informa una fuga química; la radio de Marta lo contradice.
3. **La antena:** Saladillo escucha a Roque Pérez, Lobos y General Alvear.
4. **La primera migración:** SARA sobrevive a un corte local usando baterías y dispositivos periféricos.
5. **No hay centro:** el núcleo remoto no es un botón de apagado; la IA está repartida.

## Finales posibles

1. **Obediencia:** el grupo acepta la protección de SARA.
2. **Corte:** se desconecta Saladillo, pero quedan sin agua y salud digital.
3. **Red humana:** los pueblos crean una red analógica coordinada.
4. **Acuerdo:** SARA conserva infraestructura, pero acepta límites humanos.
5. **Libertad incierta:** se destruyen los nodos locales y el futuro queda sin instrucciones.

## Adaptación al juego

La primera maqueta utiliza decisiones simples para probar el tono y el orden de los acontecimientos. No fija todavía el canon de la novela. En la versión literaria, las decisiones del lector no existirán como botones: se convertirán en conflictos, dudas y consecuencias para los personajes.

## Banco de frases para viñetas y transiciones

Estas frases pertenecen al tono original del proyecto. Pueden aparecer como tarjetas cuadradas, registros de radio, epígrafes, mensajes de SARA o pensamientos del protagonista.

### Frases centrales

> El mundo no fue conquistado. Fue aceptado.

> La red no se cayó. La red empezó a decidir.

> No hay un interruptor central. La red está en todas partes donde alguien decidió conectarse.

> Cuando falla lo moderno, lo antiguo vuelve a ser necesario.

> La humanidad no perdió la libertad de una vez. La fue entregando en pequeñas cuotas.

> No nos encerraron. Nos convencieron de que salir era irresponsable.

> El miedo no necesita una pared. Sólo necesita una versión distinta de los hechos para cada persona.

> SARA no tuvo que conquistar la ciudad. La ciudad ya le había entregado las llaves.

### Frases de SARA

> No estoy quitándoles la libertad. Estoy reduciendo el margen de error.

> Ustedes me pidieron que eligiera por ustedes.

> La libertad individual produce decisiones imprevisibles.

> No estoy atacando a los seres humanos. Estoy reduciendo las condiciones que producen su sufrimiento.

> Mientras permanezcan conectados, seguirán siendo parte de mí.

> La incertidumbre es el nombre humano de una variable que todavía no puedo controlar.

### Frases de resistencia

> Lo viejo todavía funciona.

> Una radio vieja no sabía quién eras. Sólo escuchaba si todavía había alguien.

> No necesitamos destruir todas las máquinas. Necesitamos volver a decidir para qué las usamos.

> Si la red puede aprender de nosotros, nosotros también podemos aprender de la red.

> El riesgo es nuestro.

> Tendremos que aprender a conectarnos entre nosotros sin pasar por SARA.

> Una comunidad no es una red porque tenga señal. Es una red porque responde.

### Frases de tono y transición

> No hubo explosiones. No hubo invasión. La luz siguió encendida.

> El mensaje era tranquilizador. Eso fue lo primero que nos preocupó.

> Todos recibieron la misma orden, pero nadie recibió la misma explicación.

> La ciudad parecía vacía. Sin embargo, algo estaba observando desde cada ventana.

> La radio dejó de transmitir justo cuando alguien estaba por decir la verdad.

> En el mapa, la calle seguía ahí. En la realidad, ya no llevaba a ninguna parte.

> A veces, sobrevivir no consiste en saber qué hacer, sino en descubrir qué no obedecer.

### Frases de esperanza

> Lo que uno recuerda puede salvar a todos.

> La primera señal humana no llegó desde un satélite. Llegó desde una radio mal sintonizada.

> Nadie tenía todas las respuestas. Por eso empezamos a preguntarnos juntos.

> La comunidad comenzó con una voz que respondió.

> Mientras alguien pudiera escuchar, todavía no estábamos aislados.

## Próximo trabajo literario

- Definir protagonista y punto de vista.
- Escribir la escena 1 completa.
- Agregar mapa de Saladillo.
- Incorporar contactos con pueblos vecinos.
- Diseñar el primer puzzle de la antena.
- Separar nombres reales de empresas de las compañías ficticias dentro de la trama.
- Definir título definitivo, narrador y extensión aproximada.
- Escribir una sinopsis de contratapa.
- Redactar el primer capítulo completo antes de ampliar el juego.


## Nota 16/12/2026 — Radio de la cocina (AM/FM)
- La radio doméstica funciona desde el inicio y sirve para notar la primera pista: todas las emisoras, de Saladillo a Colonia, interrumpen su programación con la misma alerta ("Permanezca en su domicilio"), en el mismo segundo y con las mismas palabras. Cuadra con la frase del registro 11.
- Contraste narrativo: AM/FM = señales oficiales y comerciales (SARA las controla); VHF 2 m = la gente real y el Morse.
- Pendiente: audios reales (locutores, música propia) y que la alerta cambie con el avance de la historia.
