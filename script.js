

// Estado do jogo
let num1, num2, score = 0, lives = 3, timer;
let fase = 1;
let acertosNaFase = 0;
let acertosSeguidos = 0;
let multiplicador = 1;

// Elementos
const timerElement = document.getElementById("timer");
const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");
const mascot = document.getElementById("mascot");
const levelSelect = document.getElementById("level");
const submitButton = document.getElementById("submit");
const startButton = document.getElementById("start");
const answerInput = document.getElementById("answer");
const startScreen = document.getElementById("start-screen");
const gameContainer = document.querySelector(".game-container");
const playButton = document.getElementById("play-button");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const phaseEl = document.getElementById("phase");
const questionEl = document.getElementById("question");
const feedbackEl = document.getElementById("feedback");
const rankingList = document.getElementById("ranking-list");

// Mensagens
const successMessages = ["🎉 Muito bem!", "👏 Você é um gênio!", "✅ Acertou!", "🥳 Mandou bem!"];
const errorMessages = ["😢 Tente de novo!", "❌ Quase lá!", "🙈 Ops, errou!", "😬 Não foi dessa vez!"];

// Inicialização simples
updateUI();
loadRanking();

// Eventos
playButton.addEventListener("click", () => {
  startScreen.style.display = "none";
  gameContainer.style.display = "inline-block";
});

startButton.addEventListener("click", () => {
  answerInput.disabled = false;
  submitButton.disabled = false;
  feedbackEl.textContent = "";
  generateQuestion();
  startTimer(levelSelect.value); // Timer só começa aqui
  answerInput.focus();
});

submitButton.addEventListener("click", checkAnswer);

// Enter para responder
answerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !submitButton.disabled) {
    checkAnswer();
  }
});

// Parar timer ao mudar dificuldade
levelSelect.addEventListener("change", () => {
  clearInterval(timer);
  timerElement.textContent = "⏱️ Tempo: --";
});

// Funções utilitárias
function getRandomMessage(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}

function updateUI() {
  scoreEl.textContent = `⭐ Pontuação: ${score}`;
  livesEl.textContent = "❤️".repeat(lives);
  phaseEl.textContent = `🎯 Fase: ${fase}`;
  timerElement.textContent = "⏱️ Tempo: --";
}

function generateQuestion() {
  clearInterval(timer);
  const level = levelSelect.value;

  if (level === "easy") {
    num1 = Math.floor(Math.random() * 6);
    num2 = Math.floor(Math.random() * 6);
    questionEl.textContent = `Quanto é ${num1} + ${num2}?`;
  } else if (level === "medium") {
    num1 = Math.floor(Math.random() * 10) + 5;
    num2 = Math.floor(Math.random() * 5);
    questionEl.textContent = `Quanto é ${num1} - ${num2}?`;
  } else {
    if (score > 10) {
      num1 = Math.floor(Math.random() * 11) + 10;
      num2 = Math.floor(Math.random() * 11) + 10;
    } else {
      num1 = Math.floor(Math.random() * 6);
      num2 = Math.floor(Math.random() * 6);
    }
    questionEl.textContent = `Quanto é ${num1} × ${num2}?`;
  }

  answerInput.value = "";
  feedbackEl.textContent = "";
  mascot.classList.remove("happy", "sad");
  // Timer não inicia aqui
}

function startTimer(level) {
  clearInterval(timer); // garante que não tenha timer antigo
  let timeLeft = level === "easy" ? 30 : level === "medium" ? 20 : 10;

  timerElement.textContent = `⏱️ Tempo: ${timeLeft}s`;
  timer = setInterval(() => {
    timeLeft--;
    timerElement.textContent = `⏱️ Tempo: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      wrongSound.play();
      feedbackEl.textContent = getRandomMessage(errorMessages);
      mascot.classList.add("sad");
      mascot.classList.remove("happy");
      loseLife();
      setTimeout(() => mascot.classList.remove("sad"), 1000);
      generateQuestion();
      startTimer(levelSelect.value); // reinicia timer só após nova questão
    }
  }, 1000);
}

function checkAnswer() {
  clearInterval(timer);

  if (answerInput.value.trim() === "") {
    feedbackEl.textContent = "Digite uma resposta.";
    return startTimer(levelSelect.value);
  }

  const userAnswer = parseFloat(answerInput.value);
  const level = levelSelect.value;
  let correctAnswer;
  const pontosBase = level === "easy" ? 1 : level === "medium" ? 2 : 2.5;

  switch (level) {
    case "easy": correctAnswer = num1 + num2; break;
    case "medium": correctAnswer = num1 - num2; break;
    case "hard": correctAnswer = num1 * num2; break;
    default: correctAnswer = NaN;
  }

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

    correctSound.play();
    feedbackEl.textContent = getRandomMessage(successMessages);
    mascot.classList.add("happy");
    mascot.classList.remove("sad");
  } else {
    acertosSeguidos = 0;
    multiplicador = 1;
    wrongSound.play();
    feedbackEl.textContent = getRandomMessage(errorMessages);
    mascot.classList.add("sad");
    mascot.classList.remove("happy");
    loseLife();
  }

  scoreEl.textContent = `⭐ Pontuação: ${score}`;
  phaseEl.textContent = `🎯 Fase: ${fase}`;
  setTimeout(() => mascot.classList.remove("happy", "sad"), 1000);

  generateQuestion();
  startTimer(levelSelect.value); // reinicia timer só após nova questão
}

function loseLife() {
  lives--;
  livesEl.textContent = "❤️".repeat(Math.max(lives, 0));

  if (lives <= 0) {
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

    scoreEl.textContent = `⭐ Pontuação: ${score}`;
    livesEl.textContent = "❤️❤️❤️";
    phaseEl.textContent = `🎯 Fase: ${fase}`;
    answerInput.disabled = true;
    submitButton.disabled = true;
    questionEl.textContent = "Clique em 'Iniciar Fase' para jogar novamente";
    timerElement.textContent = "⏱️ Tempo: --";
    feedbackEl.textContent = "";
    mascot.classList.remove("happy", "sad");
  }
}

// Ranking (localStorage)
function saveScore(name, scoreValue) {
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];
  ranking.push({ name, score: scoreValue });
  ranking.sort((a, b) => b.score - a.score);
  localStorage.setItem("ranking", JSON.stringify(ranking.slice(0, 5)));
}

function showRanking() {
  const ranking = JSON.parse(localStorage.getItem("ranking")) || [];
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

