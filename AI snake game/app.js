const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const box = 20;

let snake = [{ x: 9 * box, y: 10 * box }];
let food = { x: 5 * box, y: 5 * box };
let direction = 'RIGHT';
let score = 0;
let modoIA = false;
let gameStarted = false;
let game;

const scoreElement = document.getElementById('score');
const statusLabel = document.getElementById('status-label');
const overlay = document.getElementById('game-overlay');
const overlayText = document.getElementById('overlay-text');
const startBtn = document.getElementById('start-btn');
const restartButton = document.getElementById('restart-button');
const iaButton = document.getElementById('toggle-ia');

function getSafeFood() {
    let newPos;
    do { newPos = { x: Math.floor(Math.random() * 20) * box, y: Math.floor(Math.random() * 20) * box };
    } while (snake.some(s => s.x === newPos.x && s.y === newPos.y));
    return newPos;
}

function aStar() {
    let start = snake[0];
    let openList = [{ ...start, g: 0, h: Math.abs(start.x - food.x) + Math.abs(start.y - food.y), f: 0, parent: null }];
    let closedList = [];
    while (openList.length > 0) {
        let current = openList.reduce((prev, curr) => (curr.f < prev.f ? curr : prev));
        if (current.x === food.x && current.y === food.y) {
            let path = [];
            while (current.parent) { path.push(current); current = current.parent; }
            return path.reverse();
        }
        openList = openList.filter(n => n !== current);
        closedList.push(current);
        [{x:0, y:-box, dir:'UP'}, {x:0, y:box, dir:'DOWN'}, {x:-box, y:0, dir:'LEFT'}, {x:box, y:0, dir:'RIGHT'}].forEach(move => {
            let n = { x: current.x + move.x, y: current.y + move.y, dir: move.dir };
            if (n.x >= 0 && n.x < 400 && n.y >= 0 && n.y < 400 && !snake.some(s => s.x === n.x && s.y === n.y) && !closedList.find(c => c.x === n.x && c.y === n.y)) {
                let g = current.g + 1;
                let f = g + Math.abs(n.x - food.x) + Math.abs(n.y - food.y);
                if (!openList.find(o => o.x === n.x && o.y === n.y)) openList.push({ ...n, g, f, parent: current });
            }
        });
    }
    return null;
}

function findSafeMove() {
    const head = snake[0];
    const moves = [{x:0, y:-box, dir:'UP'}, {x:0, y:box, dir:'DOWN'}, {x:-box, y:0, dir:'LEFT'}, {x:box, y:0, dir:'RIGHT'}];
    for (let m of moves) {
        let n = { x: head.x + m.x, y: head.y + m.y };
        if (n.x >= 0 && n.x < 400 && n.y >= 0 && n.y < 400 && !snake.some(s => s.x === n.x && s.y === n.y)) return m.dir;
    }
    return null;
}

function gameOver(reason) {
    gameStarted = false;
    clearInterval(game);
    overlayText.textContent = reason;
    startBtn.textContent = "Try Again";
    overlay.classList.remove('hidden');
}

function resetGame() {
    snake = [{ x: 9 * box, y: 10 * box }];
    direction = 'RIGHT';
    score = 0;
    scoreElement.textContent = score;
    food = getSafeFood();
    overlay.classList.add('hidden');
    gameStarted = true;
    clearInterval(game);
    game = setInterval(draw, 100);
}

iaButton.addEventListener('click', () => { modoIA = !modoIA; statusLabel.textContent = modoIA ? "Mode: AI Active" : "Mode: Manual"; });
startBtn.addEventListener('click', resetGame);
restartButton.addEventListener('click', resetGame);

document.addEventListener('keydown', (e) => {
    if (!modoIA) {
        // Mapeamento: W=87, A=65, S=83, D=68
        const key = e.keyCode;
        
        if ((key === 37 || key === 65) && direction !== 'RIGHT') direction = 'LEFT';  // A ou Seta Esquerda
        else if ((key === 38 || key === 87) && direction !== 'DOWN') direction = 'UP';   // W ou Seta Cima
        else if ((key === 39 || key === 68) && direction !== 'LEFT') direction = 'RIGHT'; // D ou Seta Direita
        else if ((key === 40 || key === 83) && direction !== 'UP') direction = 'DOWN';    // S ou Seta Baixo
    }
});

function draw() {
    if (!gameStarted) return;
    if (modoIA) {
        let path = aStar();
        if (path && path.length > 0) direction = path[0].dir;
        else { let safe = findSafeMove(); if (safe) direction = safe; }
    }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 400, 400);
    snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? '#38bdf8' : '#fff'; ctx.fillRect(s.x, s.y, box - 2, box - 2); });
    ctx.fillStyle = '#ef4444'; ctx.fillRect(food.x, food.y, box - 2, box - 2);
    let head = { ...snake[0] };
    if (direction === 'LEFT') head.x -= box; else if (direction === 'UP') head.y -= box; else if (direction === 'RIGHT') head.x += box; else if (direction === 'DOWN') head.y += box;
    if (head.x === food.x && head.y === food.y) { score++; scoreElement.textContent = score; food = getSafeFood(); } else snake.pop();
    if (head.x < 0 || head.x >= 400 || head.y < 0 || head.y >= 400 || snake.some(s => s.x === head.x && s.y === head.y)) gameOver("Game Over!");
    snake.unshift(head);
}
const revealElements = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting){
            entry.target.classList.add('visible');
        }
    });
}, { threshold:0.15 });

revealElements.forEach(el => observer.observe(el));
window.addEventListener('scroll', () => {
    const header = document.querySelector('.main-header');
    header.classList.toggle('scrolled', window.scrollY > 50);
});