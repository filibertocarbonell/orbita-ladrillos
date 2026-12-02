# Relevo de Órbita de ladrillos

## Revisión acordada

La [especificación vigente](../specs/current.md) está en la revisión 2. Filiberto Carbonell autorizó en la revisión del piloto conservar el comportamiento observado al destruir el último ladrillo multiplicador. El [delta DELTA-001](../changes/accepted.json) recoge el acuerdo. Los cambios posteriores que alteren el comportamiento se someten a su aprobación y quedan registrados en el delta correspondiente.

La revisión del piloto conserva el tope de 200 bolas, los 50 puntos del multiplicador y el resultado del cambio de nivel. La prueba añadida comprueba que al destruir el último multiplicador se suma su puntuación y se cierra el nivel sin crear bolas.

## Cómo comprobar

- `node scripts/verify.mjs` ejecuta la comprobación local y el ensayo de regresión aislado. El ensayo toma el límite del caso aprobado en el oráculo y lo eleva en uno únicamente en la copia.
- `node scripts/verify.mjs --browser` comprueba además la carga, el inicio, la pausa y el reinicio en Chrome o Edge. Configura `BROWSER_BIN` si el ejecutable tiene otro nombre o no está en la ruta de búsqueda.
- La [ejecución satisfactoria de la revisión inicial](https://github.com/filibertocarbonell/orbita-ladrillos/actions/runs/46836202193) y el [ensayo fallido y bloqueado](https://github.com/filibertocarbonell/orbita-ladrillos/pull/1) son evidencia histórica. Para una revisión posterior, consulta la ejecución asociada a su commit en [GitHub Actions](https://github.com/filibertocarbonell/orbita-ladrillos/actions).

## Pendientes de validación

- Segundo revisor con acceso de escritura para hacer obligatoria la aprobación independiente de los cambios en las reglas, el oráculo y GitHub Actions.
- Prueba del hook dentro de una sesión interactiva de Codex CLI en Windows. El script está verificado por separado. La prueba de integración quedó detenida por los permisos de la carpeta de la sesión.
- Primera ejecución semanal por horario. Está configurada para los lunes a las 06:21 UTC. Comprueba en Actions que el evento de la ejecución sea `schedule`.
