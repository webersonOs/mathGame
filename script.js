

let num1 = 0, num2 = 0;
let score = 0, lives = 3, fase = 1;
let acertosNaFase = 0, acertosSeguidos = 0, multiplicador = 1;
let timer = null;
let isRunning = false;


const byId = (id) => {
  const el = document.getElementById(id);
  if (!el) console.error(`Elemento não encontrado: #${id}`);
  return el;
};

const timerElement = byId("timer");
const correctSound = byId("correctSound");
const wrongSound = byId("wrongSound");
const mascot = byId("mascot");
const levelSelect = byId("level");
const submitButton = byId("submit");
const startButton = byId("start");
const answerInput = byId("answer");
const startScreen = byId("start-screen");
const gameContainer = document.querySelector(".game-container");
if (!gameContainer) console.error("Elemento .game-container não encontrado");
const playButton = byId("play-button");
const scoreEl = byId("score");
const livesEl = byId("lives");
const phaseEl = byId("phase");
const questionEl = byId("question");
const feedbackEl = byId("feedback");
const rankingList = byId("ranking-list");


const successMessages = ["🎉 Muito bem!", "👏 Você é um gênio!", "✅ Acertou!", "🥳 Mandou bem!"];
const errorMessages = ["😢 Tente de novo!", "❌ Quase lá!", "🙈 Ops, errou!", "😬 Não foi dessa vez!"];


updateUI();
loadRanking();


if (playButton) {
  playButton.addEventListener("click", () => {
    if (startScreen) startScreen.style.display = "none";
    if (gameContainer) gameContainer.style.display = "inline-block";
  });
}

if (startButton) {
  startButton.addEventListener("click", () => {
    isRunning = true;
    if (answerInput) answerInput.disabled = false;
    if (submitButton) submitButton.disabled = false;
    setFeedback("");
    generateQuestion();
    startTimer(getLevel());
    if (answerInput) answerInput.focus();
  });
}

if (submitButton) {
  submitButton.addEventListener("click", () => {
    if (!isRunning) return;
    checkAnswer();
  });
}

if (answerInput) {
  answerInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !submitButton.disabled && isRunning) {
      checkAnswer();
    }
  });
}

if (levelSelect) {
  levelSelect.addEventListener("change", () => {
    stopTimer();
    setTimerText("--");
    
  });
}


function getLevel() {
  return levelSelect ? levelSelect.value : "easy";
}

function setTimerText(text) {
  if (timerElement) timerElement.textContent = `⏱️ Tempo: ${text}`; // aceita "--" ou "Xs"
}

function setFeedback(text, cls = "") {
  if (!feedbackEl) return;
  feedbackEl.textContent = text;
  feedbackEl.className = cls ? cls : "";
}

function safePlay(audioEl) {
  if (!audioEl) return;
  const p = audioEl.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
     
    });
  }
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function updateUI() {
  if (scoreEl) scoreEl.textContent = `⭐ Pontuação: ${score}`;
  if (livesEl) livesEl.textContent = "❤️".repeat(lives);
  if (phaseEl) phaseEl.textContent = `🎯 Fase: ${fase}`;
  setTimerText("--");
}


function generateQuestion() {
  stopTimer(); 
  const level = getLevel();

  if (level === "easy") {
    num1 = Math.floor(Math.random() * 6);
    num2 = Math.floor(Math.random() * 6);
    setQuestion(`Quanto é ${num1} + ${num2}?`);
  } else if (level === "medium") {
    num1 = Math.floor(Math.random() * 10) + 5;
    num2 = Math.floor(Math.random() * 5);
    setQuestion(`Quanto é ${num1} - ${num2}?`);
  } else {
    if (score > 10) {
      num1 = Math.floor(Math.random() * 11) + 10;
      num2 = Math.floor(Math.random() * 11) + 10;
    } else {
      num1 = Math.floor(Math.random() * 6);
      num2 = Math.floor(Math.random() * 6);
    }
    setQuestion(`Quanto é ${num1} × ${num2}?`);
  }

  if (answerInput) answerInput.value = "";
  setFeedback("");
  if (mascot) mascot.classList.remove("happy", "sad");
}

function setQuestion(text) {
  if (questionEl) questionEl.textContent = text;
}

function startTimer(level) {
  stopTimer();
  if (!isRunning) return;

  let timeLeft = level === "easy" ? 30 : level === "medium" ? 20 : 10;
  setTimerText(`${timeLeft}s`);

  timer = setInterval(() => {
    timeLeft--;
    setTimerText(`${timeLeft}s`);
    if (timeLeft <= 0) {
      stopTimer();
      safePlay(wrongSound);
      setFeedback(getRandomMessage(errorMessages), "wrong");
      if (mascot) {
        mascot.classList.add("sad");
        mascot.classList.remove("happy");
        setTimeout(() => mascot.classList.remove("sad"), 1000);
      }
      loseLife();
      if (isRunning) {
        generateQuestion();
        startTimer(getLevel());
      }
    }
  }, 1000);
}

function checkAnswer() {
  stopTimer();

  const val = answerInput ? answerInput.value.trim() : "";
  if (!val.length) {
    setFeedback("Digite uma resposta.");
    startTimer(getLevel());
    return;
  }

  const userAnswer = Number(val);
  if (!Number.isFinite(userAnswer)) {
    setFeedback("Resposta inválida.");
    startTimer(getLevel());
    return;
  }

  const level = getLevel();
  let correctAnswer =
    level === "easy" ? num1 + num2 :
    level === "medium" ? num1 - num2 :
    num1 * num2;

  const pontosBase = level === "easy" ? 1 : level === "medium" ? 2 : 2.5;

  if (userAnswer === correctAnswer) {
    acertosSeguidos++;
    multiplicador = acertosSeguidos % 3 === 0 ? 2 : 1;
    score += pontosBase * multiplicador;
    acertosNaFase++;

    if (score >= 10 && score < 10 + pontosBase * multiplicador) {
      alert("🏅 Conquista: 10 pontos!");
    }
    if (acertosSeguidos === 3) {
      alert("🔥 Combo! Multiplicador x2 ativado!");
    }
    if (acertosNaFase >= 5) {
      fase++;
      acertosNaFase = 0;
      alert(`🎉 Você avançou para a fase ${fase}!`);
    }

    safePlay(correctSound);
    setFeedback(getRandomMessage(successMessages), "correct");
    if (mascot) {
      mascot.classList.add("happy");
      mascot.classList.remove("sad");
      setTimeout(() => mascot.classList.remove("happy"), 1000);
    }
  } else {
    acertosSeguidos = 0;
    multiplicador = 1;
    safePlay(wrongSound);
    setFeedback(getRandomMessage(errorMessages), "wrong");
    if (mascot) {
      mascot.classList.add("sad");
      mascot.classList.remove("happy");
      setTimeout(() => mascot.classList.remove("sad"), 1000);
    }
    loseLife();
  }

  updateUI();

  if (isRunning) {
    generateQuestion();
    startTimer(getLevel());
  }
}

function loseLife() {
  lives--;
  if (livesEl) livesEl.textContent = "❤️".repeat(Math.max(lives, 0));

  if (lives <= 0) {
    isRunning = false;
    stopTimer();

    alert("🏁 Fim de jogo! Sua pontuação: " + score);

    const name = prompt("Digite seu nome para o ranking:", "Jogador");
    if (name && name.trim() !== "") {
      saveScore(name.trim(), Math.round(score * 100) / 100);
      showRanking();
    }

    
    score = 0;
    lives = 3;
    fase = 1;
    acertosNaFase = 0;
    acertosSeguidos = 0;
    multiplicador = 1;

    
    updateUI();
    if (answerInput) answerInput.disabled = true;
    if (submitButton) submitButton.disabled = true;
    setQuestion("Clique em 'Iniciar Fase' para jogar novamente");
    setTimerText("--");
    setFeedback("");
    if (mascot) mascot.classList.remove("happy", "sad");
  }
}


function saveScore(name, scoreValue) {
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];
  ranking.push({ name, score: scoreValue });
  ranking.sort((a, b) => b.score - a.score);
  localStorage.setItem("ranking", JSON.stringify(ranking.slice(0, 5)));
}

function showRanking() {
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];
  if (!rankingList) return;
  rankingList.innerHTML = "";
  ranking.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.name}: ${entry.score} pontos`;
    rankingList.appendChild(li);
  });
}

function loadRanking() {
  showRanking();
}
