
document.addEventListener("DOMContentLoaded", () => {
  // =========================================
  // SOFT SPACE — INTERACTIVE SCRIPT
  // =========================================

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const stage = $("#stage");
  const controls = $("#controls");

  if (!stage || !controls) {
    console.warn("Soft Space: stage or controls element is missing.");
    return;
  }

  // =========================================
  // NAVIGATION
  // =========================================

  const sidebar = $("#sidebar");
  const mobileMenu = $("#mobileMenu");
  const navLinks = $$(".nav-link");

  function closeMobileMenu() {
    document.body.classList.remove("menu-open");
    mobileMenu?.setAttribute("aria-expanded", "false");
    mobileMenu?.setAttribute("aria-label", "Open navigation");
  }

  mobileMenu?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("menu-open");

    mobileMenu.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      document.body.classList.contains("menu-open") &&
      sidebar &&
      mobileMenu &&
      !sidebar.contains(event.target) &&
      !mobileMenu.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  const sections = $$("main section[id]");

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // =========================================
  // HERO ORB
  // =========================================

  const heroOrb = $("#heroOrb");
  const orbMessage = $("#orbMessage");

  const orbMessages = [
    "You can take your time.",
    "Nothing needs to be solved right now.",
    "A small pause is still a pause.",
    "You are allowed to slow down.",
    "Just be here for a moment.",
  ];

  let orbMessageIndex = 0;

  heroOrb?.addEventListener("click", () => {
    orbMessageIndex = (orbMessageIndex + 1) % orbMessages.length;

    if (orbMessage) {
      orbMessage.textContent = orbMessages[orbMessageIndex];
      orbMessage.classList.remove("message-pop");

      requestAnimationFrame(() => {
        orbMessage.classList.add("message-pop");
      });
    }

    heroOrb.classList.remove("orb-pop");

    requestAnimationFrame(() => {
      heroOrb.classList.add("orb-pop");
    });
  });

  // =========================================
  // REMINDER CARD
  // =========================================

  const reminderMessage = $("#reminderMessage");
  const newReminder = $("#newReminder");

  const reminders = [
    "Relax your shoulders.",
    "Unclench your jaw.",
    "Take one slow breath.",
    "You don't have to rush.",
    "Give your eyes a little rest.",
    "It's okay to do one thing at a time.",
    "You can begin again gently.",
    "Let your hands rest for a moment.",
  ];

  let lastReminderIndex = -1;

  function showReminder() {
    if (!reminderMessage) return;

    let nextIndex = Math.floor(Math.random() * reminders.length);

    while (
      reminders.length > 1 &&
      nextIndex === lastReminderIndex
    ) {
      nextIndex = Math.floor(Math.random() * reminders.length);
    }

    lastReminderIndex = nextIndex;
    reminderMessage.textContent = reminders[nextIndex];
  }

  newReminder?.addEventListener("click", showReminder);

  // =========================================
  // DARK MODE
  // =========================================

  const themeToggle = $("#themeToggle");
  const themeIcon = $("#themeIcon");
  const themeLabel = $("#themeLabel");

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀" : "☾";
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    }

    themeToggle?.setAttribute("aria-pressed", String(isDark));
  }

  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem("soft-space-theme");
  } catch (error) {
    console.warn("Soft Space: theme preference unavailable.");
  }

  applyTheme(savedTheme === "dark");

  themeToggle?.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");

    applyTheme(isDark);

    try {
      localStorage.setItem(
        "soft-space-theme",
        isDark ? "dark" : "light"
      );
    } catch (error) {
      // Continue without saving the preference.
    }
  });

  // =========================================
  // MODE SWITCHING
  // =========================================

  const stageTitle = $("#stageTitle");
  const stageText = $("#stageText");
  const stageHint = $("#stageHint");
  const resetSpace = $("#resetSpace");

  const modeContent = {
    ground: {
      title: "Come back to your senses",
      text: "A little space to notice what's around you.",
      hint: "Move the little shapes around.",
    },
    breathe: {
      title: "Follow your breath",
      text: "Let the circle guide you through a gentle breathing rhythm.",
      hint: "Breathe in as it grows, out as it softens.",
    },
    focus: {
      title: "One thing at a time",
      text: "Choose a small amount of time to give one thing your attention.",
      hint: "You can pause whenever you need.",
    },
  };

  let currentMode = "ground";

  function renderModeControls() {
    if (currentMode === "breathe") {
      renderBreathingControls();
    } else if (currentMode === "focus") {
      renderFocusControls();
    } else {
      renderGroundControls();
    }
  }

  function setMode(mode, scrollToStage = false) {
    if (!modeContent[mode]) return;

    currentMode = mode;
    stage.dataset.mode = mode;

    $$(".mode-card").forEach((card) => {
      const selected = card.dataset.mode === mode;

      card.classList.toggle("selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    });

    if (stageTitle) {
      stageTitle.textContent = modeContent[mode].title;
    }

    if (stageText) {
      stageText.textContent = modeContent[mode].text;
    }

    if (stageHint) {
      stageHint.textContent = modeContent[mode].hint;
    }

    stopBreathing();
    pauseTimer();
    renderModeControls();

    if (scrollToStage) {
      stage.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }

  $$(".mode-card").forEach((card) => {
    card.addEventListener("click", () => {
      setMode(card.dataset.mode, true);
    });
  });

  // =========================================
  // GROUNDING / JELLY INTERACTION
  // =========================================

  const groundingPrompts = [
    "Notice one thing you can see.",
    "Find a color you like.",
    "Notice how your feet feel.",
    "Listen for a sound nearby.",
    "Notice something soft around you.",
    "Take a moment to feel the air.",
  ];

  const stageJellies = $$(".jelly", stage);

  function resetJellies() {
    stageJellies.forEach((jelly) => {
      jelly.style.left = "";
      jelly.style.top = "";
      jelly.style.right = "";
      jelly.style.bottom = "";
      jelly.style.position = "";
      jelly.style.transform = "";
      jelly.style.zIndex = "";
      jelly.classList.remove("dragging", "squished");
    });
  }

  function makeJellyInteractive(jelly) {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let pointerId = null;

    jelly.style.touchAction = "none";

    jelly.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;

      const stageRect = stage.getBoundingClientRect();
      const jellyRect = jelly.getBoundingClientRect();

      dragging = true;
      moved = false;
      pointerId = event.pointerId;

      startX = event.clientX;
      startY = event.clientY;

      initialLeft = jellyRect.left - stageRect.left;
      initialTop = jellyRect.top - stageRect.top;

      jelly.style.left = `${initialLeft}px`;
      jelly.style.top = `${initialTop}px`;
      jelly.style.right = "auto";
      jelly.style.bottom = "auto";
      jelly.style.position = "absolute";
      jelly.style.zIndex = "10";

      jelly.classList.add("dragging");

      try {
        jelly.setPointerCapture(event.pointerId);
      } catch (error) {
        // Pointer capture may not be supported in every browser.
      }
    });

    jelly.addEventListener("pointermove", (event) => {
      if (!dragging || event.pointerId !== pointerId) return;

      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;

      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        moved = true;
      }

      const stageRect = stage.getBoundingClientRect();
      const jellyRect = jelly.getBoundingClientRect();

      const maxLeft = stageRect.width - jellyRect.width;
      const maxTop = stageRect.height - jellyRect.height;

      const nextLeft = Math.max(
        0,
        Math.min(maxLeft, initialLeft + deltaX)
      );

      const nextTop = Math.max(
        0,
        Math.min(maxTop, initialTop + deltaY)
      );

      jelly.style.left = `${nextLeft}px`;
      jelly.style.top = `${nextTop}px`;

      const stretchX = Math.max(-8, Math.min(8, deltaX * 0.04));
      const stretchY = Math.max(-8, Math.min(8, deltaY * 0.04));

      jelly.style.transform =
        `rotate(${stretchX}deg) scale(${1 + Math.abs(stretchY) * 0.008}, ${1 - Math.abs(stretchY) * 0.008})`;
    });

    function releaseJelly(event) {
      if (!dragging || event.pointerId !== pointerId) return;

      dragging = false;
      pointerId = null;

      jelly.classList.remove("dragging");
      jelly.style.transform = "";

      jelly.classList.remove("squished");

      requestAnimationFrame(() => {
        jelly.classList.add("squished");
      });

      window.setTimeout(() => {
        jelly.classList.remove("squished");
      }, 450);
    }

    jelly.addEventListener("pointerup", releaseJelly);
    jelly.addEventListener("pointercancel", releaseJelly);

    jelly.addEventListener("lostpointercapture", () => {
      dragging = false;
      pointerId = null;
      jelly.classList.remove("dragging");
      jelly.style.transform = "";
    });
  }

  stageJellies.forEach(makeJellyInteractive);

  function renderGroundControls() {
    controls.innerHTML = `
      <div class="ground-controls">
        <p class="control-prompt" id="groundPrompt">
          ${groundingPrompts[0]}
        </p>
        <button class="control-button primary" id="nextGroundPrompt" type="button">
          A little more
        </button>
        <button class="control-button" id="resetJellies" type="button">
          Reset shapes
        </button>
      </div>
    `;

    let promptIndex = 0;

    $("#nextGroundPrompt")?.addEventListener("click", () => {
      promptIndex = (promptIndex + 1) % groundingPrompts.length;

      const prompt = $("#groundPrompt");

      if (prompt) {
        prompt.textContent = groundingPrompts[promptIndex];
      }
    });

    $("#resetJellies")?.addEventListener("click", resetJellies);
  }

  // =========================================
  // BREATHING MODE
  // =========================================

  const breathPhase = $("#breathPhase");
  const breathCount = $("#breathCount");
  const breathCircle = $(".breath-circle", stage);

  let breathingInterval = null;
  let breathStarted = false;
  let breathElapsed = 0;

  const breathCycle = 10;
  const inhaleDuration = 4;

  function updateBreathingDisplay() {
    const phaseTime = breathElapsed % breathCycle;

    if (phaseTime < inhaleDuration) {
      if (breathPhase) breathPhase.textContent = "Breathe in";

      if (breathCount) {
        breathCount.textContent = String(
          inhaleDuration - Math.floor(phaseTime)
        );
      }
    } else {
      if (breathPhase) breathPhase.textContent = "Breathe out";

      if (breathCount) {
        breathCount.textContent = String(
          breathCycle - Math.floor(phaseTime)
        );
      }
    }
  }

  function startBreathing() {
    if (breathStarted) return;

    breathStarted = true;

    if (breathCircle) {
      breathCircle.style.animationPlayState = "running";
    }

    breathingInterval = window.setInterval(() => {
      breathElapsed += 1;
      updateBreathingDisplay();
    }, 1000);

    updateBreathingDisplay();

    const button = $("#breathToggle");
    if (button) button.textContent = "Pause breathing";
  }

  function pauseBreathing() {
    if (!breathStarted) return;

    breathStarted = false;

    if (breathingInterval) {
      clearInterval(breathingInterval);
      breathingInterval = null;
    }

    if (breathCircle) {
      breathCircle.style.animationPlayState = "paused";
    }

    const button = $("#breathToggle");
    if (button) button.textContent = "Continue breathing";
  }

  function stopBreathing() {
    pauseBreathing();
    breathElapsed = 0;

    if (breathCircle) {
      breathCircle.style.animationPlayState = "paused";
      breathCircle.style.animation = "none";

      // Restart the CSS animation from its beginning.
      void breathCircle.offsetWidth;
      breathCircle.style.animation = "";
    }

    if (breathPhase) breathPhase.textContent = "Ready";
    if (breathCount) breathCount.textContent = "Follow the circle";
  }

  function renderBreathingControls() {
    controls.innerHTML = `
      <div class="breathing-controls">
        <button class="control-button primary" id="breathToggle" type="button">
          Start breathing
        </button>
        <button class="control-button" id="breathReset" type="button">
          Start over
        </button>
      </div>
    `;

    $("#breathToggle")?.addEventListener("click", () => {
      if (breathStarted) {
        pauseBreathing();
      } else {
        startBreathing();
      }
    });

    $("#breathReset")?.addEventListener("click", () => {
      stopBreathing();
      startBreathing();
    });
  }

  // =========================================
  // FOCUS TIMER
  // =========================================

  const timerText = $("#timerText");
  const timerProgress = $("#timerProgress");

  const timerCircumference = 678.58;

  let timerDuration = 25 * 60;
  let timerRemaining = timerDuration;
  let timerInterval = null;
  let timerRunning = false;
  let timerEndTime = 0;

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  }

  function updateTimerDisplay() {
    if (timerText) {
      timerText.textContent = formatTime(timerRemaining);
    }

    if (timerProgress) {
      const progress =
        timerDuration > 0
          ? timerRemaining / timerDuration
          : 1;

      timerProgress.style.strokeDasharray =
        String(timerCircumference);

      timerProgress.style.strokeDashoffset =
        String(timerCircumference * (1 - progress));
    }

    const toggle = $("#timerToggle");

    if (toggle) {
      toggle.textContent = timerRunning
        ? "Pause timer"
        : timerRemaining <= 0
          ? "Start again"
          : "Start focus";
    }
  }

  function setTimerDuration(minutes) {
    pauseTimer();

    timerDuration =
      Math.max(1, Math.min(180, Number(minutes) || 25)) * 60;

    timerRemaining = timerDuration;

    updateTimerDisplay();
    renderFocusControls();
  }

  function finishTimer() {
    pauseTimer();

    timerRemaining = 0;
    updateTimerDisplay();

    const toggle = $("#timerToggle");

    if (toggle) {
      toggle.textContent = "Start again";
    }

    if (timerText) {
      timerText.classList.add("timer-finished");

      window.setTimeout(() => {
        timerText.classList.remove("timer-finished");
      }, 1200);
    }
  }

  function startTimer() {
    if (timerRunning) return;

    if (timerRemaining <= 0) {
      timerRemaining = timerDuration;
    }

    timerRunning = true;
    timerEndTime = Date.now() + timerRemaining * 1000;

    timerInterval = window.setInterval(() => {
      timerRemaining = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
      );

      updateTimerDisplay();

      if (timerRemaining <= 0) {
        finishTimer();
      }
    }, 250);

    updateTimerDisplay();
  }

  function pauseTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    if (timerRunning) {
      timerRemaining = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
      );
    }

    timerRunning = false;
    updateTimerDisplay();
  }

  function resetTimer() {
    pauseTimer();
    timerRemaining = timerDuration;
    updateTimerDisplay();
  }

  function renderFocusControls() {
    controls.innerHTML = `
      <div class="focus-controls">
        <div class="timer-presets">
          <button class="control-button timer-preset" data-minutes="5" type="button">5 min</button>
          <button class="control-button timer-preset" data-minutes="10" type="button">10 min</button>
          <button class="control-button timer-preset" data-minutes="15" type="button">15 min</button>
          <button class="control-button timer-preset" data-minutes="25" type="button">25 min</button>
        </div>

        <div class="timer-custom">
          <label for="customMinutes">Custom minutes</label>
          <input
            class="control-input"
            id="customMinutes"
            type="number"
            min="1"
            max="180"
            value="${Math.round(timerDuration / 60)}"
          >
          <button class="control-button" id="setCustomTimer" type="button">Set</button>
        </div>

        <div class="timer-actions">
          <button class="control-button primary" id="timerToggle" type="button">
            ${timerRunning ? "Pause timer" : "Start focus"}
          </button>
          <button class="control-button" id="timerReset" type="button">
            Reset
          </button>
        </div>
      </div>
    `;

    $$(".timer-preset", controls).forEach((button) => {
      const minutes = Number(button.dataset.minutes);

      button.classList.toggle(
        "selected",
        timerDuration === minutes * 60
      );

      button.addEventListener("click", () => {
        setTimerDuration(minutes);
      });
    });

    $("#setCustomTimer")?.addEventListener("click", () => {
      const input = $("#customMinutes");
      const value = Number(input?.value);

      if (!Number.isFinite(value) || value < 1 || value > 180) {
        if (input) {
          input.setCustomValidity("Choose between 1 and 180 minutes.");
          input.reportValidity();
        }
        return;
      }

      setTimerDuration(value);
    });

    $("#customMinutes")?.addEventListener("input", (event) => {
      event.target.setCustomValidity("");
    });

    $("#timerToggle")?.addEventListener("click", () => {
      if (timerRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    });

    $("#timerReset")?.addEventListener("click", resetTimer);

    updateTimerDisplay();
  }

  // =========================================
  // AMBIENCE / WEB AUDIO
  // =========================================

  const ambienceSelect = $("#ambienceSelect");
  const ambienceToggle = $("#ambienceToggle");
  const ambienceIcon = $("#ambienceIcon");
  const ambienceLabel = $("#ambienceLabel");
  const ambienceVolume = $("#ambienceVolume");

  let audioContext = null;
  let masterGain = null;
  let ambienceSources = [];
  let ambiencePlaying = false;
  let ambienceType = ambienceSelect?.value || "rain";
  let ambienceLevel = Number(ambienceVolume?.value ?? 0.25);

  function updateAmbienceButton() {
    // Keep the existing icon and label spans intact.
    if (ambienceLabel) {
      ambienceLabel.textContent = ambiencePlaying
        ? "Playing"
        : "Play ambience";
    }

    if (ambienceIcon) {
      ambienceIcon.textContent = ambiencePlaying ? "♫" : "♪";
    }

    ambienceToggle?.setAttribute(
      "aria-pressed",
      String(ambiencePlaying)
    );
  }

  function ensureAudioContext() {
    if (audioContext) return true;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      if (ambienceLabel) {
        ambienceLabel.textContent = "Audio unavailable";
      }
      return false;
    }

    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioContext.destination);

    return true;
  }

  function createNoiseSource(type) {
    const sampleRate = audioContext.sampleRate;
    const bufferSize = sampleRate * 3;

    const buffer = audioContext.createBuffer(
      1,
      bufferSize,
      sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();

    if (type === "rain") {
      filter.type = "lowpass";
      filter.frequency.value = 1400;
      gain.gain.value = 0.45;
    } else if (type === "waves") {
      filter.type = "lowpass";
      filter.frequency.value = 500;
      gain.gain.value = 0.65;
    } else if (type === "forest") {
      filter.type = "bandpass";
      filter.frequency.value = 2200;
      filter.Q.value = 0.7;
      gain.gain.value = 0.25;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 900;
      gain.gain.value = 0.35;
    }

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    source.start();

    ambienceSources.push(source, filter, gain);
  }

  function clearAmbienceSources() {
    ambienceSources.forEach((node) => {
      try {
        if (typeof node.stop === "function") {
          node.stop();
        }
      } catch (error) {
        // The source may already be stopped.
      }

      try {
        node.disconnect();
      } catch (error) {
        // Ignore already disconnected nodes.
      }
    });

    ambienceSources = [];
  }

  function startAmbience() {
    if (ambienceType === "off") {
      stopAmbience();
      return;
    }

    if (!ensureAudioContext()) return;

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    clearAmbienceSources();
    createNoiseSource(ambienceType);

    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(
      ambienceLevel,
      audioContext.currentTime,
      0.4
    );

    ambiencePlaying = true;
    updateAmbienceButton();
  }

  function stopAmbience() {
    ambiencePlaying = false;

    if (masterGain && audioContext) {
      masterGain.gain.cancelScheduledValues(audioContext.currentTime);
      masterGain.gain.setTargetAtTime(
        0,
        audioContext.currentTime,
        0.25
      );
    }

    clearAmbienceSources();
    updateAmbienceButton();
  }

  ambienceSelect?.addEventListener("change", () => {
    ambienceType = ambienceSelect.value;

    if (ambienceType === "off") {
      stopAmbience();
    } else if (ambiencePlaying) {
      startAmbience();
    }
  });

  ambienceToggle?.addEventListener("click", () => {
    if (ambiencePlaying) {
      stopAmbience();
    } else {
      startAmbience();
    }
  });

  ambienceVolume?.addEventListener("input", () => {
    ambienceLevel = Number(ambienceVolume.value);

    if (masterGain && audioContext && ambiencePlaying) {
      masterGain.gain.setTargetAtTime(
        ambienceLevel,
        audioContext.currentTime,
        0.15
      );
    }
  });

  updateAmbienceButton();

  // =========================================
  // LITTLE PAUSE
  // =========================================

  const pauseButton = $("#pauseButton");
  const pauseHeart = $("#pauseHeart");
  const pauseMessage = $("#pauseMessage");

  const pauseMessages = [
    "You made a little room for yourself.",
    "A pause doesn't have to be productive.",
    "You can carry this calm with you.",
    "One moment at a time is enough.",
    "Let this be a softer part of your day.",
  ];

  let pauseIndex = -1;

  pauseButton?.addEventListener("click", () => {
    pauseIndex = (pauseIndex + 1) % pauseMessages.length;

    if (pauseMessage) {
      pauseMessage.textContent = pauseMessages[pauseIndex];
    }

    if (pauseHeart) {
      pauseHeart.classList.remove("heart-beat");

      requestAnimationFrame(() => {
        pauseHeart.classList.add("heart-beat");
      });
    }
  });

  pauseHeart?.addEventListener("click", () => {
    pauseHeart.classList.remove("heart-beat");

    requestAnimationFrame(() => {
      pauseHeart.classList.add("heart-beat");
    });
  });

  // =========================================
  // RESET STAGE
  // =========================================

  resetSpace?.addEventListener("click", () => {
    resetJellies();

    if (currentMode === "breathe") {
      stopBreathing();
    }

    if (currentMode === "focus") {
      resetTimer();
    }
  });

  // =========================================
  // INITIALIZE
  // =========================================

  resetJellies();
  updateTimerDisplay();
  setMode("ground", false);
});
