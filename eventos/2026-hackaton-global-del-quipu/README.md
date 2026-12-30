# Hackatón Global del Quipu 2026: Kryvanta

Documentación de mi participación. El código no forma parte de este repositorio.

- **Evento:** [Hackatón Global del Quipu 2026](https://luma.com/20r90p2n), organizado por Arándano
- **Fecha y lugar:** del 27 al 29 de noviembre de 2026, Cusco y en línea
- **Bases:** [hackatonquipu.com/bases](https://hackatonquipu.com/bases)
- **Tecnología:** Python, FastAPI, React, three.js y SQLite

## El problema

Los quipus guardaban información con cuerdas, colores y nudos, y todavía no sabemos leer la mayoría.

El reto partía del «modelo de Huánuco», una reconstrucción basada en un documento de 1549. Había que crear un programa que dijera si otros quipus organizan la información de forma parecida, usando el color, el valor y la posición de más de 37 000 cuerdas.

## Qué hice

1. **Preparar los datos.** Cargarlos y validarlos, sin rellenar los valores que faltaban.
2. **Buscar el patrón.** Comparar cada quipu con los números del modelo (por ejemplo, 1500 + 500 = 2000) y ordenarlos por parecido.
3. **Ponerlo a prueba.** Repetir la búsqueda con modelos falsos de la misma forma. Si los falsos coinciden igual de bien, el parecido no significa nada.
4. **Mostrarlo.** Una aplicación web para explorar los quipus en 2D y 3D, compararlos y consultar los resultados, con un asistente de IA que responde a partir de los datos.

## Qué encontré

**Ningún quipu coincide con el modelo de Huánuco más de lo que se esperaría por azar.**

- El más parecido fue KH0402, del valle de Ica: contiene 800, 1500, 500 y 2000. Pero en la mitad de las pruebas con modelos falsos algún quipu coincidía igual de bien (p = 0,51).
- Mis tres candidatos iniciales quedaron descartados al corregir el método: no contenían ningún número de los bloques del modelo.
- Diez de 412 quipus sí tienen más cuerdas que suman a sus vecinas de lo esperable por azar.

Nada de esto descifra un quipu. Es un resultado negativo, pero comprobable.

## Qué haría distinto

- **Contar primero el hallazgo.** «Parecía que lo habíamos encontrado, hasta que lo pusimos a prueba» era una buena historia para el pitch, y quedó repartida entre diez secciones.
- **Construir una sola pantalla:** el mejor candidato junto a un modelo falso que coincide igual de bien.
- **Escribir el guion antes que el código**, con los criterios del jurado a la vista.

El análisis completo está en [lecciones](../../playbook/lecciones.md).
