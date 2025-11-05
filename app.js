let nivel = 1;
let timer;
let tiempoRestante = 5;

// Variables de forma
let ultimaForma = null;
let repeticionesForma = 0;

// 🎵 Audio instantáneo de clic
const clickSound = document.getElementById("click-sound");
clickSound.volume = 1.0;

function reproducirClickInstantaneo() {
  const sonido = clickSound.cloneNode(); // clona para que se superponga sin delay
  sonido.currentTime = 0;
  sonido.play().catch(() => {});
}

// 🔹 Cartel de inicio
function mostrarCartelInicio() {
  const existente = document.querySelector(".cartel-overlay");
  if (existente) existente.remove();

  const overlay = document.createElement("div");
  overlay.className = "cartel-overlay";
  overlay.innerHTML = `
    <div class="cartel-content">
      <h2>¡Listo para jugar!</h2>
      <h1>Encuentra la forma de color <br> distinto para subir de nivel.</h1>
      <button id="btn-jugar">Comenzar</button>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById("btn-jugar").addEventListener("click", () => {
    overlay.remove();
    startGame();
  });
}

// 🔹 Cartel de pérdida
function mostrarCartelPerdida() {
  const existente = document.querySelector(".cartel-overlay");
  if (existente) existente.remove();

  const overlay = document.createElement("div");
  overlay.className = "cartel-overlay";
  overlay.innerHTML = `
    <div class="cartel-content">
      <h1>¡Nivel perdido!</h1>
      <h2>Llegaste al nivel: ${nivel}</h2>
      <button id="btn-reintentar">Salir</button>
    </div>
  `;
  document.body.appendChild(overlay);

 document.getElementById("btn-reintentar").addEventListener("click", () => {
  // 🔇 corta la música de perder
  if (loseAudio) {
    loseAudio.pause();
    loseAudio.currentTime = 0;
  }

  overlay.remove();
  nivel = 1;
  ultimaForma = null;
  repeticionesForma = 0;
  document.getElementById("nivel").textContent = "Nivel: " + nivel;
  mostrarCartelInicio();
});

}
let loseAudio = null;

function perder(figuraCorrecta) {
  clearInterval(timer);

  // 🔊 Reproduce sonido de derrota
  const loseSound = document.getElementById("lose-sound");
  if (loseSound) {
    // guarda el audio en la variable global
    loseAudio = loseSound.cloneNode();
    loseAudio.currentTime = 0;
    loseAudio.play().catch(() => {});
  }

  if (figuraCorrecta) figuraCorrecta.classList.add("correct");

  setTimeout(() => {
    mostrarCartelPerdida();
  }, 500);
}

// 🔹 Temporizador
function startTimer() {
  clearInterval(timer);
  tiempoRestante = 5;
  let timerDisplay = document.getElementById("timer");
  if (!timerDisplay) {
    timerDisplay = document.createElement("span");
    timerDisplay.id = "timer";
    document.getElementById("info-container").appendChild(timerDisplay);
  }
  timerDisplay.textContent = ` ⏱️ ${tiempoRestante}s`;
  timer = setInterval(() => {
    tiempoRestante--;
    timerDisplay.textContent = ` ⏱️ ${tiempoRestante}s`;
    if (tiempoRestante <= 0) perder(document.querySelector(".correct"));
  }, 1000);
}

// 🔹 Juego principal
function startGame() {
  const game = document.getElementById("game");
  game.innerHTML = "";
  game.style.justifyContent = "center";

  const size = nivel < 10 ? 2 + Math.floor(nivel / 2) : 6;
  const squareSize = nivel < 10 ? Math.max(90 - nivel * 3, 45) : 66;
  game.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  const baseHue = getRandomHue();
  const color = `hsl(${baseHue}, 70%, 50%)`;
  const diffBase = Math.max(20 - nivel, 10);
  const esMasClaro = Math.random() < 0.5;
  const diff = nivel >= 5 ? (esMasClaro ? diffBase : -diffBase) : diffBase;
  const diffColor = `hsl(${baseHue}, 70%, ${50 + diff}%)`;
  const total = size * size;
  const diffIndex = Math.floor(Math.random() * total);

  // 🔸 Forma
  let tipoForma;
  if (nivel < 20) {
    tipoForma = Math.floor((nivel - 1) / 5) % 3;
    ultimaForma = tipoForma;
    repeticionesForma = 1;
  } else {
    if (repeticionesForma >= 3) {
      const nuevasFormas = [0, 1, 2].filter(f => f !== ultimaForma);
      tipoForma = nuevasFormas[Math.floor(Math.random() * nuevasFormas.length)];
      repeticionesForma = 1;
    } else {
      tipoForma = Math.floor(Math.random() * 3);
      repeticionesForma = (tipoForma === ultimaForma) ? repeticionesForma + 1 : 1;
    }
    ultimaForma = tipoForma;
  }

  let figuraCorrecta;

  for (let i = 0; i < total; i++) {
    const figura = document.createElement("div");
    figura.style.width = squareSize + "px";
    figura.style.height = squareSize + "px";

    if (tipoForma === 2) {
      figura.style.background = i === diffIndex ? diffColor : color;
      figura.style.clipPath = "polygon(50% 0%, 0% 100%, 100% 100%)";
    } else if (tipoForma === 1) {
      figura.style.borderRadius = "50%";
      figura.style.background = i === diffIndex ? diffColor : color;
    } else {
      figura.style.borderRadius = "4px";
      figura.style.background = i === diffIndex ? diffColor : color;
    }

    if (i === diffIndex) figuraCorrecta = figura;

    // 🔊 Reproduce el sonido INSTANTÁNEAMENTE al tocar
    figura.addEventListener("mousedown", reproducirClickInstantaneo);

    figura.addEventListener("click", () => {
      if (i === diffIndex) {
        clearInterval(timer);
        nivel++;
        document.getElementById("nivel").textContent = "Nivel: " + nivel;
        startGame();
      } else {
        perder(figuraCorrecta);
      }
    });

    game.appendChild(figura);
  }

  document.getElementById("nivel").style.fontSize = "1.4rem";

  if (nivel >= 10) startTimer();
  else {
    clearInterval(timer);
    const timerDisplay = document.getElementById("timer");
    if (timerDisplay) timerDisplay.remove();
  }
}

function getRandomHue() {
  let hue;
  do {
    hue = Math.floor(Math.random() * 360);
  } while (hue >= 160 && hue <= 190);
  return hue;
}

startGame();
mostrarCartelInicio();
