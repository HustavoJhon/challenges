#!/usr/bin/env node
// Taller: tu equipo pide cambios desde el celular y Claude los hace en la carpeta del evento.
// Uso: node scripts/taller.mjs eventos/<evento> [--tunel] [--revisar] [--puerto 4321] [--modelo sonnet]
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Resolver } from 'node:dns/promises';
import { cp, mkdir, readFile, readdir, realpath, rm, stat } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const { values: op, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    tunel: { type: 'boolean', default: false },
    revisar: { type: 'boolean', default: false },
    puerto: { type: 'string', default: '4321' },
    modelo: { type: 'string' },
  },
});

const salir = (msg) => { console.error(msg); process.exit(1); };
if (!positionals[0]) salir('Uso: node scripts/taller.mjs eventos/<evento> [--tunel] [--revisar]');
const RAIZ = await realpath(positionals[0]).catch(() => salir(`No existe la carpeta ${positionals[0]}`));
await stat(path.join(RAIZ, 'demo/index.html')).catch(() => salir('Esa carpeta no tiene demo/index.html. Créala con scripts/nuevo.sh'));
if (op.tunel && spawnSync('cloudflared', ['--version']).error) {
  salir('Falta cloudflared. Instálalo con: sudo pacman -S cloudflared');
}

const PUERTO = Number(op.puerto);
const CLAVE = randomBytes(16).toString('hex');
const COPIAS = path.join(RAIZ, '.taller');
const PARTES = ['demo', 'pitch', 'BRIEF.md', 'GUION.md', 'README.md'];
const LIMITE_MS = 10 * 60 * 1000;
const REGLAS = `Eres el desarrollador de un equipo en una hackatón. Los pedidos llegan desde un celular, a veces dictados: interpreta con sentido común.
- Lee BRIEF.md para entender el problema. La demo está en demo/ y las láminas en pitch/.
- Solo HTML, CSS y JavaScript simples, sin dependencias ni pasos de compilación. Rutas relativas.
- Haz el cambio más pequeño que cumpla el pedido y que la demo siga funcionando de principio a fin.
- Si algo es simulado, anótalo en README.md. No inventes cifras de impacto ni fuentes.
- Responde en español, en una o dos frases sin tecnicismos ni formato Markdown: qué cambió y qué mirar. La vista del celular se actualiza sola: no pidas abrir ni recargar archivos.`;

const pedidos = []; // { id, autor, texto, estado, respuesta }
let version = Date.now();
let sesion = null;
let trabajando = false;
let consola = null;

// ---------- copias para poder deshacer ----------
async function copiar(desde, hasta) {
  for (const parte of PARTES) {
    await rm(path.join(hasta, parte), { recursive: true, force: true });
    await cp(path.join(desde, parte), path.join(hasta, parte), { recursive: true })
      .catch((e) => { if (e.code !== 'ENOENT') throw e; });
  }
}
const listarCopias = async () =>
  (await readdir(COPIAS).catch(() => [])).filter((n) => /^\d+$/.test(n)).sort((a, b) => a - b);

async function guardarCopia() {
  const destino = path.join(COPIAS, String(Date.now()));
  await mkdir(destino, { recursive: true });
  await copiar(RAIZ, destino);
}
async function deshacer() {
  const ultima = (await listarCopias()).at(-1);
  if (!ultima) return false;
  await copiar(path.join(COPIAS, ultima), RAIZ);
  await rm(path.join(COPIAS, ultima), { recursive: true });
  sesion = null; // Claude debe volver a leer los archivos
  version = Date.now();
  return true;
}

// ---------- Claude ----------
function pedirAClaude(pedido) {
  const args = ['-p', '--restricted', '--strict-mcp-config',
    '--tools', 'Read,Edit,Write,Glob,Grep',
    '--permission-mode', 'acceptEdits',
    '--append-system-prompt', REGLAS,
    '--output-format', 'json'];
  if (op.modelo) args.push('--model', op.modelo);
  if (sesion) args.push('--resume', sesion);

  return new Promise((listo) => {
    const p = spawn('claude', args, { cwd: RAIZ, stdio: ['pipe', 'pipe', 'pipe'], timeout: LIMITE_MS });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.stdin.on('error', () => {});
    p.on('error', (e) => listo({ ok: false, texto: `No se pudo abrir Claude: ${e.message}` }));
    p.on('close', () => {
      try {
        const r = JSON.parse(out);
        if (r.session_id && !r.is_error) sesion = r.session_id;
        listo({ ok: !r.is_error, texto: r.result || 'Claude terminó sin dar respuesta.' });
      } catch {
        listo({ ok: false, texto: err.trim().slice(-400) || 'Claude se detuvo antes de terminar.' });
      }
    });
    p.stdin.end(`${pedido.autor} pide:\n${pedido.texto}`);
  });
}

async function atenderCola() {
  if (trabajando) return;
  trabajando = true;
  try {
    let p;
    while ((p = pedidos.find((x) => x.estado === 'en cola'))) {
      if (op.revisar) {
        consola ??= readline.createInterface({ input: process.stdin, output: process.stdout });
        const r = await consola.question(`\n${p.autor}: ${p.texto}\n¿Hacerlo? [S/n] `);
        if (/^n/i.test(r.trim())) { p.estado = 'rechazado'; continue; }
      }
      p.estado = 'trabajando';
      console.log(`→ ${p.autor}: ${p.texto}`);
      try {
        await guardarCopia();
        const r = await pedirAClaude(p);
        p.estado = r.ok ? 'listo' : 'falló';
        p.respuesta = r.texto;
      } catch (e) {
        p.estado = 'falló';
        p.respuesta = e.message;
      }
      version = Date.now();
      console.log(`  ${p.estado}: ${p.respuesta}`);
    }
  } finally {
    trabajando = false;
  }
}

// ---------- servidor ----------
const TIPOS = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};
const esClave = (v) => {
  const a = Buffer.from(String(v ?? '')), b = Buffer.from(CLAVE);
  return a.length === b.length && timingSafeEqual(a, b);
};
const json = (res, codigo, datos) => {
  res.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(datos));
};
async function archivo(res, ruta) {
  const datos = await readFile(ruta).catch(() => null);
  if (!datos) { res.writeHead(404); return res.end('No encontrado'); }
  const tipo = TIPOS[path.extname(ruta).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': /^text|json|svg/.test(tipo) ? `${tipo}; charset=utf-8` : tipo, 'cache-control': 'no-store' });
  res.end(datos);
}
async function leerCuerpo(req) {
  let t = '';
  for await (const d of req) { t += d; if (t.length > 20_000) throw new Error('Pedido demasiado largo'); }
  return JSON.parse(t);
}

const servidor = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.searchParams.has('k') && esClave(url.searchParams.get('k'))) {
      res.writeHead(302, { 'set-cookie': `taller=${CLAVE}; HttpOnly; SameSite=Lax; Path=/`, location: url.pathname });
      return res.end();
    }
    if (!esClave(/(?:^|;\s*)taller=(\w+)/.exec(req.headers.cookie ?? '')?.[1])) {
      res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
      return res.end('Escanea el código QR de la laptop para entrar.');
    }

    if (req.method === 'POST') {
      if (!req.headers['content-type']?.startsWith('application/json')) return json(res, 415, { error: 'Se espera JSON' });
      if (url.pathname === '/pedido') {
        const c = await leerCuerpo(req);
        const texto = String(c.texto ?? '').trim().slice(0, 4000);
        if (!texto) return json(res, 400, { error: 'Escribe qué quieres cambiar' });
        const autor = String(c.autor ?? '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Equipo';
        pedidos.push({ id: pedidos.length + 1, autor, texto, estado: 'en cola', respuesta: '' });
        atenderCola();
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/deshacer') {
        if (trabajando) return json(res, 409, { error: 'Espera a que termine el pedido actual' });
        trabajando = true;
        let hecho;
        try { hecho = await deshacer(); } finally { trabajando = false; }
        atenderCola();
        return hecho ? json(res, 200, { ok: true }) : json(res, 409, { error: 'No hay nada que deshacer' });
      }
      return json(res, 404, { error: 'No existe' });
    }

    if (url.pathname === '/') return archivo(res, path.join(AQUI, 'taller.html'));
    if (url.pathname === '/estado') {
      return json(res, 200, { evento: path.basename(RAIZ), version, pedidos: pedidos.slice(-30) });
    }
    const m = /^\/(demo|pitch)(\/.*)?$/.exec(url.pathname);
    if (m) {
      if (!m[2]) { res.writeHead(302, { location: `/${m[1]}/` }); return res.end(); }
      const base = path.join(RAIZ, m[1]);
      let ruta = path.normalize(path.join(base, decodeURIComponent(m[2])));
      if (ruta.endsWith(path.sep)) ruta = path.join(ruta, 'index.html');
      const real = await realpath(ruta).catch(() => null);
      if (real?.startsWith(base + path.sep)) return archivo(res, real);
    }
    res.writeHead(404); res.end('No encontrado');
  } catch (e) {
    if (!res.headersSent) json(res, 400, { error: e.message }); else res.end();
  }
});

function ipLocal() {
  for (const [nombre, dirs] of Object.entries(os.networkInterfaces())) {
    if (/^(docker|br-|veth|virbr|tailscale|tun|wg)/.test(nombre)) continue;
    const d = dirs.find((x) => x.family === 'IPv4' && !x.internal);
    if (d) return d.address;
  }
  return null;
}
function mostrar(base) {
  const enlace = `${base}/?k=${CLAVE}`;
  console.log('\nEscanea desde el celular:\n');
  spawnSync('qrencode', ['-t', 'ANSIUTF8', enlace], { stdio: 'inherit' });
  console.log(`\nCelular: ${enlace}`);
  console.log(`Laptop:  http://localhost:${PUERTO}/?k=${CLAVE}`);
  console.log('\nQuien tenga este enlace puede pedir cambios. Ctrl+C lo cierra.\n');
}

// Cloudflare puede tardar en publicar el nombre del túnel. Se pregunta a su propio servidor DNS
// porque uno normal recordaría el «no existe» y el enlace seguiría fallando después.
async function esperarNombre(host) {
  const dns = new Resolver({ timeout: 3000, tries: 1 });
  const [ns] = await dns.resolveNs('trycloudflare.com');
  dns.setServers(await dns.resolve4(ns));
  const inicio = Date.now();
  for (let avisado = false; ; ) {
    try { await dns.resolve4(host); return; } catch {}
    if (!avisado && Date.now() - inicio > 20_000) {
      avisado = true;
      console.log('Cloudflare está tardando en publicar el enlace. Puedes seguir esperando, o cerrar y usar');
      console.log('la conexión compartida de un celular sin --tunel (ver playbook/celular.md).');
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
}

servidor.on('error', (e) => salir(e.code === 'EADDRINUSE' ? `El puerto ${PUERTO} está ocupado. Usa --puerto 4322` : e.message));
servidor.listen(PUERTO, op.tunel ? '127.0.0.1' : '0.0.0.0', () => {
  if (!op.tunel) {
    const ip = ipLocal();
    if (!ip) console.log('Sin red: solo funcionará en esta laptop.');
    return mostrar(`http://${ip ?? 'localhost'}:${PUERTO}`);
  }
  console.log('Abriendo el túnel…');
  const t = spawn('cloudflared', ['tunnel', '--url', `http://127.0.0.1:${PUERTO}`], { stdio: ['ignore', 'ignore', 'pipe'] });
  let registro = '', visto = false;
  t.stderr.on('data', (d) => {
    if (visto) return;
    registro += d;
    const u = /https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/.exec(registro);
    if (u) {
      visto = true;
      esperarNombre(new URL(u[0]).host)
        .catch((e) => console.log(`No se pudo comprobar el enlace (${e.code}); quizá tarde en abrir.`))
        .then(() => mostrar(u[0]));
    }
  });
  t.on('close', () => salir(`El túnel se cerró.\n${visto ? '' : registro.slice(-600)}`));
  process.on('exit', () => t.kill());
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(0));
});
