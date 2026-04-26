let board = [];
let currentPlayer = 1;
let players = ["", ""];
let gameActive = false;

let originalStart = null;
let captureMode = false;

function startGame() {
  players[0] = document.getElementById("player1").value || "Player 1";
  players[1] = document.getElementById("player2").value || "Player 2";

  initBoard();
  gameActive = true;

  document.getElementById("game").classList.remove("hidden");
  renderBoard();
  updateTurn();
}

function initBoard() {
  board = new Array(32).fill(0);

  for (let i = 8; i < 16; i++) board[i] = 4;
  for (let i = 16; i < 24; i++) board[i] = 4;
}

function isPlayerPit(i, player) {
  return player === 1 ? i < 16 : i >= 16;
}

function nextPit(i, direction = 1) {
  let next = (i + direction + 32) % 32;

  if (currentPlayer === 1 && next >= 16) next = 0;
  if (currentPlayer === 2 && next < 16) next = 16;

  return next;
}

function makeMove(index) {
  if (!gameActive) return;

  if (!isPlayerPit(index, currentPlayer))
    return showMessage("Not your pit!");

  if (board[index] <= 1)
    return showMessage("You cannot pick a pit with 1 seed!");

  originalStart = index;
  let seeds = board[index];
  board[index] = 0;

  let i = index;
  let direction = 1;

  while (true) {
    while (seeds > 0) {
      i = nextPit(i, direction);
      board[i]++;
      seeds--;
    }

    // CHECK CAPTURE
    let opposite = getOppositePits(i);

    if (
      board[i] > 1 &&
      opposite.every(p => board[p] > 0)
    ) {
      captureMode = true;

      let captured = board[opposite[0]] + board[opposite[1]];
      board[opposite[0]] = 0;
      board[opposite[1]] = 0;

      seeds = captured;
      i = originalStart;

      // allow direction change
      direction = confirm("Capture! OK = clockwise, Cancel = counter") ? -1 : 1;

      showMessage("Captured seeds!");
      continue;
    }

    // RELAY
    if (board[i] > 1) {
      seeds = board[i];
      board[i] = 0;
      continue;
    }

    break;
  }

  renderBoard();
  checkWin();
  switchPlayer();
  updateTurn();
}

function getOppositePits(i) {
  // simple mapping opposite
  let opposite1 = (31 - i);
  let opposite2 = (31 - i - 1 + 32) % 32;
  return [opposite1, opposite2];
}

function passMove() {
  showMessage(players[currentPlayer - 1] + " passed");
}

function retreatMove() {
  let start = currentPlayer === 1 ? 0 : 16;
  let end = start + 8;

  for (let i = start; i < end; i++) {
    if (board[i] > 0) {
      board[i + 8] += board[i];
      board[i] = 0;
      break;
    }
  }

  showMessage(players[currentPlayer - 1] + " retreated");
  renderBoard();
}

function switchPlayer() {
  currentPlayer = currentPlayer === 1 ? 2 : 1;
}

function updateTurn() {
  document.getElementById("turnText").innerText =
    players[currentPlayer - 1] + "'s Turn";
}

function showMessage(msg) {
  document.getElementById("message").innerText = msg;
}

function checkWin() {
  let canMove = board.some((seeds, i) =>
    isPlayerPit(i, currentPlayer) && seeds > 1
  );

  if (!canMove) {
    showMessage(players[currentPlayer === 1 ? 1 : 0] + " wins!");
    gameActive = false;
  }
}

function renderBoard() {
  const boardDiv = document.getElementById("board");
  boardDiv.innerHTML = "";

  board.forEach((seeds, index) => {
    const pit = document.createElement("div");
    pit.classList.add("pit");

    if (isPlayerPit(index, 1)) pit.classList.add("player1");
    if (isPlayerPit(index, 2)) pit.classList.add("player2");

    pit.innerText = seeds;
    pit.onclick = () => makeMove(index);

    boardDiv.appendChild(pit);
  });
}

function restartGame() {
  initBoard();
  currentPlayer = 1;
  gameActive = true;
  renderBoard();
  updateTurn();
  showMessage("");
}