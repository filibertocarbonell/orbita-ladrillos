# Especificación vigente

Generada desde la base y los deltas aceptados. Revisión 2.

- **FR1** Al destruir un multiplicador se triplican todas las bolas activas si aún quedan ladrillos. Si el multiplicador era el último, se suman sus puntos y se completa el nivel sin crear bolas adicionales.
- **FR2** El multiplicador deja como máximo 200 bolas activas. Con 66 quedan 198; con 67 quedan 200.
- **FR3** Cada ladrillo se destruye y puntúa una sola vez, incluso si recibe impactos simultáneos.
- **FR4** El multiplicador se activa al destruir el ladrillo. Tocar un ladrillo que todavía resiste no lo activa.
- **FR5** Los impactos se ordenan por Y, X, ID de ladrillo e ID de bola.
- **FR6** Un ladrillo multiplicador destruido suma 50 puntos base.
- **FR7** Caer una bola cuando quedan otras conserva la vida. Si cae la última se pierde una vida.
- **FR8** Tres niveles originales, tres vidas iniciales, 10 puntos por ladrillo normal y paso de nivel al limpiar el tablero. Limpiar el tablero tiene prioridad sobre una caída simultánea. La partida termina al agotar vidas o limpiar el tercer tablero.
