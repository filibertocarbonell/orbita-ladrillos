# Entrevista de arranque reutilizable

1. Propósito. ¿Qué problema resuelve, para quién y cómo sabremos que funciona?
2. Alcance. ¿Qué entrada, salida, casos límite y errores deben contemplarse?
3. Responsables. ¿Quién opera, aprueba reglas y revisa cambios críticos?
4. Calidad. ¿Qué volumen, tiempo de respuesta, disponibilidad y recuperación necesita? Fija umbrales medibles para los que importen.
5. Operación. ¿Dónde se ejecuta, con qué permisos, cómo se actualiza y cómo se detiene o revierte?
6. Programación. Cuando proceda, ¿cómo se resuelven repeticiones, retrasos, ejecución concurrente y avisos?

## Registro por criterio

| Regla | Entrada | Acción | Esperado antes de ejecutar | Observado | Revisión | Responsable |
|---|---|---|---|---|---|---|
| FR2 | 67 bolas activas | Destruir un multiplicador | 200 bolas | Registrar tras la prueba | Indicar revisión | Indicar aprobador |
