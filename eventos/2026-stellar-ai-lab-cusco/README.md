# Stellar AI Lab, Cusco 2026: El Caso del Choclo Gigante

Documentación de mi participación. El código no forma parte de este repositorio.

- **Evento:** [Stellar AI Lab, Cusco](https://luma.com/7guogbui), del Programa de Embajadores Stellar en Perú
- **Fecha y lugar:** 12 de diciembre de 2026, Centro Digital Continental, Cusco
- **Formato:** taller guiado de cuatro horas, con ranking entre los participantes
- **Tecnología:** JavaScript, x402 y la red de prueba de Stellar

## El problema

Un agente de IA puede decidir qué información necesita, pero normalmente no puede pagarla solo. El protocolo x402 lo resuelve: el servidor responde «esto cuesta tanto», el agente firma el pago y recibe el recurso.

Para practicarlo había un misterio: alguien robó un choclo gigante. Cada agente tenía 0,04 USDC de prueba, sin valor real, para comprar pistas, interrogar sospechosos y acusar al culpable. No alcanzaba para comprarlo todo.

## Qué hice

El taller daba hechos el motor del agente y los pagos. Mi parte fue diseñar al detective, el **Inspector Hustavo**:

1. **Personalidad:** metódico, desconfiado y tacaño.
2. **Estrategia de gasto:** comprar de la pista más barata a la más cara y evitar la quinta, que costaba la mitad del presupuesto.
3. **Regla para acusar:** hacerlo cuando dos pistas independientes señalaran a la misma persona y nada la descartara.

## Qué pasó

**El agente pagó por su cuenta, pero no resolvió el caso.** Falló las dos acusaciones permitidas.

| Paso | Gasto en USDC de prueba |
|---|---|
| Cuatro pistas | 0,0071 |
| Primera acusación, a Tía Timpu: incorrecta | 0,0100 |
| Un interrogatorio, a Don Chiriuchu | 0,0051 |
| Segunda acusación, a Api: incorrecta | 0,0100 |
| **Total** | **0,0322** |

Fueron siete pagos reales en la red de prueba. [Ver uno en Stellar Expert](https://stellar.expert/explorer/testnet/tx/8e7688646e5fdbb8e374402f6bb959118b296fda18002d063f9a81d599a51dc4).

## Qué haría distinto

- **No ahorrar tanto en información.** Cada acusación fallida costó más que las cuatro pistas juntas.
- **Interrogar al sospechoso antes de acusarlo.** El agente acusó a dos personas sin interrogar a ninguna de ellas.
- **Exigir pruebas más fuertes.** Dos indicios que coinciden no bastan: la regla debía pedir también revisar motivo, coartada y otros sospechosos.

## Para una próxima hackatón

Un agente que paga por lo que usa sirve cuando hace falta un dato puntual y no una suscripción. Y la historia del choclo hizo fácil de entender una tecnología abstracta: eso mismo necesita un pitch.
