# challenges

Mi espacio para hackatones: un método, una plantilla y los proyectos de cada evento.

La idea es simple: en uno o dos días gana una solución que se entiende, con impacto y una demo que funciona. Primero el problema y el pitch, después el código.

## Empezar un evento

```bash
scripts/nuevo.sh "Nombre del evento"                     # crea eventos/<año>-<nombre>
node scripts/taller.mjs eventos/<año>-<nombre> --tunel   # tu equipo pide cambios desde el celular
```

1. Completar `BRIEF.md`: la frase, los criterios y los tres pasos de la demo.
2. Escribir `GUION.md`.
3. Construir `demo/` y ajustar `pitch/`.
4. Ensayar.

Requiere Node 22 o superior y [Claude Code](https://code.claude.com). `qrencode` muestra el QR y `cloudflared` abre el túnel.

## Playbook

- [Cómo se arma un buen pitch](playbook/pitch.md)
- [Cómo repartir el tiempo](playbook/tiempo.md)
- [Pedir cambios desde el celular](playbook/celular.md)
- [Lecciones de cada evento](playbook/lecciones.md)

## Proyectos

| Año | Evento | Proyecto | Tecnología |
|---|---|---|---|
| 2026 | [Stellar AI Lab, Cusco](https://luma.com/7guogbui) (taller) | [Agente detective que paga por pistas](./eventos/2026-stellar-ai-lab-cusco/) (documentación) | JavaScript, Stellar |
| 2026 | [Hackatón Global del Quipu](https://luma.com/20r90p2n) | [Kryvanta](./eventos/2026-hackaton-global-del-quipu/) (documentación) | Python, React |
| 2024 | NASA Space Apps Challenge | [INTI Space](./Space%20Apps/INTI%20Space/) · [ver en línea](https://inti-space.vercel.app/) | HTML, CSS, JavaScript |
| — | [Cusco Nakamoto Workshop](./Stacks/Cusco%20Nakamoto%20Workshop/) (taller) | Contratos inteligentes en Stacks | Clarity, TypeScript |
