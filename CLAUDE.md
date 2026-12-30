# Modo hackatón

Este repositorio sirve para ganar eventos de uno o dos días. Lo que se evalúa es una solución clara, con impacto y una demo que se entiende. El código es el medio.

## Al trabajar en `eventos/<evento>/`

1. Lee `BRIEF.md`. Si la frase del punto 1 o los criterios de las bases están vacíos, ayuda a completarlos antes de programar.
2. Cada tarea debe mejorar la demo, el pitch o un criterio de evaluación. Si no lo hace, dilo y propón algo que sí.
3. Construye primero el recorrido completo de tres pasos, aunque sea simulado. Después mejora lo que el jurado verá.
4. HTML, CSS y JavaScript sin dependencias, con rutas relativas y funcionando sin internet. Agrega un framework, servidor o base de datos solo si las bases lo exigen o la demo no se puede contar sin ello.
5. Lo simulado se declara en el `README.md` del evento. No inventes cifras, fuentes, citas ni usuarios.
6. Nada de arquitectura, suites de tests ni documentación extra durante el evento.
7. Al llegar al 60 % del tiempo se dejan de agregar funciones. Queda pulir, grabar el respaldo y ensayar.

Si las bases prohíben trabajo previo, antes del inicio solo se prepara lo genérico: `plantilla/` y `scripts/`.

## Estructura

- `plantilla/`: base de cada evento. `scripts/nuevo.sh "Nombre"` la copia a `eventos/`.
- `scripts/taller.mjs`: recibe pedidos desde el celular. Sin dependencias.
- `playbook/`: cómo preparar el pitch, el tiempo y el celular.
- `Space Apps/`, `Stacks/`: proyectos anteriores. No los muevas: INTI Space está desplegado en Vercel.
