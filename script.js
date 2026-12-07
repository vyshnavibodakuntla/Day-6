import { GestureRecognizer, FilesetResolver, DrawingUtils } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22";

const video = document.querySelector("#webcam");
const canvas = document.querySelector("#overlay");
const context = canvas.getContext("2d");
const cameraButton = document.querySelector("#camera-button");
const resetButton = document.querySelector("#reset-button");
const cameraStatus = document.querySelector("#camera-status");
const gestureText = document.querySelector("#gesture");
const resultText = document.querySelector("#result");
const roundText = document.querySelector("#round");
const playerChoiceText = document.querySelector("#player-choice");
const computerChoiceText = document.querySelector("#computer-choice");
const playerScoreText = document.querySelector("#player-score");
const computerScoreText = document.querySelector("#computer-score");
const manualButtons = document.querySelectorAll(".choice");

const emojis = { rock: "✊", paper: "✋", scissors: "✌️" };
const choices = ["rock", "paper", "scissors"];

let recognizer;
let stream;
let playerScore = 0;
let computerScore = 0;
let round = 1;
let gameLocked = false;
let lastGesture = "";
let gestureCount = 0;

async function enableCamera() {
  try {
    cameraButton.disabled = true;
    cameraStatus.textContent = "Loading AI model...";

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm"
    );

    recognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 1
    });

    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    function resizeCanvas() {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    resizeCanvas();
    video.addEventListener("loadedmetadata", resizeCanvas);

    cameraStatus.textContent = "Camera active";
    cameraButton.textContent = "✓ Camera on";
    resultText.textContent = "Show Rock, Paper, or Scissors!";
    predictGesture();
  } catch (error) {
    console.error(error);
    cameraStatus.textContent = "Camera unavailable";
    cameraButton.disabled = false;
    cameraButton.textContent = "Try camera again";
    resultText.textContent = "Camera permission denied or unavailable. Use the buttons below.";
  }
}

function predictGesture() {
  if (!recognizer || video.readyState < 2) {
    requestAnimationFrame(predictGesture);
    return;
  }

  const results = recognizer.recognizeForVideo(video, performance.now());
  context.clearRect(0, 0, canvas.width, canvas.height);

  if (results.landmarks.length) {
    const drawingUtils = new DrawingUtils(context);
    for (const landmarks of results.landmarks) {
      drawingUtils.drawConnectors(landmarks, GestureRecognizer.HAND_CONNECTIONS, {
        color: "#ffd166",
        lineWidth: 3
      });
      drawingUtils.drawLandmarks(landmarks, {
        color: "#7c5cff",
        lineWidth: 1,
        radius: 3
      });
    }
  }

  if (!gameLocked && results.gestures.length) {
    const gesture = results.gestures[0][0];

    if (gesture.score >= 0.75) {
      const move = normalizeGesture(gesture.categoryName);

      if (move) {
        gestureText.textContent = `Detected: ${capitalize(move)}`;

        if (move === lastGesture) {
          gestureCount++;
          if (gestureCount === 8) playRound(move);
        } else {
          lastGesture = move;
          gestureCount = 1;
        }
      }
    }
  }

  requestAnimationFrame(predictGesture);
}

function normalizeGesture(name) {
  if (name === "Closed_Fist") return "rock";
  if (name === "Open_Palm") return "paper";
  if (name === "Victory") return "scissors";
  return null;
}

function playRound(playerChoice) {
  if (gameLocked) return;

  gameLocked = true;
  lastGesture = "";
  gestureCount = 0;

  const computerChoice = choices[Math.floor(Math.random() * choices.length)];
  const winner = getWinner(playerChoice, computerChoice);

  playerChoiceText.textContent = emojis[playerChoice];
  computerChoiceText.textContent = emojis[computerChoice];
  animate(playerChoiceText);
  animate(computerChoiceText);

  if (winner === "player") {
    playerScore++;
    resultText.textContent = `${capitalize(playerChoice)} beats ${computerChoice} — You win!`;
  } else if (winner === "computer") {
    computerScore++;
    resultText.textContent = `${capitalize(computerChoice)} beats ${playerChoice} — Computer wins!`;
  } else {
    resultText.textContent = `Both chose ${playerChoice} — It's a tie!`;
  }

  playerScoreText.textContent = playerScore;
  computerScoreText.textContent = computerScore;

  round++;
  roundText.textContent = `Round ${round}`;

  setTimeout(() => {
    gameLocked = false;
    gestureText.textContent = "Show a new gesture";
  }, 1200);
}

function getWinner(player, computer) {
  if (player === computer) return "tie";

  if (
    (player === "rock" && computer === "scissors") ||
    (player === "paper" && computer === "rock") ||
    (player === "scissors" && computer === "paper")
  ) {
    return "player";
  }

  return "computer";
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function animate(element) {
  element.classList.remove("pop");
  void element.offsetWidth;
  element.classList.add("pop");
}

cameraButton.addEventListener("click", enableCamera);

manualButtons.forEach((button) => {
  button.addEventListener("click", () => playRound(button.dataset.choice));
});

resetButton.addEventListener("click", () => {
  playerScore = 0;
  computerScore = 0;
  round = 1;
  gameLocked = false;
  lastGesture = "";
  gestureCount = 0;

  playerScoreText.textContent = "0";
  computerScoreText.textContent = "0";
  playerChoiceText.textContent = "❔";
  computerChoiceText.textContent = "❔";
  roundText.textContent = "Round 1";
  gestureText.textContent = "Show a gesture to play";
  resultText.textContent = stream
    ? "Show Rock, Paper, or Scissors!"
    : "Start the camera, then show your hand";
});
