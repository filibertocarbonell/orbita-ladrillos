# Bitácora de decisiones

| Decisión | Motivo y efecto |
|---|---|
| ADR-01 · Motor separado | Las colisiones, puntuación y vidas se pueden verificar sin navegador. Canvas dibuja el estado y recoge entradas. |
| ADR-02 · Paso fijo | La lógica avanza a intervalos de 1/120 s. El navegador puede dibujar a su propio ritmo. |
| ADR-03 · Orden estable | Y, X e identificadores resuelven impactos del mismo paso. Un ladrillo destruido deja de puntuar. |
| ADR-04 · Oráculo separado | Los resultados esperados se expresan directamente en pruebas protegidas. La mutación conocida se realiza en un directorio temporal. |
| ADR-05 · Servicio local y mínimo | Node sirve una lista cerrada de activos en loopback. Los documentos, registros y pruebas quedan fuera de esa lista. No hay dependencias npm ni servicios de terceros en el juego. |
| ADR-06 · Valores de la demostración | Se adoptan del vídeo la triplicación de bolas activas, el límite de 200, los 50 puntos base y el orden reproducible. Se eligen para este piloto tres vidas, tres tableros originales, diez puntos por ladrillo normal y prioridad del nivel completado si coincide con una caída. |
| ADR-07 · Revisión humana | La solicitud autoriza la demostración. La revisión inicial describe qué se ha implementado. La aceptación explícita de cambios futuros la registra el responsable en la revisión remota y en el delta. |

**Glosario.** Bola activa es una bola que sigue dentro del área de juego. Paso es un intervalo discreto de simulación. Oráculo es el resultado esperado escrito antes de aplicar el cambio. Delta es la propuesta de modificación vinculada a una revisión.
