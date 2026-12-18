import { startMovementTest } from "./scenes/movement-test.js";

const choices = [...document.querySelectorAll(".choice[data-action]")];
const titleScreen = document.querySelector(".title-screen");
const controlsScreen = document.querySelector(".controls-screen");
const backButton = document.querySelector(".controls-back");
const musicToggle = document.querySelector(".setting-toggle");
const musicLabel = document.querySelector(".setting-label");
let selected = 0;
let controlsOpen = false;
let musicEnabled = true;
let gameActive = false;
const stageMusic = new Audio("assets/sound-stage1.mp3");
stageMusic.loop = true;
stageMusic.volume = 0.35;
let briefingTimer = null;

function select(index) {
  selected = Math.max(0, Math.min(choices.length - 1, index));
  choices.forEach((button, i) => {
    const active = i === selected;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function openControls() {
  controlsOpen = true;
  controlsScreen.hidden = false;
  choices.forEach(button => button.blur());
}
function closeControls() {
  controlsOpen = false;
  controlsScreen.hidden = true;
  select(2);
}
function syncMusic() {
  musicLabel.textContent = `MUZYKA: ${musicEnabled ? "ON" : "OFF"}`;
  musicToggle.setAttribute("aria-pressed", String(musicEnabled));
  if (musicEnabled && gameActive) {
    stageMusic.play().catch(() => {});
  } else {
    stageMusic.pause();
    if (!gameActive) stageMusic.currentTime = 0;
  }
}
function toggleMusic() {
  musicEnabled = !musicEnabled;
  syncMusic();
}
function showLevelBriefing(playerCount, onComplete) {
  const briefing = document.createElement("main");
  briefing.className = "level-briefing";
  briefing.setAttribute("aria-label", "Informacje przed planszą");
  const playerColumns = playerCount === 2
    ? `<div class="briefing-player"><b>1P</b><span>ŻYCIA&nbsp; 3</span></div>
       <div class="briefing-player"><b>2P</b><span>ŻYCIA&nbsp; 3</span></div>`
    : `<div class="briefing-player"><b>1P</b><span>ŻYCIA&nbsp; 3</span></div>`;
  briefing.innerHTML = `
    <div class="briefing-top">
      ${playerColumns}
    </div>
    <div class="briefing-hi"><b>HI</b><span>000000</span></div>
    <div class="briefing-stage">
      <span>STAGE 1</span>
      <strong>PUSTYNNA BURZA</strong>
    </div>
  `;
  document.body.append(briefing);
  briefingTimer = window.setTimeout(() => {
    briefing.remove();
    briefingTimer = null;
    onComplete();
  }, 3000);
}

function startGame(playerCount) {
  titleScreen.hidden = true;
  gameActive = true;
  syncMusic();
  showLevelBriefing(playerCount, () => {
    startMovementTest({ playerCount, onExit: () => {
      titleScreen.hidden = false;
      gameActive = false;
      syncMusic();
      select(0);
    }});
  });
}

choices.forEach((button, index) => {
  button.addEventListener("click", () => {
    select(index);
    const action = button.dataset.action;
    if (action === "controls") openControls();
    else startGame(action === "player-2" ? 2 : 1);
  });
});
backButton.addEventListener("click", closeControls);
musicToggle.addEventListener("click", toggleMusic);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (titleScreen.hidden) return;
  if (controlsOpen) {
    if (key === "escape" || key === "backspace") {
      event.preventDefault();
      closeControls();
    } else if (key === "m") {
      toggleMusic();
    }
    return;
  }
  if (key === "arrowup" || key === "w") {
    event.preventDefault();
    select(selected - 1);
  } else if (key === "arrowdown" || key === "s") {
    event.preventDefault();
    select(selected + 1);
  } else if (key === "enter" || key === "z" || key === " ") {
    event.preventDefault();
    const action = choices[selected].dataset.action;
    if (action === "controls") openControls();
    else startGame(action === "player-2" ? 2 : 1);
  }
});

syncMusic();
select(0);
