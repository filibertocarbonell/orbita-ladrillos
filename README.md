# Órbita de ladrillos

Juego original de pala y ladrillos y proyecto de referencia para GENERADOR DE PROYECTOS. La demostración aplica el método del vídeo a un arcade propio con tres tableros, puntuación, vidas y multibola.

## Jugar y verificar

Requiere Node.js 22 o superior. Abre una terminal en esta carpeta y ejecuta:

```sh
node scripts/start.mjs
```

Abre http://127.0.0.1:4173. Mueve la pala con las flechas, el ratón o el dedo. Usa Espacio para lanzar y P para pausar. Para detener el servidor, pulsa Ctrl+C en su terminal o ejecuta `node scripts/stop.mjs` en otra. Si el puerto está ocupado, establece la variable ORBITA_PORT antes de arrancar.

```sh
node scripts/verify.mjs
```

Esta entrada valida el sello de los archivos protegidos, reconstruye la especificación, revisa las dependencias, ejecuta las pruebas y eleva en uno el tope acordado en una copia temporal para confirmar que el oráculo rechaza la regresión.

GitHub Actions ejecuta también la prueba en un navegador Chromium real. Para reproducirla, ejecuta `node scripts/verify.mjs --browser`. Se usa `google-chrome` por defecto. En Windows, indica la ruta de Chrome o Edge en `BROWSER_BIN` antes de ejecutar el comando.

Si un cierre forzado deja `.run/server.json`, comprueba el identificador de proceso y el puerto en el sistema antes de borrar ese registro. Si el servidor sigue activo, usa el script de parada. El registro contiene una credencial temporal y se excluye de Git.

## Usar como proyecto de referencia

1. Revisa la [entrevista de arranque](docs/entrevista.md) y acuerda decisiones y pruebas antes de implementar.
2. Usa la [especificación vigente](specs/current.md) y el [oráculo](tests/protected/oracle.mjs) para revisar una versión concreta.
3. Las [verjas](docs/verjas.md) explican cómo activar los hooks y la protección remota. La [bitácora](docs/decisiones.md) explica las decisiones de este piloto.
4. El [delta de ejemplo](changes/proposals/DELTA-ejemplo.json) ilustra una propuesta. La herramienta solo incorpora deltas registrados como aceptados.
5. El [relevo del piloto](docs/relevo.md) identifica la revisión acordada, las pruebas y lo que queda por verificar.

La aplicación principal sirve únicamente sus activos por la interfaz local. Las reglas no dependen de la pantalla ni de un modelo de IA en ejecución. La animación consume el estado del motor.

Referencia metodológica: [vídeo de Roberto Canales Mora](https://www.youtube.com/watch?v=9IPcK1P77ho).
