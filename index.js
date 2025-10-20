// ---------------- SOPA DE LETRAS ESTABLE ----------------
const wsGridContainer = document.getElementById('wsGridContainer');
const wordListEl = document.getElementById('wordList');
const wsReset = document.getElementById('wsReset');

const WS_WORDS = ['FISICO','PSICOLOGICO','NEGLIGENCIA','ABANDONO','SOCIETARIO','PATRIMONIAL','SEXUAL'];
const DIRECTIONS = [
  {dx:1,dy:0},{dx:-1,dy:0},{dx:0,dy:1},{dx:0,dy:-1},
  {dx:1,dy:1},{dx:1,dy:-1},{dx:-1,dy:1},{dx:-1,dy:-1}
];

let ws = { size:14, grid:[], placed:[], words:WS_WORDS };

function randomLetter(){ return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random()*26)]; }

function generateGrid(size){
  ws.size = size;
  ws.grid = Array.from({length:size}, ()=>Array.from({length:size}, ()=>' '));
  ws.placed = [];
}

function placeWord(word){
  const s = ws.size;
  word = word.toUpperCase();
  for(let attempt=0; attempt<200; attempt++){
    const dir = DIRECTIONS[Math.floor(Math.random()*DIRECTIONS.length)];
    const x = Math.floor(Math.random()*s);
    const y = Math.floor(Math.random()*s);
    const endX = x + dir.dx*(word.length-1);
    const endY = y + dir.dy*(word.length-1);
    if(endX<0 || endX>=s || endY<0 || endY>=s) continue;
    let ok=true, coords=[];
    for(let i=0;i<word.length;i++){
      const nx=x+dir.dx*i, ny=y+dir.dy*i;
      if(ws.grid[ny][nx]===' '||ws.grid[ny][nx]===word[i]) coords.push([nx,ny]);
      else { ok=false; break; }
    }
    if(!ok) continue;
    for(let i=0;i<word.length;i++){
      const [nx,ny] = coords[i];
      ws.grid[ny][nx] = word[i];
    }
    ws.placed.push({word, coords});
    return true;
  }
  return false;
}

function fillGrid(){
  for(let y=0;y<ws.size;y++)
    for(let x=0;x<ws.size;x++)
      if(ws.grid[y][x]===' ') ws.grid[y][x]=randomLetter();
}

function renderWS(){
  wsGridContainer.innerHTML='';
  const gridEl = document.createElement('div');
  gridEl.className='gridWS';
  gridEl.style.gridTemplateColumns = `repeat(${ws.size},36px)`;
  for(let y=0;y<ws.size;y++){
    for(let x=0;x<ws.size;x++){
      const c = document.createElement('div');
      c.className='cell';
      c.dataset.x = x;
      c.dataset.y = y;
      c.textContent = ws.grid[y][x];
      c.addEventListener('click', ()=>onCellClick(c));
      gridEl.appendChild(c);
    }
  }
  wsGridContainer.appendChild(gridEl);

  wordListEl.innerHTML='';
  ws.words.forEach(w=>{
    const it = document.createElement('div');
    it.className = 'word-item';
    it.textContent = w;
    wordListEl.appendChild(it);
  });
}

function onCellClick(cell){
  cell.classList.toggle('selected');
  checkWords();
}

function checkWords(){
  ws.placed.forEach(wordObj=>{
    const {coords, word} = wordObj;
    if(coords.every(([x,y])=>{
      const c = document.querySelector(`.cell[data-x='${x}'][data-y='${y}']`);
      return c.classList.contains('selected');
    })){
      coords.forEach(([x,y])=>{
        const c = document.querySelector(`.cell[data-x='${x}'][data-y='${y}']`);
        c.classList.add('found');
      });
    }
  });
}

// ---------- SOLO REINICIAR SELECCIONES ----------
wsReset.addEventListener('click', ()=>{
  document.querySelectorAll('.cell').forEach(c=>{
    c.classList.remove('selected');
  });
});

// ---------- GENERAR AL CARGAR PAGINA ----------
document.addEventListener('DOMContentLoaded', ()=>{
  generateGrid(14);
  ws.words.forEach(w => placeWord(w));
  fillGrid();
  renderWS();
});