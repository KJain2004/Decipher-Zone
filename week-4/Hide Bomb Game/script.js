//Config 
const GRID_SIZE = 4; // 4x4 grid
const TOTAL_TILES = GRID_SIZE * GRID_SIZE;
const MAX_ATTEMPTS = 8; // player must restart once this many clicks are used up

// State
let bombIndex = null;
let revealedCount = 0;
let attemptsLeft = MAX_ATTEMPTS;
let gameOver = false;

//DOM references
const gridEl = document.getElementById('grid');
const statusEl = document.getElementById('status');
const attemptsEl = document.getElementById('attempts');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const overlayBtn = document.getElementById('overlayBtn');

// Game setup 
function initGame() {
  gridEl.innerHTML = '';
  gridEl.classList.remove('frozen');
  bombIndex = Math.floor(Math.random() * TOTAL_TILES);
  revealedCount = 0;
  attemptsLeft = MAX_ATTEMPTS;
  gameOver = false;
  statusEl.textContent = 'Good luck!';
  attemptsEl.textContent = `Attempts left: ${attemptsLeft}`;
  scoreEl.textContent = 'Safe tiles found: 0';
  overlay.classList.add('hidden');
  overlay.classList.remove('death');
  overlay.querySelector('.overlay-content').classList.remove('death-content');

  for (let i = 0; i < TOTAL_TILES; i++) {
    const tile = document.createElement('div');
    tile.classList.add('tile');
    tile.dataset.index = i;
    tile.addEventListener('click', () => handleTileClick(tile, i));
    gridEl.appendChild(tile);
  }
}

//Handle a tile click 
function handleTileClick(tile, index) {

// Validate: ignore clicks after game over, if no attempts remain,
// or on already-revealed tiles, so only genuine new attempts get counted.
  if (gameOver || attemptsLeft <= 0 || tile.classList.contains('revealed')) return;

  attemptsLeft--;
  attemptsEl.textContent = `Attempts left: ${attemptsLeft}`;

  tile.classList.add('revealed');

  if (index === bombIndex) {
    // Boom! Player found the bomb.
    tile.classList.add('bomb');
    tile.textContent = '💥';
    endGame('bomb');
    return;
  }

  tile.classList.add('safe');
  tile.textContent = '✅';
  revealedCount++;
  scoreEl.textContent = `Safe tiles found: ${revealedCount}`;

  // Win: survived every attempt without ever hitting the bomb
  if (attemptsLeft <= 0) {
    endGame('win');
  }
}

//End the game (win or bomb death)
function endGame(reason) {
  gameOver = true;
  gridEl.classList.add('frozen');

  const overlayContent = overlay.querySelector('.overlay-content');

  revealAllTiles();

  if (reason === 'win') {
    statusEl.textContent = 'You win! 🎉';
    overlay.classList.remove('death');
    overlayContent.classList.remove('death-content');
    overlayTitle.textContent = 'You Win! 🎉';
    overlayText.textContent = `You survived all ${MAX_ATTEMPTS} attempts without hitting the bomb. Yayy!!`;
  } else if (reason === 'bomb') {
    statusEl.textContent = 'You died.';
    overlay.classList.add('death');
    overlayContent.classList.add('death-content');
    overlayTitle.textContent = 'You Died';
    overlayText.textContent = `The bomb got you! Try again.`;
  }

  overlay.classList.remove('hidden');
}

// Reveal the bomb (and lock all tiles) once the game ends
function revealAllTiles() {
  const tiles = document.querySelectorAll('.tile');
  tiles.forEach((tile) => {
    const idx = Number(tile.dataset.index);
    tile.classList.add('revealed');
    if (idx === bombIndex && !tile.classList.contains('bomb')) {
      tile.classList.add('bomb');
      tile.textContent = '💣';
    }
  });
}

// Restart handlers
restartBtn.addEventListener('click', initGame);
overlayBtn.addEventListener('click', initGame);

//Start the first game
initGame();