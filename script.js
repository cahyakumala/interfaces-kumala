
/* ------------------------------
   SOFT SPACE
   Interactive experiences
-------------------------------- */

const $ = (selector) => document.querySelector(selector);

const stage = $("#stage");
const controls = $("#controls");
const stageTitle = $("#stageTitle");
const stageText = $("#stageText");
const playArea = $("#playArea");

let currentMode = null;
let timer = null;
let remaining = 0;
let totalTime = 0;
let isRunning = false;
let breathSpeed = 8;
let audioContext = null;
let noiseSource = null;
let noiseGain = null;

// Navigation

const sidebar = $("#sidebar");
const menuButton = $("#mobileMenu");
const navLinks = document.querySelectorAll(".nav-link");

menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");

  menuButton.setAttribute("aria-expanded", isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Active navigation

const sections = document.querySelectorAll("main section[id]");

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    navLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${entry.target.id}`
      );
    });
  });
}, {
  rootMargin: "-35% 0px -55% 0px"
});

sections.forEach((section) => {
  sectionObserver.observe(section);
});

// Scroll reveal

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12
});

document.querySelectorAll(".reveal").forEach((item) => {
  revealObserver.observe(item);
});

// Helpers

function setControls(html) {
  controls.innerHTML = html;
}

function setStage(title, description) {
  stageTitle.textContent = title;
  stageText.textContent = description;
}

function clearTimer() {
  clearInterval(timer);
  timer = null;
  isRunning = false;
}

function resetExperience() {
  clearTimer();
  stopNoise();

  currentMode = null;
  remaining = 0;
  totalTime = 0;

  setStage(
    "Welcome to your little space.",
    "Select an activity above to begin your sensory reset."
  );

  stage.innerHTML = '<div class="welcome-cloud">☁</div>';
  setControls("");

  playArea.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Mode selection

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    openMode(button.dataset.mode);

    playArea.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
});

function openMode(mode) {
  clearTimer();
  stopNoise();

  currentMode = mode;

  if (mode === "focus") openFocus();
  if (mode === "breathe") openBreathe();
  if (mode === "ground") openGround();
}

// Focus mode

function openFocus() {
  setStage(
    "A little focus, a little calm.",
    "Choose a time and give yourself permission to focus on one thing."
  );

  stage.innerHTML = `
    <div class="focus-timer">
      <svg viewBox="0 0 220 220" class="timer-ring">
        <circle cx="110" cy="110" r="96"
          class="timer-track"></circle>
        <circle cx="110" cy="110" r="96"
          class="timer-progress" id="timerProgress"></circle>
      </svg>

      <div class="timer-label">
        <strong id="timerDisplay">05:00</strong>
        <span id="timerMessage">READY WHEN YOU ARE</span>
      </div>
    </div>
  `;

  setControls(`
    <button data-time="180">3 min</button>
    <button data-time="300" class="selected">5 min</button>
    <button data-time="600">10 min</button>
    <button data-time="900">15 min</button>
    <button class="primary-control" id="timerToggle">Start focus</button>
    <button id="timerReset">Reset</button>
  `);

  remaining = 300;
  totalTime = 300;

  updateTimer();

  controls.querySelectorAll("[data-time]").forEach((button) => {
    button.addEventListener("click", () => {
      clearTimer();

      remaining = Number(button.dataset.time);
      totalTime = remaining;

      controls.querySelectorAll("[data-time]").forEach((item) => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");
      $("#timerMessage").textContent = "READY WHEN YOU ARE";

      updateTimer();
    });
  });

  $("#timerToggle").addEventListener("click", toggleTimer);

  $("#timerReset").addEventListener("click", () => {
    clearTimer();
    remaining = totalTime;
    updateTimer();

    $("#timerMessage").textContent = "READY WHEN YOU ARE";
    $("#timerToggle").textContent = "Start focus";
  });
}

function toggleTimer() {
  if (isRunning) {
    clearTimer();
    $("#timerToggle").textContent = "Resume focus";
    $("#timerMessage").textContent = "TAKE YOUR TIME";
    return;
  }

  isRunning = true;
  $("#timerToggle").textContent = "Pause";

  timer = setInterval(() => {
    remaining--;

    updateTimer();

    if (remaining <= 0) {
      clearTimer();

      $("#timerToggle").textContent = "Start again";
      $("#timerMessage").textContent = "YOU DID IT ♡";
      $("#timerDisplay").textContent = "00:00";
    }
  }, 1000);
}

function updateTimer() {
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  $("#timerDisplay").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const progress = $("#timerProgress");
  const circumference = 2 * Math.PI * 96;

  progress.style.strokeDasharray = circumference;
  progress.style.strokeDashoffset =
    circumference * (1 - remaining / totalTime);
}

// Breathe mode

function openBreathe() {
  setStage(
    "Let's take a slow breath.",
    "Follow the circle. Breathe in as it grows, and out as it softens."
  );

  stage.innerHTML = `
    <div class="breathing-space">
      <div class="breathing-circle" id="breathingCircle">
        <span id="breathingText">breathe in</span>
      </div>
    </div>
  `;

  setControls(`
    <button data-speed="6">6 sec</button>
    <button data-speed="8" class="selected">8 sec</button>
    <button data-speed="10">10 sec</button>
    <button class="primary-control" id="breathToggle">Pause</button>
  `);

  startBreathing();

  controls.querySelectorAll("[data-speed]").forEach((button) => {
    button.addEventListener("click", () => {
      breathSpeed = Number(button.dataset.speed);

      controls.querySelectorAll("[data-speed]").forEach((item) => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");

      startBreathing();
    });
  });

  $("#breathToggle").addEventListener("click", () => {
    const circle = $("#breathingCircle");
    const text = $("#breathingText");
    const button = $("#breathToggle");

    const paused = circle.style.animationPlayState === "paused";

    circle.style.animationPlayState = paused ? "running" : "paused";
    text.textContent = paused ? "breathe in" : "take a pause";
    button.textContent = paused ? "Pause" : "Resume";
  });
}

function startBreathing() {
  const circle = $("#breathingCircle");
  const text = $("#breathingText");

  if (!circle) return;

  circle.style.animation = "none";
  void circle.offsetWidth;

  circle.style.animation = `breathe-cycle ${breathSpeed}s ease-in-out infinite`;
  circle.style.animationPlayState = "running";

  text.textContent = "breathe in";
}

// Ground mode

function openGround() {
  setStage(
    "A little something to play with.",
    "Press, hold, or drag the jelly. Let your hands do the thinking."
  );

  stage.innerHTML = `
    <div class="jelly-playground" id="jellyPlayground">
      <div class="jelly jelly-pink" tabindex="0"
        role="button" aria-label="Squish pink jelly"></div>

      <div class="jelly jelly-blue" tabindex="0"
        role="button" aria-label="Squish blue jelly"></div>

      <div class="jelly jelly-yellow" tabindex="0"
        role="button" aria-label="Squish yellow jelly"></div>
    </div>
  `;

  setControls(`
    <button class="primary-control" id="shuffleJelly">Mix things up ✳</button>
    <button id="noiseToggle">Play white noise</button>
    <label class="volume-control">
      Volume
      <input type="range" id="noiseVolume"
        min="0" max="1" step="0.05" value="0.25">
    </label>
  `);

  setupJellies();

  $("#shuffleJelly").addEventListener("click", shuffleJellies);
  $("#noiseToggle").addEventListener("click", toggleNoise);

  $("#noiseVolume").addEventListener("input", (event) => {
    if (noiseGain) {
      noiseGain.gain.value = Number(event.target.value);
    }
  });
}

function setupJellies() {
  const jellies = stage.querySelectorAll(".jelly");

  jellies.forEach((jelly) => {
    jelly.addEventListener("pointerdown", (event) => {
      jelly.setPointerCapture(event.pointerId);
      jelly.classList.add("squished");

      jelly.style.setProperty("--drag-x", "0px");
      jelly.style.setProperty("--drag-y", "0px");

      jelly.dataset.startX = event.clientX;
      jelly.dataset.startY = event.clientY;

      playSquish();
    });

    jelly.addEventListener("pointermove", (event) => {
      if (!jelly.hasPointerCapture(event.pointerId)) return;

      const x = event.clientX - Number(jelly.dataset.startX);
      const y = event.clientY - Number(jelly.dataset.startY);

      jelly.style.setProperty("--drag-x", `${x * 0.45}px`);
      jelly.style.setProperty("--drag-y", `${y * 0.45}px`);
    });

    const releaseJelly = () => {
      jelly.classList.remove("squished");
      jelly.style.setProperty("--drag-x", "0px");
      jelly.style.setProperty("--drag-y", "0px");
    };

    jelly.addEventListener("pointerup", releaseJelly);
    jelly.addEventListener("pointercancel", releaseJelly);

    jelly.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        jelly.classList.toggle("squished");
        playSquish();
      }
    });
  });
}

function shuffleJellies() {
  const colors = ["pink", "blue", "yellow", "purple", "green"];
  const jellies = stage.querySelectorAll(".jelly");

  jellies.forEach((jelly) => {
    const color = colors[Math.floor(Math.random() * colors.length)];

    jelly.className = `jelly jelly-${color}`;
  });

  setupJellies();
}

// White noise

async function toggleNoise() {
  const button = $("#noiseToggle");

  if (noiseSource) {
    stopNoise();
    button.textContent = "Play white noise";
    return;
  }

  try {
    audioContext = audioContext || new AudioContext();

    await audioContext.resume();

    const buffer = audioContext.createBuffer(
      1,
      audioContext.sampleRate * 2,
      audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    noiseSource = audioContext.createBufferSource();
    noiseGain = audioContext.createGain();

    noiseSource.buffer = buffer;
    noiseSource.loop = true;
    noiseGain.gain.value = Number($("#noiseVolume").value);

    noiseSource.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    noiseSource.start();

    button.textContent = "Stop white noise";
  } catch (error) {
    button.textContent = "Audio unavailable";
  }
}

function stopNoise() {
  if (noiseSource) {
    noiseSource.stop();
    noiseSource.disconnect();
    noiseSource = null;
  }

  if (noiseGain) {
    noiseGain.disconnect();
    noiseGain = null;
  }
}

// Soft sound feedback

function playSquish() {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(180, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      90,
      context.currentTime + 0.12
    );

    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + 0.15
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 0.15);

    oscillator.onended = () => context.close();
  } catch (error) {
    // Audio is optional.
  }
}

// Reset

$("#resetSpace").addEventListener("click", resetExperience);
