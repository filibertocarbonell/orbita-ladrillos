# Verjas y activación

| Capa | Control entregado | Activación |
|---|---|---|
| Permisos del agente | Restricciones de edición en Claude Code y archivos protegidos enumerados en el hook. | Abrir el proyecto en el cliente compatible y revisar su configuración activa. |
| Hooks locales | PreToolUse bloquea operaciones directas sobre rutas protegidas. El hook de Git ejecuta toda la verja antes del commit. | Revisar y confiar en el hook desde el cliente. En Git, ejecutar `git config core.hooksPath .githooks` tras inicializar o clonar. |
| CI remota | `.github/workflows/verify.yml` ejecuta la verja en pull requests, cambios en main, lanzamiento manual y revisión semanal. | Añadir el propietario real y configurar el repositorio. La verificación remota exige que CODEOWNERS tenga propietario. |
| Ratificación | Revisión humana de cambios en reglas y pruebas, delta y evidencia del candidato concreto. | La aprobación y protección de rama las aplica la persona administradora del repositorio. |

## Protección de main en GitHub

1. En `.github/CODEOWNERS`, añadir una única regla global, por ejemplo `* @organizacion/equipo` con un equipo existente con acceso de escritura. Esta regla cubre también CI, las pruebas, el sello y CODEOWNERS.
2. Crear la regla para main y exigir pull request. Cuando haya un revisor independiente con permiso de escritura, exigir revisión de Code Owners y al menos una aprobación. Descartar aprobaciones antiguas cuando cambie el candidato y exigir la aprobación del cambio revisable más reciente.
3. Exigir el estado `verja` publicado por GitHub Actions y que la rama esté al día. Aplicar las reglas a administradores y mantener vacía la lista de excepciones en el funcionamiento ordinario.
4. Verificar con una PR de prueba que falla y otra que pasa. Confirmar que no se puede integrar la primera, que un nuevo commit invalida la aprobación y que la segunda requiere la aprobación prevista.

La tarea semanal usa la zona UTC del cron. La programación y las ejecuciones dependen de que Actions esté habilitado en el repositorio. La entrega local no acredita una integración remota.

## Ratificar un cambio real

Registrar el motivo, responsable, revisión base y casos afectados. Tras la revisión, incorporar el delta a `changes/accepted.json`, regenerar `specs/current.md` con `node scripts/spec.mjs --write`, actualizar oráculo e implementación en la misma propuesta y regenerar el sello con `node scripts/protection.mjs --write`. Validar el candidato con `node scripts/verify.mjs`.

El sello detecta modificaciones respecto de los valores registrados. La revisión independiente del oráculo, el sello, CODEOWNERS y el flujo de CI está pendiente hasta que haya un segundo revisor. Un hook local solo cubre las herramientas y repositorios configurados. La ejecución de código candidato corresponde a la terminal autorizada o a CI.

Fuentes: [Protección de ramas de GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [Hooks de Codex](https://learn.chatgpt.com/docs/hooks).
