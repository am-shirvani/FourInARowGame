const modeSelection = document.getElementById('mode-selection');
const btnSingle = document.getElementById('btn-single');
const btnTwo = document.getElementById('btn-two');
const colorSelection = document.getElementById('color-selection');
const chooseBlue = document.getElementById('choose-blue');
const chooseRed = document.getElementById('choose-red');
const gameBoard = document.getElementById('game-board');
const turn = document.getElementById('turn');
const boardElement = document.getElementById('board');
const time = document.getElementById('time');
const winnerPlayer = document.getElementById('winner');
const reset = document.getElementById('reset');

let currentPlayer = 'blue';
let board = [];
let gameActive = false;
let singlePlayer = false;
let userColor = null;
let startTime;
let timerInterval;
let scores = { blue: 0, red: 0 };
let bestTimes = { blue: null, red: null };
let cellElements = [];

function getRandomColor() {
  return Math.random() < 0.5 ? 'blue' : 'red';
}

function startGame(mode) {
  singlePlayer = mode === 'single';
  modeSelection.classList.add('hidden');

  if (singlePlayer) {
    colorSelection.classList.remove('hidden');
  } else {
    currentPlayer = getRandomColor();
    userColor = null;
    gameBoard.classList.remove('hidden');
    initBoard();
  }
}

btnSingle.addEventListener('click', () => startGame('single'));
btnTwo.addEventListener('click', () => startGame('two'));

function selectColor(color) {
  userColor = color;
  currentPlayer = getRandomColor();
  colorSelection.classList.add('hidden');
  gameBoard.classList.remove('hidden');
  initBoard();
  if (currentPlayer !== userColor) {
    setTimeout(computerMove, 500);
  }
}

chooseBlue.addEventListener('click', () => selectColor('blue'));
chooseRed.addEventListener('click', () => selectColor('red'));

function initBoard() {
  boardElement.innerHTML = '';
  board = Array.from({ length: 6 }, () => Array(7).fill(null));
  gameActive = true;
  turn.textContent =
    `Turn: ${currentPlayer === 'blue' ? 'Blue' : 'Red'}`;
  winnerPlayer.textContent = '';
  reset.classList.add('hidden');

  startTime = new Date();
  updateTimer();
  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);

  cellElements = Array.from({ length: 6 }, () => Array(7));
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.addEventListener('click', () => handleMove(col));
      boardElement.appendChild(cell);
      cellElements[row][col] = cell;
    }
  }
}

function updateTimer() {
  const now = new Date();
  const elapsed = Math.floor((now - startTime) / 1000);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const seconds = String(elapsed % 60).padStart(2, '0');
  time.textContent = `${minutes}:${seconds}`;
}

function handleMove(col) {
  if (!gameActive) return;

  for (let row = 5; row >= 0; row--) {
    if (!board[row][col]) {
      board[row][col] = currentPlayer;
      updateBoard();
      if (checkWinner(row, col)) {
        endGame(currentPlayer);
      } else if (isBoardFull()) {
        endGame(null);
      } else {
        currentPlayer = currentPlayer === 'blue' ? 'red' : 'blue';
        turn.textContent =
          `Turn: ${currentPlayer === 'blue' ? 'Blue' : 'Red'}`;
        if (singlePlayer && currentPlayer !== userColor) {
          setTimeout(computerMove, 500);
        }
      }
      break;
    }
  }
}

function updateBoard() {
  const cells = boardElement.children;
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    cell.className = 'cell';
    if (board[row][col]) {
      cell.classList.add(board[row][col]);
    }
  }
}

function isBoardFull() {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      if (board[row][col] === null) {
        return false;
      }
    }
  }
  return true;
}

function computerMove() {
  if (!gameActive) return;
  const availableCols = [];
  for (let col = 0; col < 7; col++) {
    if (board[0][col] === null) availableCols.push(col);
  }
  if (availableCols.length === 0) return;
  const randomCol = availableCols[Math.floor(Math.random() * availableCols.length)];
  handleMove(randomCol);
}

function checkWinner(row, col) {
  const directions = [
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
    { dr: 1, dc: -1 }
  ];
  const color = board[row][col];
  for (let { dr, dc } of directions) {
    let count = 1;
    let cells = [[row, col]];

    for (let i = 1; i < 4; i++) {
      const r = row + dr * i, c = col + dc * i;
      if (r < 0 || r >= 6 || c < 0 || c >= 7 || board[r][c] !== color) break;
      count++;
      cells.push([r, c]);
    }

    for (let i = 1; i < 4; i++) {
      const r = row - dr * i, c = col - dc * i;
      if (r < 0 || r >= 6 || c < 0 || c >= 7 || board[r][c] !== color) break;
      count++;
      cells.push([r, c]);
    }

    if (count >= 4) {
      highlightWin(cells);
      return true;
    }
  }
  return false;
}

function highlightWin(cells) {
  for (let [row, col] of cells) {
    const cell = cellElements[row][col];
    if (cell) cell.classList.add('win');
  }
}

function endGame(winner) {
  gameActive = false;
  clearInterval(timerInterval);

  if (winner) {
    const now = new Date();
    const elapsed = Math.floor((now - startTime) / 1000);
    const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const seconds = String(elapsed % 60).padStart(2, '0');
    const timeStr = `${minutes}:${seconds}`;

    scores[winner]++;
    document.getElementById(`score-${winner}`).textContent = scores[winner];

    if (!bestTimes[winner] || elapsed < bestTimes[winner]) {
      bestTimes[winner] = elapsed;
      document.getElementById(`best-${winner}`).textContent = timeStr;
    }

    winnerPlayer.textContent = `Winner: ${winner === 'blue' ? 'Blue' : 'Red'}`;
  } else {
    winnerPlayer.textContent = 'The game was tied!';
  }

  reset.classList.remove('hidden');
}

reset.addEventListener('click', () => {
  gameBoard.classList.add('hidden');
  colorSelection.classList.add('hidden');
  modeSelection.classList.remove('hidden');
  clearInterval(timerInterval);
});