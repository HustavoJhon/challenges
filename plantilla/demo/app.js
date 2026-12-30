const $ = (id) => document.getElementById(id);
const PASOS = ['paso-1', 'paso-2', 'paso-3'];
const ver = (paso) => PASOS.forEach((p) => { $(p).hidden = p !== paso; });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

document.title = DEMO.nombre;
$('nombre').textContent = DEMO.nombre;
$('promesa').textContent = DEMO.promesa;
$('pregunta').textContent = DEMO.pregunta;
$('entrada').value = DEMO.ejemplo;
$('accion').textContent = DEMO.accion;
$('titulo-resultado').textContent = DEMO.tituloResultado;

$('paso-1').addEventListener('submit', async (e) => {
  e.preventDefault();
  ver('paso-2');
  for (const mensaje of DEMO.proceso) {
    $('proceso').textContent = mensaje;
    await esperar(900);
  }
  $('resultados').replaceChildren(...DEMO.resultados.map(({ titulo, detalle }) => {
    const li = document.createElement('li');
    const h = document.createElement('h3');
    const p = document.createElement('p');
    h.textContent = titulo;
    p.textContent = detalle;
    li.append(h, p);
    return li;
  }));
  ver('paso-3');
  $('paso-3').focus();
});

$('reiniciar').addEventListener('click', () => ver('paso-1'));
