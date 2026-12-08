
/* =========================
   SOFT SPACE
   Interactive behaviours
========================= */

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const stage = $("#stage");
const controls = $("#controls");
const stageTitle = $("#stageTitle");
const stageText = $("#stageText");
const stageHint = $("#stageHint");

let currentMode = "ground";
let audioContext;
let noiseSource;
let noiseGain;
let timerInterval;
let breathInterval;
let remainingTime = 0;
let totalTime = 0;
let timerRunning = false;
let breathRunning = false;

/* -------------------------
   Reminder messages
------------------------- */

const reminders = [
  "You don't have to do everything at once.",
  "It's okay to take the longer way.",
  "You are allowed to begin again.",
  "A small step still counts.",
  "Rest is part of the process.",
  "You can leave some things for tomorrow.",
  "You don't need to earn a break.",
  "Let this moment be enough.",
  "Your pace is still a pace.",
  "Not every thought needs an answer.",
  "You can be a work in progress.",
  "Give yourself a little room."
];

let reminderIndex = 0;

function changeReminder() {
  const message = $("#reminderMessage");
  if (!message) return;

  message.classList.add("changing");

  setTimeout(() => {
    reminderIndex = (reminderIndex + 1) % reminders.length;
    message.textContent = reminders[reminderIndex];
    message.classList.remove("changing");
  }, 300);
}

$("#newReminder")?.addEventListener("click", changeReminder);

setInterval(changeReminder, 150000);

/* -------------------------
   Theme toggle
------------------------- */

const themeToggle = $("#themeToggle");
const themeIcon = $("#themeIcon");
const themeLabel = $("#themeLabel");

function setTheme(dark) {
  document.body.classList.toggle("dark-mode", dark);
  themeToggle?.setAttribute("aria-pressed", String(dark));
  themeToggle?.setAttribute(
    "aria-label",
    dark ? "Switch to light mode" : "Switch to dark mode"
  );

  if (themeIcon) themeIcon.textContent = dark ? "☀" : "☾";
  if (themeLabel) themeLabel.textContent = dark ? "Day mode" : "Night mode";

  const metaTheme = $('meta[name="theme-color"]');
  metaTheme?.setAttribute("content", dark ? "#211f28" : "#f7f5f1");
}

const savedTheme = localStorage.getItem("soft-space-theme");
setTheme(savedTheme === "dark");

themeToggle?.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark-mode");
  setTheme(dark);
  localStorage.setItem("soft-space-theme", dark ? "dark" : "light");
});

/* -------------------------
   Mobile navigation
------------------------- */

const sidebar = $("#sidebar");
const mobileMenu = $("#mobileMenu");

mobileMenu?.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
});

$$(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    sidebar?.classList.remove("open");
    mobileMenu?.setAttribute("aria-expanded", "false");
  });
});

/* -------------------------
   Active navigation
------------------------- */

const navLinks = $$(".nav-link");
const navSections = navLinks
  .map(link => $(link.getAttribute("href")))
  .filter(Boolean);

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    navLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${entry.target.id}`
      );
    });
  });
}, {
  rootMargin: "-35% 0px -55% 0px"
});

navSections.forEach(section => navObserver.observe(section));

/* -------------------------
   Scroll reveal
------------------------- */

const revealItems = $$(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12
  });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}

/* -------------------------
   Hero orb
------------------------- */

const heroOrb = $("#heroOrb");
const orbMessage = $("#orbMessage");

const orbWords = [
  "take it<br>easy ♡",
  "you are<br>enough ✦",
  "one thing<br>at a time",
  "stay a<br>little ☁",
  "just be<br>here ♡"
];

let orbIndex = 0;

heroOrb?.addEventListener("click", () => {
  orbIndex = (orbIndex + 1) % orbWords.length;
  orbMessage.innerHTML = orbWords[orbIndex];

  heroOrb.animate([
    { transform: "scale(1)" },
    { transform: "scale(0.88, 1.08)" },
    { transform: "scale(1.06, 0.94)" },
    { transform: "scale(1)" }
  ], {
    duration: 650,
    easing: "cubic-bezier(.2, 1.5, .4, 1)"
  });
});

/* -------------------------
   Audio helpers
------------------------- */

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playSquish() {
  try {
    const audio = getAudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(240, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      95,
      audio.currentTime + 0.12
    );

    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.18);

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.2);
  } catch (error) {
    console.warn("Audio is not available.", error);
  }
}

/* -------------------------
   Jelly interactions
------------------------- */

function setupJellies() {
  $$(".jelly", stage).forEach(jelly => {
    if (jelly.dataset.ready) return;
    jelly.dataset.ready = "true";

    let startX = 0;
    let startY = 0;
    let moved = false;

    jelly.addEventListener("pointerdown", event => {
      startX = event.clientX;
      startY = event.clientY;
      moved = false;

      jelly.classList.add("dragging");
      jelly.setPointerCapture(event.pointerId);
    });

    jelly.addEventListener("pointermove", event => {
      if (!jelly.classList.contains("dragging")) return;

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;

      if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;

      if (moved) {
        jelly.style.left = `${jelly.offsetLeft + dx}px`;
        jelly.style.top = `${jelly.offsetTop + dy}px`;
        jelly.style.right = "auto";
        jelly.style.bottom = "auto";

        startX = event.clientX;
        startY = event.clientY;
      }
    });

    function releaseJelly() {
      jelly.classList.remove("dragging");

      if (!moved) {
        jelly.classList.toggle("squished");
        playSquish();
      }
    }

    jelly.addEventListener("pointerup", releaseJelly);
    jelly.addEventListener("pointercancel", releaseJelly);

    jelly.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;

      event.preventDefault();
      jelly.classList.toggle("squished");
      playSquish();
    });
  });
}

setupJellies();

/* -------------------------
   Shuffle playground
------------------------- */

const jellyColors = [
  "jelly-lilac",
  "jelly-peach",
  "jelly-green"
];

function shuffleJellies() {
  const jellies = $$(".jelly", stage);

  jellies.forEach((jelly, index) => {
    jelly.classList.remove(...jellyColors, "squished");
    jelly.classList.add(jellyColors[Math.floor(Math.random() * jellyColors.length)]);

    jelly.style.left = `${15 + Math.random() * 65}%`;
    jelly.style.top = `${15 + Math.random() * 55}%`;
    jelly.style.right = "auto";
    jelly.style.bottom = "auto";

    jelly.animate([
      { transform: "scale(0.65) rotate(-15deg)" },
      { transform: "scale(1.12) rotate(8deg)" },
      { transform: "scale(1) rotate(0)" }
    ], {
      duration: 600 + index * 100,
      easing: "cubic-bezier(.2, 1.5, .4, 1)"
    });
  });
}

$("#shuffleJellies")?.addEventListener("click", shuffleJellies);

/* -------------------------
   Mode switching
------------------------- */

$$(".mode-card").forEach(card => {
  card.addEventListener("click", () => {
    setMode(card.dataset.mode);

    $("#my-space")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
});

function setMode(mode) {
  stopTimer();
  stopBreathing();
  stopNoise();

  currentMode = mode;
  stage.dataset.mode = mode;
  controls.innerHTML = "";

  if (mode === "focus") {
    showFocusMode();
  } else if (mode === "breathe") {
    showBreathingMode();
  } else {
    showGroundMode();
  }
}

/* -------------------------
   Grounding mode
------------------------- */

function showGroundMode() {
  stageTitle.textContent = "A tiny place to wander";
  stageText.textContent = "Touch, drag, or give these little shapes a nudge.";

  stageHint.innerHTML = "<span>✦</span> give something a little squeeze";

  controls.innerHTML = `
    <div class="control-intro">
      <span class="control-label">A SMALL REMINDER</span>
      <p>Play at your own pace.</p>
    </div>
    <button class="soft-button" id="shuffleJellies" type="button">
      shuffle shapes ↗
    </button>
  `;

  $("#shuffleJellies").addEventListener("click", shuffleJellies);
}

/* -------------------------
   Focus timer
------------------------- */

function showFocusMode() {
  stageTitle.textContent = "A little time for one thing";
  stageText.textContent = "Choose a small window of time. You can stop whenever.";

  stageHint.innerHTML = "<span>✦</span> one thing is enough";

  controls.innerHTML = `
    <div class="timer-controls">
      <div class="control-label">SET YOUR TIME</div>
      <div class="duration-options">
        <button class="duration-button" data-minutes="5">5</button>
        <button class="duration-button" data-minutes="10">10</button>
        <button class="duration-button" data-minutes="15">15</button>
        <button class="duration-button" data-minutes="25">25</button>
      </div>
      <label class="custom-time">
        <span>Custom</span>
        <input id="customMinutes" type="number" min="1" max="180" placeholder="min" />
      </label>
    </div>

    <div class="timer-display">
      <div class="timer-ring" id="timerRing">
        <span id="timerText">05:00</span>
      </div>
      <div class="timer-actions">
        <button class="soft-button" id="timerStart" type="button">start focus ↗</button>
        <button class="text-button" id="timerReset" type="button">reset ↺</button>
      </div>
    </div>
  `;

  totalTime = 5 * 60;
  remainingTime = totalTime;
  updateTimerDisplay();

  const durationButtons = $$(".duration-button", controls);

  durationButtons.forEach(button => {
    button.addEventListener("click", () => {
      if (timerRunning) return;

      durationButtons.forEach(item => item.classList.remove("selected"));
      button.classList.add("selected");

      totalTime = Number(button.dataset.minutes) * 60;
      remainingTime = totalTime;
      $("#customMinutes").value = "";
      updateTimerDisplay();
    });
  });

  $("#customMinutes").addEventListener("change", event => {
    if (timerRunning) return;

    const minutes = Math.floor(Number(event.target.value));
    if (!minutes || minutes < 1 || minutes > 180) return;

    durationButtons.forEach(item => item.classList.remove("selected"));
    totalTime = minutes * 60;
    remainingTime = totalTime;
    updateTimerDisplay();
  });

  $("#timerStart").addEventListener("click", toggleTimer);
  $("#timerReset").addEventListener("click", resetTimer);

  durationButtons[0].classList.add("selected");
}

function updateTimerDisplay() {
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  const timerText = $("#timerText");
  if (timerText) {
    timerText.textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  const ring = $("#timerRing");
  if (ring) {
    const progress = totalTime > 0 ? remainingTime / totalTime : 1;
    ring.style.setProperty("--timer-progress", `${progress * 360}deg`);
  }
}

function toggleTimer() {
  if (timerRunning) {
    stopTimer();
    $("#timerStart").textContent = "resume focus ↗";
    return;
  }

  if (remainingTime <= 0) {
    remainingTime = totalTime;
    updateTimerDisplay();
  }

  timerRunning = true;
  $("#timerStart").textContent = "pause focus";

  timerInterval = setInterval(() => {
    remainingTime--;
    updateTimerDisplay();

    if (remainingTime <= 0) {
      stopTimer();
      $("#timerStart").textContent = "start again ↗";
      stageText.textContent = "You made a little space for yourself. Well done.";
      playSquish();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetTimer() {
  stopTimer();
  remainingTime = totalTime;
  updateTimerDisplay();

  const startButton = $("#timerStart");
  if (startButton) startButton.textContent = "start focus ↗";
}

/* -------------------------
   Breathing mode
------------------------- */

function showBreathingMode() {
  stageTitle.textContent = "Follow a softer rhythm";
  stageText.textContent = "Let the circle guide you. No need to force your breath.";

  stageHint.innerHTML = "<span>✦</span> breathe in, then breathe out";

  controls.innerHTML = `
    <div class="control-intro">
      <span class="control-label">YOUR BREATHING RHYTHM</span>
      <p>Inhale for 4 · Exhale for 6</p>
    </div>
    <button class="soft-button" id="breathStart" type="button">
      begin breathing ↗
    </button>
  `;

  $("#breathStart").addEventListener("click", toggleBreathing);
}

function toggleBreathing() {
  if (breathRunning) {
    stopBreathing();
    $("#breathStart").textContent = "continue breathing ↗";
    stageHint.innerHTML = "<span>✦</span> take your time";
    return;
  }

  breathRunning = true;
  $("#breathStart").textContent = "pause breathing";

  let inhale = true;
  stageHint.innerHTML = "<span>✦</span> breathe in";

  stage.classList.add("breathing");

  breathInterval = setInterval(() => {
    inhale = !inhale;
    stageHint.innerHTML = inhale
      ? "<span>✦</span> breathe in"
      : "<span>✦</span> breathe out";
  }, inhale ? 4000 : 6000);
}

function stopBreathing() {
  clearInterval(breathInterval);
  breathRunning = false;
  stage.classList.remove("breathing");
}

/* -------------------------
   White noise
------------------------- */

function startNoise() {
  try {
    const audio = getAudioContext();

    const bufferSize = audio.sampleRate * 2;
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    noiseSource = audio.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    noiseGain = audio.createGain();
    noiseGain.gain.value = 0.025;

    noiseSource.connect(noiseGain);
    noiseGain.connect(audio.destination);
    noiseSource.start();
  } catch (error) {
    console.warn("White noise is not available.", error);
  }
}

function stopNoise() {
  if (noiseSource) {
    try {
      noiseSource.stop();
    } catch (error) {
      // Already stopped.
    }

    noiseSource.disconnect();
    noiseSource = null;
  }
}

/* -------------------------
   Pause section
------------------------- */

const pauseButton = $("#pauseButton");
const pauseArt = $("#pauseArt");
const pauseHeart = $("#pauseHeart");
const pauseMessage = $("#pauseMessage");

const pauseMessages = [
  "you are here.",
  "nothing to prove.",
  "just this moment.",
  "let it be easy."
];

let pauseIndex = 0;

pauseButton?.addEventListener("click", () => {
  pauseArt.classList.remove("active");
  void pauseArt.offsetWidth;
  pauseArt.classList.add("active");

  pauseIndex = (pauseIndex + 1) % pauseMessages.length;
  pauseMessage.textContent = pauseMessages[pauseIndex];

  pauseHeart.animate([
    { transform: "scale(1) rotate(0)" },
    { transform: "scale(1.2, 0.82) rotate(-8deg)" },
    { transform: "scale(0.9, 1.12) rotate(6deg)" },
    { transform: "scale(1) rotate(0)" }
  ], {
    duration: 850,
    easing: "cubic-bezier(.2, 1.5, .4, 1)"
  });

  playSquish();
});

/* -------------------------
   Reset playground
------------------------- */

$("#resetSpace")?.addEventListener("click", () => {
  stopTimer();
  stopBreathing();
  stopNoise();

  stage.classList.remove("breathing");
  stage.dataset.mode = "ground";

  $$(".jelly", stage).forEach(jelly => {
    jelly.classList.remove("squished", "dragging");
    jelly.style.left = "";
    jelly.style.top = "";
    jelly.style.right = "";
    jelly.style.bottom = "";
  });

  setMode("ground");

  stage.animate([
    { transform: "scale(0.98)", opacity: 0.75 },
    { transform: "scale(1)", opacity: 1 }
  ], {
    duration: 450,
    easing: "ease-out"
  });
});

/* -------------------------
   Start with playground ready
------------------------- */

showGroundMode();
