import { newGame, launch, tick, WIDTH, HEIGHT, STEP, dimensions } from './engine.mjs';
import { LEVELS } from './levels.mjs';

const board = document.querySelector('#board');
const ctx = board.getContext('2d');
const view = Object.fromEntries(['points','level','lives','overlay','message','detail','action','pause','reset','announcement']
  .map((id) => [id, document.getElementById(id)]));
const keys = new Set();
const palette = {
  '1': ['#758bca','#b3c6ff'], '2': ['#8a77b7','#c7b5ee'], '3': ['#4c8f93','#85d2c9'],
  '4': ['#c09463','#f9d593'], H: ['#536078','#8e9dc0'], M: ['#cf7c9f','#ffc1d1']
};
let game = newGame();
let paused = false;
let targetX;
let previous = performance.now();
let carry = 0;
let lastScreen = '';

const background = ctx.createLinearGradient(0, 0, 0, HEIGHT);
background.addColorStop(0, '#22263d');
background.addColorStop(1, '#141827');
const stars = Array.from({length: 105}, (_, i) => ({
  x: (i * 181 + 37) % WIDTH, y: (i * i * 19 + 58) % HEIGHT, r: i % 11 === 0 ? 1.6 : 0.7
}));
const screens = {
  ready: ['Bola preparada', 'Pulsa espacio o usa el botón para lanzar.', 'Lanzar'],
  intro: ['Pulsa para empezar', 'Rompe los ladrillos y mantén la bola en juego.', 'Jugar'],
  paused: ['Partida en pausa', 'Pulsa P o continúa desde aquí.', 'Continuar'],
  'level-clear': ['Nivel superado', 'Prepara el siguiente nivel.', 'Siguiente nivel'],
  lost: ['Fin de partida', 'Puedes empezar una partida nueva.', 'Volver a jugar'],
  won: ['Órbita completada', 'Has superado los tres niveles.', 'Volver a jugar']
};
let hasStarted = false;

function roundRect(x,y,w,h,r) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
}
function draw() {
  ctx.fillStyle = background;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.strokeStyle = '#aaa0c511';
  for(let x=28; x<WIDTH; x+=46) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,HEIGHT); ctx.stroke(); }
  for(let y=24; y<HEIGHT; y+=46) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(WIDTH,y); ctx.stroke(); }
  ctx.fillStyle = '#d7cdef74';
  for(const star of stars) { ctx.beginPath(); ctx.arc(star.x,star.y,star.r,0,Math.PI*2); ctx.fill(); }
  for(const b of game.bricks) {
    if (!b.alive) continue;
    const [base,highlight] = palette[b.color];
    roundRect(b.x,b.y+3,b.w,b.h,5);
    ctx.fillStyle = '#0a0c1a8c'; ctx.fill();
    roundRect(b.x,b.y,b.w,b.h,5);
    ctx.fillStyle = base; ctx.fill();
    ctx.strokeStyle = highlight; ctx.stroke();
    if (b.kind === 'multiplier' || b.hp > 1) {
      ctx.fillStyle = b.kind === 'multiplier' ? '#261829' : '#f1f0ff';
      ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText(b.kind === 'multiplier' ? '×3' : '··',b.x+b.w/2,b.y+14);
    }
  }
  ctx.strokeStyle = '#e892ad44';
  ctx.setLineDash([6,8]); ctx.beginPath(); ctx.moveTo(18,HEIGHT-17); ctx.lineTo(WIDTH-18,HEIGHT-17); ctx.stroke(); ctx.setLineDash([]);
  const {paddleWidth,paddleY,ballRadius} = dimensions;
  roundRect(game.paddleX-paddleWidth/2,paddleY,paddleWidth,12,6);
  ctx.fillStyle = '#f2d198'; ctx.fill();
  for(const b of game.balls) {
    ctx.beginPath(); ctx.arc(b.x,b.y,ballRadius+4,0,Math.PI*2); ctx.fillStyle='#ffe5ad34'; ctx.fill();
    ctx.beginPath(); ctx.arc(b.x,b.y,ballRadius,0,Math.PI*2); ctx.fillStyle='#fff4d7'; ctx.fill();
  }
}

function updateStatus() {
  const values = { points: String(game.score).padStart(4,'0'), level: (game.level+1)+' / '+LEVELS.length, lives:String(game.lives) };
  for (const [field,value] of Object.entries(values)) if (view[field].textContent !== value) view[field].textContent=value;
  const screen = paused ? 'paused' : hasStarted ? game.phase : 'intro';
  if (screen === lastScreen) return;
  const active = screen === 'playing';
  const restoreFocus = active && document.activeElement === view.action;
  view.overlay.hidden = active;
  view.pause.disabled = !active && screen !== 'paused';
  view.pause.textContent = screen === 'paused' ? 'Continuar' : 'Pausa';
  lastScreen = screen;
  if (restoreFocus) board.focus({preventScroll:true});
  if (active) return;
  [view.message.textContent,view.detail.textContent,view.action.textContent] = screens[screen];
  view.announcement.textContent=view.message.textContent;
}

function frame(now) {
  carry += Math.min((now-previous)/1000,0.06);
  previous=now;
  while (carry>=STEP) {
    if (!paused) tick(game,{left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),targetX});
    carry-=STEP;
  }
  draw();
  updateStatus();
  requestAnimationFrame(frame);
}

function primary() {
  if (paused) { paused=false; return; }
  if (game.phase === 'won' || game.phase === 'lost') game=newGame();
  hasStarted=true;
  launch(game);
}
view.action.addEventListener('click',primary);
view.reset.addEventListener('click',() => {
  game=newGame(); paused=false; hasStarted=false; keys.clear(); targetX=undefined;
});
function pause() {
  if (game.phase === 'playing') paused=!paused;
}
view.pause.addEventListener('click',pause);
window.addEventListener('keydown',(event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
    event.preventDefault(); keys.add(event.code); targetX=undefined;
  }
  if (event.repeat) return;
  if (event.code === 'KeyP') pause();
  if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) { event.preventDefault(); primary(); }
});
window.addEventListener('keyup',(e) => keys.delete(e.code));
function pointAt(event) {
  const rect=board.getBoundingClientRect();
  targetX=(event.clientX-rect.left)*WIDTH/rect.width;
}
board.addEventListener('pointermove',pointAt);
board.addEventListener('pointerdown',(event) => {
  pointAt(event);
  if (event.pointerType !== 'mouse') board.setPointerCapture(event.pointerId);
  if (!paused && game.phase === 'ready') primary();
});
window.addEventListener('blur',() => {
  keys.clear();
  if (game.phase === 'playing') paused=true;
});
requestAnimationFrame(frame);
