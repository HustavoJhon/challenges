// → o espacio: siguiente · ←: anterior · T: cronómetro · F: pantalla completa
const laminas = [...document.querySelectorAll('section')];
const reloj = document.getElementById('reloj');
let actual = 0, inicio = null;

function ir(n) {
  actual = Math.max(0, Math.min(laminas.length - 1, n));
  laminas.forEach((l, i) => l.classList.toggle('activa', i === actual));
  history.replaceState(null, '', `#${actual + 1}`);
}
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); ir(actual + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ir(actual - 1); }
  else if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (e.key.toLowerCase() === 't') { inicio = inicio ? null : Date.now(); reloj.hidden = !inicio; pintar(); }
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('a')) ir(actual + (e.clientX < innerWidth / 3 ? -1 : 1));
});
function pintar() {
  if (!inicio) return;
  const s = Math.floor((Date.now() - inicio) / 1000);
  reloj.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(pintar, 500);
ir((parseInt(location.hash.slice(1), 10) || 1) - 1);
