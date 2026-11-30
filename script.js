// Tic Tac Toe: two-player game logic
const welcome = document.getElementById('welcome');
const game = document.getElementById('game');
const startBtn = document.getElementById('startBtn');
const cells = [...document.querySelectorAll('.cell')];
const statusText = document.getElementById('status');
const result = document.getElementById('result');
const resultTitle = document.getElementById('resultTitle');
const resultText = document.getElementById('resultText');

let board = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let scores = { X: 0, O: 0, draw: 0 };

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

// A tiny Web Audio tone avoids needing external sound files.
function playTone(frequency = 500, duration = 0.09) {
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
    oscillator.onended = () => audio.close();
  } catch (error) {
    // The game still works if the browser blocks audio.
  }
}

startBtn.addEventListener('click', () => {
  welcome.classList.add('hidden');
  game.classList.remove('hidden');
});

cells.forEach(cell => cell.addEventListener('click', () => {
  const index = Number(cell.dataset.index);
  if (gameOver || board[index] !== '') return;

  board[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase());
  cell.setAttribute('aria-label', `${currentPlayer} placed here`);
  playTone(currentPlayer === 'X' ? 520 : 650);

  const winningLine = winningLines.find(line => line.every(i => board[i] === currentPlayer));
  if (winningLine) {
    finishRound(currentPlayer, winningLine);
  } else if (board.every(value => value !== '')) {
    finishRound('draw');
  } else {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
  }
}));

function finishRound(winner, line = []) {
  gameOver = true;
  if (winner === 'draw') {
    scores.draw++;
    resultTitle.textContent = "It's a draw!";
    resultText.textContent = 'A well-played round by both.';
    statusText.innerHTML = '<span class="status-dot"></span> Round complete';
    playTone(360, 0.18);
  } else {
    scores[winner]++;
    line.forEach(index => cells[index].classList.add('winner'));
    resultTitle.textContent = `Player ${winner} wins!`;
    resultText.textContent = 'Beautifully played!';
    statusText.innerHTML = '<span class="status-dot"></span> We have a winner!';
    playTone(780, 0.2);
  }
  result.classList.remove('hidden');
  updateScores();
  document.getElementById('xCard').classList.toggle('active-score', winner === 'X');
  document.getElementById('oCard').classList.toggle('active-score', winner === 'O');
  document.getElementById('drawCard').classList.toggle('active-score', winner === 'draw');
}

function updateStatus() {
  statusText.innerHTML = `<span class="status-dot"></span> Player ${currentPlayer}'s turn`;
  document.getElementById('xCard').classList.toggle('active-score', currentPlayer === 'X');
  document.getElementById('oCard').classList.toggle('active-score', currentPlayer === 'O');
  document.getElementById('drawCard').classList.remove('active-score');
}

function updateScores() {
  document.getElementById('xScore').textContent = scores.X;
  document.getElementById('oScore').textContent = scores.O;
  document.getElementById('drawScore').textContent = scores.draw;
}

function restartRound() {
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameOver = false;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });
  result.classList.add('hidden');
  updateStatus();
}

document.getElementById('restartBtn').addEventListener('click', restartRound);
document.getElementById('resetBtn').addEventListener('click', () => {
  scores = { X: 0, O: 0, draw: 0 };
  updateScores();
  restartRound();
});
