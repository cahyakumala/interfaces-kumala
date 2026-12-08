
document.addEventListener("DOMContentLoaded", () => {
  // ---------------------------------------
  // ELEMENTS
  // ---------------------------------------

  const body = document.body;

  const sidebar = document.getElementById("sidebar");
  const mobileMenu = document.getElementById("mobileMenu");

  const stage = document.getElementById("stage");
  const stageTitle = document.getElementById("stageTitle");
  const stageText = document.getElementById("stageText");
  const stageHint = document.getElementById("stageHint");
  const resetSpace = document.getElementById("resetSpace");
  const controls = document.getElementById("controls");

  const breathGuide = document.getElementById("breathGuide");
  const breathCircle = document.querySelector(".breath-circle");
  const breathPhase = document.getElementById("breathPhase");
  const breathCount = document.getElementById("breathCount");

  const focusGuide = document.getElementById("focusGuide");
  const timerText = document.getElementById("timerText");
  const timerProgress = document.getElementById("timerProgress");

  const heroOrb = document.getElementById("heroOrb");
  const orbMessage = document.getElementById("orbMessage");

  const reminderMessage = document.getElementById("reminderMessage");
  const newReminder = document.getElementById("newReminder");

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  const ambienceSelect = document.getElementById("ambienceSelect");
  const ambienceToggle = document.getElementById("ambienceToggle");
  const ambienceIcon = document.getElementById("ambienceIcon");
  const ambienceLabel = document.getElementById("ambienceLabel");
  const ambienceVolume = document.getElementById("ambienceVolume");

  const pauseButton = document.getElementById("pauseButton");
  const pauseMessage = document.getElementById("pauseMessage");
  const pauseHeart = document.getElementById("pauseHeart");

  // ---------------------------------------
  // GENERAL STATE
  // ---------------------------------------

  let currentMode = "ground";
  let isPaused = false;

  const modeContent = {
    ground: {
      title: "Let your hands wander.",
      text: "Move the little shapes around. There is no right way to play.",
      hint: "Drag a shape, give it a little squeeze, or let it float."
    },
    breathe: {
      title: "Take a slower breath.",
      text: "Follow the circle. Let your breathing find its own gentle rhythm.",
      hint: "Breathe in as the circle grows. Breathe out as it softens."
    },
    focus: {
      title: "One thing at a time.",
      text: "Choose a small amount of time to stay with one task. Nothing else needs your attention for now.",
      hint: "Set your time, then begin whenever you feel ready."
    }
  };

  // ---------------------------------------
  // SAFE LOCAL STORAGE
  // ---------------------------------------

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // The page still works if storage is unavailable.
    }
  }

  // ---------------------------------------
  // MOBILE SIDEBAR
  // ---------------------------------------

  function closeMobileMenu() {
    body.classList.remove("menu-open");

    if (mobileMenu) {
      mobileMenu.setAttribute("aria-expanded", "false");
    }
  }

  if (mobileMenu) {
    mobileMenu.addEventListener("click", () => {
      const isOpen = body.classList.toggle("menu-open");
      mobileMenu.setAttribute("aria-expanded", String(isOpen));
    });
  }

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      body.classList.contains("menu-open") &&
      sidebar &&
      mobileMenu &&
      !sidebar.contains(event.target) &&
      !mobileMenu.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  // ---------------------------------------
  // NAVIGATION ACTIVE STATE
  // ---------------------------------------

  const navLinks = document.querySelectorAll(".nav-link");

  function setActiveNav(targetId) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${targetId}`;
      link.classList.toggle("active", isActive);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href")?.replace("#", "");
      if (targetId) setActiveNav(targetId);
    });
  });

  const observedSections = document.querySelectorAll(
    "#home, #explore, #playground, #thoughts"
  );

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    observedSections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  // ---------------------------------------
  // HERO ORB
  // ---------------------------------------

  const orbMessages = [
    "You can take things slowly.",
    "A little pause is still progress.",
    "You do not have to do everything at once.",
    "It's okay to start again.",
    "Give yourself a softer moment."
  ];

  let orbMessageIndex = 0;

  if (heroOrb && orbMessage) {
    heroOrb.addEventListener("click", () => {
      orbMessageIndex = (orbMessageIndex + 1) % orbMessages.length;
      orbMessage.textContent = orbMessages[orbMessageIndex];

      heroOrb.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(0.9) rotate(-5deg)" },
          { transform: "scale(1.06) rotate(4deg)" },
          { transform: "scale(1)" }
        ],
        {
          duration: 650,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  }

  // ---------------------------------------
  // REMINDERS
  // ---------------------------------------

  const reminders = [
    "Unclench your jaw.",
    "Let your shoulders drop.",
    "You can do one thing at a time.",
    "Take a sip of water.",
    "Rest your eyes for a moment.",
    "You are allowed to slow down.",
    "Notice where your feet are.",
    "A small break can be enough."
  ];

  let reminderIndex = 0;

  function showReminder() {
    if (!reminderMessage) return;

    let nextIndex = Math.floor(Math.random() * reminders.length);

    if (reminders.length > 1 && nextIndex === reminderIndex) {
      nextIndex = (nextIndex + 1) % reminders.length;
    }

    reminderIndex = nextIndex;
    reminderMessage.textContent = reminders[reminderIndex];
  }

  if (newReminder) {
    newReminder.addEventListener("click", showReminder);
  }

  // Rotate reminder every 2.5 minutes.
  setInterval(showReminder, 150000);

  // ---------------------------------------
  // DARK MODE
  // ---------------------------------------

  function updateThemeButton(isDark) {
    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀" : "☾";
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
    }
  }

  const savedTheme = readStorage("soft-space-theme", "light");
  const prefersDark = window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const initialDark = savedTheme === "dark" ||
    (savedTheme === "system" && prefersDark);

  body.classList.toggle("dark-mode", initialDark);
  updateThemeButton(initialDark);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = body.classList.toggle("dark-mode");

      writeStorage("soft-space-theme", isDark ? "dark" : "light");
      updateThemeButton(isDark);
    });
  }

  // ---------------------------------------
  // MODE SWITCHING
  // ---------------------------------------

  function setMode(mode, shouldScroll = false) {
    if (!modeContent[mode]) return;

    currentMode = mode;
    isPaused = false;

    stage?.setAttribute("data-mode", mode);

    if (stageTitle) {
      stageTitle.textContent = modeContent[mode].title;
    }

    if (stageText) {
      stageText.textContent = modeContent[mode].text;
    }

    if (stageHint) {
      stageHint.textContent = modeContent[mode].hint;
    }

    document.querySelectorAll(".mode-card").forEach((card) => {
      const isSelected = card.dataset.mode === mode;
      card.classList.toggle("selected", isSelected);
      card.setAttribute("aria-pressed", String(isSelected));
    });

    stopBreathing();
    stopTimer();

    if (mode === "breathe") {
      renderBreathingControls();
      startBreathing();
    } else if (mode === "focus") {
      renderFocusControls();
      updateTimerDisplay();
      updateTimerRing();
    } else {
      renderGroundControls();
    }

    if (shouldScroll) {
      document.getElementById("playground")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }

  document.querySelectorAll(".mode-card").forEach((card) => {
    card.addEventListener("click", () => {
      setMode(card.dataset.mode, true);
    });
  });

  // ---------------------------------------
  // DYNAMIC CONTROL HELPERS
  // ---------------------------------------

  function createButton(text, className = "control-button", onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;

    if (onClick) {
      button.addEventListener("click", onClick);
    }

    return button;
  }

  function clearControls() {
    if (controls) {
      controls.innerHTML = "";
    }
  }

  // ---------------------------------------
  // GROUNDING MODE
  // ---------------------------------------

  function renderGroundControls() {
    clearControls();

    if (!controls) return;

    controls.appendChild(
      createButton("Shuffle the shapes", "control-button primary", shuffleJellies)
    );

    controls.appendChild(
      createButton("A little reset", "control-button", resetGrounding)
    );
  }

  function resetGrounding() {
    document.querySelectorAll(".jelly").forEach((jelly) => {
      jelly.style.left = "";
      jelly.style.top = "";
      jelly.style.right = "";
      jelly.style.bottom = "";
      jelly.style.transform = "";
    });
  }

  function shuffleJellies() {
    const stageRect = stage?.getBoundingClientRect();
    if (!stageRect) return;

    document.querySelectorAll(".jelly").forEach((jelly) => {
      const maxX = Math.max(0, stageRect.width - jelly.offsetWidth - 20);
      const maxY = Math.max(0, stageRect.height - jelly.offsetHeight - 70);

      jelly.style.left = `${10 + Math.random() * maxX}px`;
      jelly.style.top = `${10 + Math.random() * maxY}px`;
      jelly.style.right = "auto";
      jelly.style.bottom = "auto";

      jelly.animate(
        [
          { transform: "scale(0.8) rotate(-8deg)" },
          { transform: "scale(1.08) rotate(5deg)" },
          { transform: "scale(1) rotate(0)" }
        ],
        {
          duration: 550,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  }

  // ---------------------------------------
  // DRAGGABLE JELLY SHAPES
  // ---------------------------------------

  document.querySelectorAll(".jelly").forEach((jelly) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;

    jelly.addEventListener("pointerdown", (event) => {
      if (currentMode !== "ground") return;

      dragging = true;
      jelly.setPointerCapture(event.pointerId);

      const stageRect = stage.getBoundingClientRect();
      const jellyRect = jelly.getBoundingClientRect();

      startX = event.clientX;
      startY = event.clientY;

      initialLeft = jellyRect.left - stageRect.left;
      initialTop = jellyRect.top - stageRect.top;

      jelly.style.left = `${initialLeft}px`;
      jelly.style.top = `${initialTop}px`;
      jelly.style.right = "auto";
      jelly.style.bottom = "auto";

      jelly.style.animationPlayState = "paused";
      jelly.style.zIndex = "8";
    });

    jelly.addEventListener("pointermove", (event) => {
      if (!dragging) return;

      const stageRect = stage.getBoundingClientRect();

      let nextLeft = initialLeft + event.clientX - startX;
      let nextTop = initialTop + event.clientY - startY;

      const maxLeft = stageRect.width - jelly.offsetWidth;
      const maxTop = stageRect.height - jelly.offsetHeight;

      nextLeft = Math.max(0, Math.min(nextLeft, maxLeft));
      nextTop = Math.max(0, Math.min(nextTop, maxTop));

      jelly.style.left = `${nextLeft}px`;
      jelly.style.top = `${nextTop}px`;
    });

    function releaseJelly() {
      if (!dragging) return;

      dragging = false;
      jelly.style.animationPlayState = "running";
      jelly.style.zIndex = "3";

      jelly.animate(
        [
          { transform: "scale(0.92)" },
          { transform: "scale(1.06)" },
          { transform: "scale(1)" }
        ],
        {
          duration: 400,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    }

    jelly.addEventListener("pointerup", releaseJelly);
    jelly.addEventListener("pointercancel", releaseJelly);

    jelly.addEventListener("click", () => {
      if (currentMode !== "ground") return;

      jelly.animate(
        [
          { transform: "scale(1, 1)" },
          { transform: "scale(1.15, 0.82)" },
          { transform: "scale(0.88, 1.12)" },
          { transform: "scale(1, 1)" }
        ],
        {
          duration: 500,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  });

  // ---------------------------------------
  // BREATHING MODE
  // ---------------------------------------

  const inhaleDuration = 4;
  const exhaleDuration = 6;
  const fullBreathDuration = inhaleDuration + exhaleDuration;

  let breathInterval = null;
  let breathElapsed = 0;
  let breathStarted = false;

  function updateBreathDisplay() {
    if (!breathPhase || !breathCount) return;

    const cyclePosition = breathElapsed % fullBreathDuration;

    if (cyclePosition < inhaleDuration) {
      const count = inhaleDuration - Math.floor(cyclePosition);

      breathPhase.textContent = "Breathe in";
      breathCount.textContent = `${count}`;
    } else {
      const exhalePosition = cyclePosition - inhaleDuration;
      const count = exhaleDuration - Math.floor(exhalePosition);

      breathPhase.textContent = "Breathe out";
      breathCount.textContent = `${count}`;
    }
  }

  function startBreathing() {
    if (breathStarted) return;

    breathStarted = true;
    isPaused = false;

    if (breathCircle) {
      breathCircle.style.animationPlayState = "running";
    }

    document.querySelectorAll(".breath-ring").forEach((ring) => {
      ring.style.animationPlayState = "running";
    });

    updateBreathDisplay();

    breathInterval = setInterval(() => {
      breathElapsed += 1;
      updateBreathDisplay();
    }, 1000);
  }

  function stopBreathing() {
    clearInterval(breathInterval);
    breathInterval = null;
    breathStarted = false;
    breathElapsed = 0;

    if (breathCircle) {
      breathCircle.style.animationPlayState = "paused";
    }

    document.querySelectorAll(".breath-ring").forEach((ring) => {
      ring.style.animationPlayState = "paused";
    });

    if (breathPhase) {
      breathPhase.textContent = "Ready";
    }

    if (breathCount) {
      breathCount.textContent = "Follow the circle";
    }
  }

  function pauseBreathing() {
    if (!breathStarted) return;

    clearInterval(breathInterval);
    breathInterval = null;
    breathStarted = false;
    isPaused = true;

    if (breathCircle) {
      breathCircle.style.animationPlayState = "paused";
    }

    document.querySelectorAll(".breath-ring").forEach((ring) => {
      ring.style.animationPlayState = "paused";
    });

    if (breathPhase) {
      breathPhase.textContent = "Rest";
    }

    if (breathCount) {
      breathCount.textContent = "Take your time";
    }
  }

  function renderBreathingControls() {
    clearControls();

    if (!controls) return;

    controls.appendChild(
      createButton("Pause breathing", "control-button primary", () => {
        if (breathStarted) {
          pauseBreathing();
          updateBreathingButton();
        } else {
          startBreathing();
          updateBreathingButton();
        }
      })
    );

    controls.appendChild(
      createButton("Start again", "control-button", () => {
        stopBreathing();
        startBreathing();
        updateBreathingButton();
      })
    );
  }

  function updateBreathingButton() {
    if (!controls) return;

    const button = controls.querySelector(".control-button.primary");
    if (!button) return;

    button.textContent = breathStarted ? "Pause breathing" : "Continue breathing";
  }

  // ---------------------------------------
  // FOCUS TIMER
  // ---------------------------------------

  const timerCircumference = 678.58;

  let timerDuration = 25 * 60;
  let timerRemaining = timerDuration;
  let timerInterval = null;
  let timerRunning = false;

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function updateTimerDisplay() {
    if (timerText) {
      timerText.textContent = formatTime(timerRemaining);
    }
  }

  function updateTimerRing() {
    if (!timerProgress) return;

    const progress = timerDuration > 0
      ? timerRemaining / timerDuration
      : 0;

    const dashOffset = timerCircumference * (1 - progress);

    timerProgress.style.strokeDasharray = `${timerCircumference}`;
    timerProgress.style.strokeDashoffset = `${dashOffset}`;
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    if (timerRemaining <= 0) {
      timerRemaining = timerDuration;
    }
  }

  function startTimer() {
    if (timerRunning) return;

    if (timerRemaining <= 0) {
      timerRemaining = timerDuration;
    }

    timerRunning = true;
    isPaused = false;

    timerInterval = setInterval(() => {
      timerRemaining -= 1;

      if (timerRemaining <= 0) {
        timerRemaining = 0;
        clearInterval(timerInterval);
        timerInterval = null;
        timerRunning = false;

        updateTimerDisplay();
        updateTimerRing();
        updateFocusButton();

        if (stageHint) {
          stageHint.textContent = "You made space for one thing. Take a moment before moving on.";
        }

        if (timerText) {
          timerText.animate(
            [
              { transform: "scale(1)" },
              { transform: "scale(1.08)" },
              { transform: "scale(1)" }
            ],
            {
              duration: 600,
              easing: "ease-out"
            }
          );
        }

        return;
      }

      updateTimerDisplay();
      updateTimerRing();
    }, 1000);

    updateFocusButton();
  }

  function pauseTimer() {
    if (!timerRunning) return;

    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;
    isPaused = true;

    updateFocusButton();
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    timerRemaining = timerDuration;

    updateTimerDisplay();
    updateTimerRing();
    updateFocusButton();
  }

  function updateFocusButton() {
    if (!controls) return;

    const button = controls.querySelector(".control-button.primary");
    if (!button) return;

    if (timerRunning) {
      button.textContent = "Pause timer";
    } else if (timerRemaining < timerDuration && timerRemaining > 0) {
      button.textContent = "Resume timer";
    } else if (timerRemaining === 0) {
      button.textContent = "Start again";
    } else {
      button.textContent = "Start focus";
    }
  }

  function setTimerDuration(minutes) {
    const validMinutes = Math.max(1, Math.min(180, Number(minutes)));

    if (!Number.isFinite(validMinutes)) return;

    timerDuration = Math.round(validMinutes * 60);
    timerRemaining = timerDuration;

    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    updateTimerDisplay();
    updateTimerRing();
    updateFocusButton();

    document.querySelectorAll("[data-duration]").forEach((button) => {
      button.classList.toggle(
        "selected",
        Number(button.dataset.duration) === validMinutes
      );
    });
  }

  function renderFocusControls() {
    clearControls();

    if (!controls) return;

    const durations = [5, 10, 15, 25];

    durations.forEach((minutes) => {
      const button = createButton(
        `${minutes} min`,
        "control-button",
        () => setTimerDuration(minutes)
      );

      button.dataset.duration = String(minutes);

      if (minutes === timerDuration / 60) {
        button.classList.add("selected");
      }

      controls.appendChild(button);
    });

    const customInput = document.createElement("input");
    customInput.type = "number";
    customInput.min = "1";
    customInput.max = "180";
    customInput.value = String(timerDuration / 60);
    customInput.className = "control-input";
    customInput.setAttribute("aria-label", "Custom focus minutes");
    customInput.placeholder = "Minutes";

    customInput.addEventListener("change", () => {
      const value = Number(customInput.value);

      if (value >= 1 && value <= 180) {
        setTimerDuration(value);
      } else {
        customInput.value = String(timerDuration / 60);
      }
    });

    controls.appendChild(customInput);

    controls.appendChild(
      createButton("Start focus", "control-button primary", () => {
        if (timerRunning) {
          pauseTimer();
        } else {
          startTimer();
        }
      })
    );

    controls.appendChild(
      createButton("Reset", "control-button", resetTimer)
    );

    updateFocusButton();
  }

  // ---------------------------------------
  // RESET PLAYGROUND
  // ---------------------------------------

  function resetSpaceToGround() {
    stopBreathing();
    stopTimer();

    resetGrounding();

    setMode("ground", false);

    if (stageHint) {
      stageHint.textContent = modeContent.ground.hint;
    }
  }

  if (resetSpace) {
    resetSpace.addEventListener("click", resetSpaceToGround);
  }

  // ---------------------------------------
  // AMBIENCE AUDIO
  // ---------------------------------------

  let audioContext = null;
  let masterGain = null;
  let ambienceNodes = [];
  let ambiencePlaying = false;

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        return null;
      }

      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = Number(ambienceVolume?.value || 0.25);
      masterGain.connect(audioContext.destination);
    }

    return audioContext;
  }

  function clearAmbienceNodes() {
    ambienceNodes.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (error) {
        // Nodes may already have stopped.
      }
    });

    ambienceNodes = [];
  }

  function createNoiseBuffer(context, seconds = 4) {
    const bufferSize = context.sampleRate * seconds;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return buffer;
  }

  function createNoiseSource(context, type = "white") {
    const source = context.createBufferSource();
    source.buffer = createNoiseBuffer(context, 4);
    source.loop = true;

    const filter = context.createBiquadFilter();

    if (type === "rain") {
      filter.type = "lowpass";
      filter.frequency.value = 2800;
    } else if (type === "waves") {
      filter.type = "lowpass";
      filter.frequency.value = 650;
    } else if (type === "forest") {
      filter.type = "bandpass";
      filter.frequency.value = 1500;
      filter.Q.value = 0.7;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 9000;
    }

    source.connect(filter);
    filter.connect(masterGain);

    source.start();

    ambienceNodes.push(source, filter);

    return source;
  }

  function createTone(context, frequency, volume, waveType = "sine") {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = waveType;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start();

    ambienceNodes.push(oscillator, gain);

    return oscillator;
  }

  function startAmbience() {
    const type = ambienceSelect?.value || "rain";

    if (type === "off") {
      stopAmbience();
      return;
    }

    const context = getAudioContext();
    if (!context) {
      if (ambienceLabel) {
        ambienceLabel.textContent = "Audio unavailable";
      }
      return;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    clearAmbienceNodes();

    masterGain.gain.setTargetAtTime(
      Number(ambienceVolume?.value || 0.25),
      context.currentTime,
      0.15
    );

    if (type === "rain") {
      createNoiseSource(context, "rain");

      // Soft, irregular rain texture.
      createTone(context, 110, 0.015, "sine");
    }

    if (type === "waves") {
      createNoiseSource(context, "waves");

      const waveGain = context.createGain();
      waveGain.gain.value = 0.35;

      const waveOscillator = context.createOscillator();
      waveOscillator.type = "sine";
      waveOscillator.frequency.value = 0.08;

      waveOscillator.connect(waveGain.gain);
      waveGain.connect(masterGain);
      waveOscillator.start();

      ambienceNodes.push(waveGain, waveOscillator);
    }

    if (type === "forest") {
      createNoiseSource(context, "forest");

      createTone(context, 480, 0.008, "sine");
      createTone(context, 620, 0.006, "sine");
    }

    if (type === "noise") {
      createNoiseSource(context, "white");
    }

    ambiencePlaying = true;
    updateAmbienceButton();
  }

  function stopAmbience() {
    clearAmbienceNodes();
    ambiencePlaying = false;

    if (masterGain && audioContext) {
      masterGain.gain.setTargetAtTime(
        0,
        audioContext.currentTime,
        0.12
      );
    }

    updateAmbienceButton();
  }

  function updateAmbienceButton() {
    if (ambienceToggle) {
      ambienceToggle.setAttribute("aria-pressed", String(ambiencePlaying));
    }

    if (ambienceIcon) {
      ambienceIcon.textContent = ambiencePlaying ? "Ⅱ" : "▶";
    }

    if (ambienceLabel) {
      ambienceLabel.textContent = ambiencePlaying ? "Playing" : "Play ambience";
    }
  }

  if (ambienceToggle) {
    ambienceToggle.addEventListener("click", () => {
      if (ambiencePlaying) {
        stopAmbience();
      } else {
        startAmbience();
      }
    });
  }

  if (ambienceSelect) {
    ambienceSelect.addEventListener("change", () => {
      if (ambienceSelect.value === "off") {
        stopAmbience();
        return;
      }

      if (ambiencePlaying) {
        startAmbience();
      }
    });
  }

  if (ambienceVolume) {
    ambienceVolume.addEventListener("input", () => {
      if (!masterGain || !audioContext) return;

      masterGain.gain.setTargetAtTime(
        Number(ambienceVolume.value),
        audioContext.currentTime,
        0.08
      );
    });
  }

  // ---------------------------------------
  // LITTLE PAUSE INTERACTION
  // ---------------------------------------

  const pauseMessages = [
    "You can stay here for a little longer.",
    "Nothing needs to be solved in this moment.",
    "Let this be a small pause, just for you.",
    "You have made it through this moment.",
    "Take one gentle breath before you go."
  ];

  let pauseMessageIndex = 0;

  if (pauseButton && pauseMessage) {
    pauseButton.addEventListener("click", () => {
      pauseMessageIndex = (pauseMessageIndex + 1) % pauseMessages.length;
      pauseMessage.textContent = pauseMessages[pauseMessageIndex];

      if (pauseHeart) {
        pauseHeart.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(0.82)" },
            { transform: "scale(1.12)" },
            { transform: "scale(1)" }
          ],
          {
            duration: 700,
            easing: "cubic-bezier(.2,.8,.2,1)"
          }
        );
      }
    });
  }

  // ---------------------------------------
  // INITIALIZE
  // ---------------------------------------

  renderGroundControls();
  resetGrounding();
  setMode("ground", false);

  updateAmbienceButton();

  // Keep the ambience controls independent from playground mode changes.
});
