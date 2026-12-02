# Trabajo en el proyecto

- Consulta specs/current.md y docs/decisiones.md antes de cambiar el comportamiento.
- El motor y las reglas están en src/engine.mjs y src/rules.mjs. La presentación está en src/game.mjs y src/game.css.
- Si una regla no está definida, agrupa las preguntas. Registra las suposiciones reversibles como tales.
- Si cambia una regla vigente, redacta un delta desde la revisión vigente y somételo a la persona responsable.
- Las expectativas de tests/protected no se cambian para hacer pasar un candidato. Una expectativa discutida vuelve a la persona que aprueba el comportamiento.
- Verifica desde una terminal autorizada con node scripts/verify.mjs. Registra comandos, resultados y comprobaciones pendientes.
- Los ensayos se realizan en copias aisladas y pueden descartarse por completo.
