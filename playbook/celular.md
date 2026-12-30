# Pedir cambios desde el celular

Hay dos formas, según de quién sea el celular.

## El celular de un compañero: el taller

```bash
node scripts/taller.mjs eventos/<evento> --tunel
```

Tu compañero escanea el QR y escribe o dicta lo que quiere. Claude lo hace en tu laptop y la demo se actualiza en su pantalla. No necesita cuenta ni instalar nada.

| Opción | Para qué |
|---|---|
| `--tunel` | Funciona en cualquier red, incluso si el celular usa sus datos. Necesita `cloudflared` |
| *(sin túnel)* | Solo si ambos están en el mismo wifi |
| `--revisar` | Tú apruebas cada pedido en la terminal |
| `--modelo sonnet` | Cambia el modelo |
| `--puerto 4322` | Si el 4321 está ocupado |

Instalación, una sola vez: `sudo pacman -S cloudflared`.

**Abre el túnel con tiempo.** El QR aparece cuando el enlace ya funciona. En diciembre de 2026 Cloudflare tardaba desde segundos hasta unos 14 minutos en publicar los enlaces nuevos ([reporte](https://github.com/cloudflare/cloudflared/issues/1835)).

**Plan B, sin túnel:** conecta la laptop a la conexión compartida de un celular y abre el taller sin `--tunel`. Tampoco depende del wifi del evento, que a veces no deja que los equipos se vean entre sí.

Sin túnel, el firewall de la laptop puede bloquear al celular. Para permitirlo en redes locales:

```bash
sudo ufw allow from 192.168.0.0/16 to any port 4321 proto tcp
sudo ufw allow from 172.20.10.0/28 to any port 4321 proto tcp   # conexión compartida de iPhone
```

**Qué puede hacer quien tiene el enlace.** Pedir cambios y ver la demo y las láminas. Claude trabaja en modo restringido: solo lee y edita la carpeta del evento, sin terminal. Cada pedido gasta de tu cuenta, así que no proyectes el QR. El enlace deja de funcionar al cerrar el taller.

**Si algo sale mal.** «Deshacer» vuelve a como estaba antes del último pedido, incluidos los cambios que tú hayas hecho a mano desde entonces. Mientras el taller esté abierto, evita editar los mismos archivos.

**Pedidos que funcionan bien:** uno por mensaje, describiendo lo que la persona ve. «Al tocar Buscar, que salgan tres farmacias con precio y distancia» funciona mejor que «mejora la página».

## Tu propio celular: Remote Control

```bash
cd eventos/<evento>
claude remote-control
```

Presiona espacio para ver el QR y ábrelo en la app de Claude con tu cuenta. Controla una sesión completa en tu laptop, así que no es para prestarla. Requiere plan de suscripción, no API key. [Documentación](https://code.claude.com/docs/en/remote-control)

En ambos casos la laptop debe seguir encendida y con internet.

## Publicar para el jurado

El taller es para el equipo. Para entregar un enlace estable:

```bash
cd eventos/<evento>
vercel deploy --prod
```

La demo queda en `/demo/` y las láminas en `/pitch/`.
