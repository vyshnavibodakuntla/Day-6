const INITIAL_SEEDS = 21;

const seedsContainer = document.querySelector("#seeds");
const seedCountEl = document.querySelector("#seed-count");
const messageEl = document.querySelector("#message");
const turnBadgeEl = document.querySelector("#turn-badge");
const playerOneCard = document.querySelector("#player-one-card");
const playerTwoCard = document.querySelector("#player-two-card");
const playerOneScoreEl = document.querySelector("#player-one-score");
const playerTwoScoreEl = document.querySelector("#player-two-score");
const takeButtons = document.querySelectorAll(".take-button");
const resetButton = document.querySelector("#reset");

let playerScore = 0;
let computerScore = 0;
let round = 0;
let gameOver = false;
let scores = { 1: 0, 2: 0 };
let seeds = INITIAL_SEEDS;
let currentPlayer = 1;
let turn = 1;

function renderSeeds() {
  seedsContainer.innerHTML = "";

  for (let i = 0; i < seeds; i++) {
    const seed = document.createElement("span");
    seed.className = "seed";
    seed.style.setProperty("--rotate", `${(i * 37) % 180 - 90}deg`);
    seedsContainer.appendChild(seed);
  }

  seedCountEl.textContent = seeds;
}

function updateButtons() {
  takeButtons.forEach((button) => {
    const amount = Number(button.dataset.take);
    button.disabled = gameOver || amount > seeds;
  });
}

function updatePlayerCards() {
  playerOneCard.classList.toggle("active", !gameOver && currentPlayer === 1);
  playerTwoCard.classList.toggle("active", !gameOver && currentPlayer === 2);
}

takeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameOver) return;

    const amount = Number(button.dataset.take);
    if (amount > seeds) return;

    const visibleSeeds = [...seedsContainer.querySelectorAll(".seed")];
    for (let i = visibleSeeds.length - 1; i >= visibleSeeds.length - amount; i--) {
      visibleSeeds[i].classList.add("taken");
    }

    seeds -= amount;
    seedCountEl.textContent = seeds;

    if (seeds === 0) {
      gameOver = true;
      scores[currentPlayer]++;
      playerOneScoreEl.textContent = scores[1];
      playerTwoScoreEl.textContent = scores[2];
      messageEl.textContent = `🎉 Player ${currentPlayer === 1 ? "One" : "Two"} takes the last seed and wins!`;
      turnBadgeEl.textContent = "Game over";
      updateButtons();
      updatePlayerCards();
      setTimeout(renderSeeds, 220);
      return;
    }

    currentPlayer = currentPlayer === 1 ? 2 : 1;
    turn++;
    turnBadgeEl.textContent = `Turn ${turn}`;
    messageEl.textContent = `Player ${currentPlayer === 1 ? "One" : "Two"}, take 1–${Math.min(3, seeds)} seed${Math.min(3, seeds) === 1 ? "" : "s"}`;

    updateButtons();
    updatePlayerCards();

    setTimeout(renderSeeds, 220);
  });
});

resetButton.addEventListener("click", () => {
  seeds = INITIAL_SEEDS;
  currentPlayer = 1;
  turn = 1;
  gameOver = false;
  turnBadgeEl.textContent = "Turn 1";
  messageEl.textContent = "Player One, take 1–3 seeds";
  renderSeeds();
  updateButtons();
  updatePlayerCards();
});

renderSeeds();
updateButtons();
updatePlayerCards();

const gesture = new GestureRecognition({
  onSwipe: (direction) => {
    if (gameOver) return;

    let amount = 0;
    switch (direction) {
      case "up":
        amount = 1;
        break;
      case "down":
        amount = 2;
        break;
      case "left":
      case "right":
        amount = 3;
        break;
      default:
        return;
    }

    const button = Array.from(takeButtons).find(
      (btn) => Number(btn.dataset.take) === amount
    );
    if (button) {
      button.click();
    }
  },
});

gesture.startListening();
