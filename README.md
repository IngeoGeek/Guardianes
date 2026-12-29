# Guardianes de las Dimensiones

**El despertar de los siete núcleos · Versión 2.9**

[**Jugar en el navegador**](https://ingeogeek.github.io/Guardianes/)

![Lumaria y las islas flotantes](art/portada.webp)

Son las 7:07. Ningún reloj avanza. Solovino tira de tu bufanda y una voz sale de tu mochila. ¿Quién te llama desde una estrella que dejó de brillar hace doce mil años?

## Cómo empezar

Elige **Nueva partida** y personaliza a tu guardián. Acércate a la puerta iluminada de casa. En Lumaria, encuentra a Lía, Bruno e Inés en el orden que prefieras. Cada uno tiene una prueba y una pista sobre lo que sucede en la montaña.

- Lía te enseña a escuchar una señal. Repite la secuencia de cristales. Puedes volver a escucharla las veces que quieras.
- Bruno necesita ayuda con los relojes. Cruza los seis aros en 38 segundos. Salta en los dos aros elevados.
- Inés te presta su guante. Aléjate de las marcas rojas y dispara dos pulsos a cada sombra. El guante apunta al enemigo más cercano.

Las seis cartas dan poderes acumulativos en cuanto las consigues. El códice explica cómo encontrarlas. También hay tres cofres, 24 monedas y un secreto de Solovino en casa. Puedes seguir explorando después de los créditos.

## Del meteorito al minuto perdido

En una partida de la versión 1.1, usa **Continuar → Pausa → Dimensiones → Tierra** cuando hayas visto el meteorito. El portal al pie de la torre también lleva al valle. Para saltar el prólogo sin borrar la partida anterior, elige **2.9 · Dimensiones → Empezar en el meteorito** en la portada. Se necesita una casilla libre.

En **Lumaria**, abre el mapa y marca **Tienda**, **Moto** o **Carro**. Avanza en la dirección de Solovino. Al llegar, usa el botón de acción para entrar o subirte. Puedes conducir libremente y repartir paquetes en las cuatro balizas de la avenida. Cada entrega da 12 Elyx y 25 XP. Baja en un espacio libre. La tienda vende pan de miel, pociones, pintura para los vehículos y un amuleto que bloquea un golpe por combate.

Juega a la pelota en casa para conseguir la séptima carta, **Solovino**. La Huella de oro puede salvarte una vez en cada batalla. En combate, mantén el rayo para disparar. Cada cinco aciertos, usa el botón de acción para lanzar la descarga. Las zonas rojas anuncian el próximo ataque. Puedes salir de una prueba desde Pausa y volver a intentarla.

| Mundo | Misión | Jefe |
| --- | --- | --- |
| Tierra | Sigue las pistas de Lumaria, fabrica Nexorbs y rescata diez criaturas | Kronex |
| Drakoria | Ayuda a Lysera, vuela con Flaryx y descubre la traición del rey | Vorthak |
| Astralyon | Alinea el observatorio en baja gravedad | Omega-X |
| Cryonix | Descifra los símbolos sobre el hielo | Glacior |
| Aquarion | Recupera oxígeno en cada burbuja | Abyssor |
| Ignathor | Esquiva las erupciones de la caldera | Magmorth |
| Nullex | Identifica el eco real y vuelve a casa | Zarkhion |

La historia reúne los 19 pasos de 1.1 a 1.10 y de 2.1 a 2.9. Las expediciones llamadas **Ecos** incluyen a Vorthak y los cinco mundos siguientes con sus propios desafíos y jefes. En el atlas cada victoria abre un solo mundo. La última libera el séptimo núcleo y da paso al desenlace.

## Controles

| Acción | Teclado y ratón | Mando de Xbox compatible | Pantalla táctil |
| --- | --- | --- | --- |
| Moverse y correr | WASD o flechas, Mayús para correr | Palanca izquierda | Palanca virtual hasta el borde |
| Girar la cámara | Arrastrar o Q y E | Palanca derecha | Deslizar sobre el mundo |
| Hablar, abrir o recoger | F o Intro | A | Botón de acción |
| Saltar | Espacio | A sin acción cercana | Salto |
| Orientarse con Solovino | G | Cruceta arriba | Huella |
| Disparar y apuntar | J o clic, K para apuntar | RT y LT | Rayo y mira |
| Mochila, misiones y mapa | I, M y Tab | X, Y y Vista | Retrato, objetivo y mapa |
| Usar o cambiar objeto | H y R | LB y RB | Pan en la mochila o huella |
| Atlas | P | Menú → Dimensiones | Pausa → Dimensiones |
| Vehículos y descarga | F | A | Botón de acción |
| Pausa y volver | Esc | Menú y B | Pausa y cerrar |

En los menús puedes usar las flechas y la tecla Intro, o la cruceta y A. Durante el reto de Lía funcionan las teclas 1, 2 y 3.

## Instalación y guardado

Usa **Instalar** en la portada. En Android también puedes abrir el menú de Chrome y añadir la aplicación a la pantalla de inicio. En iPhone y iPad se añade desde Compartir en Safari. En escritorio usa la opción de instalación de Chrome o Edge si está disponible.

La primera carga requiere conexión. Deja que se guarden los recursos antes de desconectarte. Se necesita un navegador con WebGL 2. Si el juego va lento, selecciona **Configuración → Gráficos → Ligero**.

El avance se guarda en cinco casillas de este navegador y dispositivo. No se envían las partidas a un servidor. Se conservan la posición, las recompensas, las pruebas superadas y el récord. Al cerrar a mitad de una prueba puedes iniciarla de nuevo. Borrar los datos del sitio también borra el progreso local.

## Desarrollo

El juego usa módulos de JavaScript, Three.js, Web Audio y un service worker. Incluye el motor, las fuentes, las imágenes y el audio. No requiere compilación ni dependencias remotas.

- Para probar en local, ejecuta `python3 -m http.server 8080` aquí y abre [localhost](http://localhost:8080/).
- Con Node.js 22 o posterior, ejecuta `node --test` para validar la lógica de juego y la accesibilidad de los objetos del mapa.
- GitHub Pages publica desde la raíz de `main`. Al cambiar recursos, actualiza el identificador de la caché en `sw.js` y su lista de archivos.
- `src/data.js` contiene las cartas, los rangos y el plan de cinco temporadas de Matías. El plan completo, hasta la versión 5.10, se puede leer en **Códice → Temporadas**.
- `src/realms.js` define los mundos, diálogos y desafíos. `src/journey.js` gestiona las batallas, las rutas de Solovino y los portales. Los modelos y escenarios están en `src/models.js`, `src/city.js` y `src/lands.js`. El atlas y el diario usan `src/atlas.js`.
- `src/game.js` gestiona las reglas. `src/places.js` y `src/actors.js` construyen la ciudad y los personajes. `src/view.js` controla el renderizado. `src/app.js` integra los menús, los controles y las partidas.

## Créditos

Creación y dirección de Matías. Apoyo y desarrollo de su papá. Historia, diseño de criaturas y adaptación web con ChatGPT y Codex. El prototipo original se creó en Pillowfort.

El código de Three.js conserva su [licencia MIT](lib/THREE.txt). Las fuentes [Lora](fonts/lora.txt) y [Nunito](fonts/nunito.txt) conservan las licencias incluidas.
