document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // SOFT SPACE — A SENSORY SANCTUARY
  // CCT360 · Interactive Spaces
  // ==========================================

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const body = document.body;

  // ==========================================
  // ELEMENTS
  // ==========================================

  const sidebar = $("#sidebar");
  const mobileMenu = $("#mobileMenu");

  const stage = $("#stage");
  const stageTitle = $("#stageTitle");
  const stageText = $("#stageText");
  const stageHint = $("#stageHint");
  const resetSpace = $("#resetSpace");
  const soundVisualizer = $("#soundVisualizer");
  const controls = $("#controls");

  const heroOrb = $("#heroOrb");
  const orbMessage = $("#orbMessage");

  const reminderMessage = $("#reminderMessage");
  const newReminder = $("#newReminder");

  const themeToggle = $("#themeToggle");
  const themeIcon = $("#themeIcon");
  const themeLabel = $("#themeLabel");

  const ambienceSelect = $("#ambienceSelect");
  const ambienceToggle = $("#ambienceToggle");
  const ambienceIcon = $("#ambienceIcon");
  const ambienceLabel = $("#ambienceLabel");
  const ambienceVolume = $("#ambienceVolume");

  const pauseButton = $("#pauseButton");
  const pauseMessage = $("#pauseMessage");
  const pauseHeart = $("#pauseHeart");

  // ==========================================
  // GENERAL STATE
  // ==========================================

  let currentMode = "ground";
  let isPaused = false;

  const modeContent = {
    ground: {
      title: "Let your hands wander.",
      text: "Move the little shapes around. There is no right way to play.",
      hint: "Drag a shape, give it a little nudge, or let it float."
    },

    breathe: {
      title: "Take a slower breath.",
      text: "Follow the circle. Let your breathing find its own gentle rhythm.",
      hint: "Breathe in as the circle grows. Breathe out as it gently returns."
    },

    focus: {
      title: "One thing at a time.",
      text: "Choose a small amount of time to give one thing your attention.",
      hint: "Set your time, then begin whenever you feel ready."
    }
  };

  // ==========================================
  // LOCAL STORAGE HELPERS
  // ==========================================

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
      // The page still works without local storage.
    }
  }

  // ==========================================
  // MOBILE SIDEBAR
  // ==========================================

  function closeMobileMenu() {
    body.classList.remove("menu-open");

    if (mobileMenu) {
      mobileMenu.setAttribute("aria-expanded", "false");
    }
  }

  if (mobileMenu) {
    mobileMenu.addEventListener("click", () => {
      const isOpen = body.classList.toggle("menu-open");

      mobileMenu.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });
  }

  $$(".nav-link").forEach((link) => {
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

  // ==========================================
  // NAVIGATION ACTIVE STATE
  // ==========================================

  const navLinks = $$(".nav-link");

  function setActiveNav(targetId) {
    navLinks.forEach((link) => {
      const isActive =
        link.getAttribute("href") === `#${targetId}`;

      link.classList.toggle("active", isActive);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link
        .getAttribute("href")
        ?.replace("#", "");

      if (targetId) {
        setActiveNav(targetId);
      }
    });
  });

  const observedSections = $$("#home, #explore, #playground, #thoughts");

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

  // ==========================================
  // LIVING ENVIRONMENT — PARTICLES + RIPPLE
  // ==========================================

  if (stage) {
    const particleLayer = document.createElement("div");
    particleLayer.className = "ambient-particles";
    particleLayer.setAttribute("aria-hidden", "true");

    for (let i = 0; i < 18; i++) {
      const particle = document.createElement("span");
      particle.className = "ambient-particle";
      particle.style.setProperty("--x", `${(i * 37 + 11) % 100}%`);
      particle.style.setProperty("--y", `${(i * 53 + 7) % 100}%`);
      particle.style.setProperty("--delay", `${(i % 7) * -1.7}s`);
      particle.style.setProperty("--duration", `${9 + (i % 6) * 2}s`);
      particleLayer.appendChild(particle);
    }

    stage.prepend(particleLayer);

    stage.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button, input, select, a, .breath-guide, .focus-guide")) return;

      const bounds = stage.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "stage-ripple";
      ripple.style.left = `${event.clientX - bounds.left}px`;
      ripple.style.top = `${event.clientY - bounds.top}px`;
      stage.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  }

  // ==========================================
  // HERO ORB — CHANGING MESSAGE
  // ==========================================

  const orbMessages = [
    "take it<br>easy ♡︎",
    "one thing<br>at a time",
    "you can<br>begin again",
    "slow is<br>still moving",
    "stay a little<br>softer ✳︎",
    "you are<br>right here"
  ];

  let orbMessageIndex = 0;

  if (heroOrb && orbMessage) {
    heroOrb.addEventListener("click", () => {
      orbMessageIndex =
        (orbMessageIndex + 1) % orbMessages.length;

      orbMessage.innerHTML = orbMessages[orbMessageIndex];

      orbMessage.animate(
        [
          {
            opacity: 0,
            transform: "translateY(8px) scale(0.96)"
          },
          {
            opacity: 1,
            transform: "translateY(0) scale(1)"
          }
        ],
        {
          duration: 500,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );

      heroOrb.animate(
        [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(.94) rotate(-4deg)" },
          { transform: "scale(1.04) rotate(3deg)" },
          { transform: "scale(1) rotate(0deg)" }
        ],
        {
          duration: 650,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  }

  // ==========================================
  // ROTATING REMINDERS
  // ==========================================

  const reminders = [
    "Unclench your jaw.",
    "Let your shoulders drop.",
    "You can do one thing at a time.",
    "Take a sip of water.",
    "Rest your eyes for a moment.",
    "You are allowed to slow down.",
    "Notice where your feet are.",
    "A small break can be enough.",
    "You don't have to rush this moment.",
    "Let your hands rest for a little while."
  ];

  let reminderIndex = 0;

  function showReminder() {
    if (!reminderMessage) return;

    let nextIndex = Math.floor(
      Math.random() * reminders.length
    );

    if (nextIndex === reminderIndex) {
      nextIndex = (nextIndex + 1) % reminders.length;
    }

    reminderIndex = nextIndex;

    reminderMessage.animate(
      [
        {
          opacity: 0,
          transform: "translateY(6px)"
        },
        {
          opacity: 1,
          transform: "translateY(0)"
        }
      ],
      {
        duration: 400,
        easing: "ease-out"
      }
    );

    reminderMessage.textContent = reminders[reminderIndex];
  }

  if (newReminder) {
    newReminder.addEventListener("click", showReminder);
  }

  // Change reminder every 2.5 minutes.
  setInterval(showReminder, 150000);

  // ==========================================
  // DARK / LIGHT MODE
  // ==========================================

  function updateThemeButton(isDark) {
    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀" : "☾";
    }

    if (themeLabel) {
      themeLabel.textContent = isDark
        ? "Light mode"
        : "Night mode";
    }

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
      );
    }
  }

  const savedTheme = readStorage(
    "soft-space-theme",
    "light"
  );

  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const initialDark =
    savedTheme === "dark" ||
    (savedTheme === "system" && prefersDark);

  body.classList.toggle("dark-mode", initialDark);
  updateThemeButton(initialDark);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = body.classList.toggle("dark-mode");

      writeStorage(
        "soft-space-theme",
        isDark ? "dark" : "light"
      );

      updateThemeButton(isDark);
    });
  }

  // ==========================================
  // MODE SWITCHING
  // ==========================================

  function setMode(mode, shouldScroll = false) {
    if (!modeContent[mode]) return;

    currentMode = mode;
    isPaused = false;

    if (stage) {
      stage.setAttribute("data-mode", mode);
    }

    if (stageTitle) {
      stageTitle.textContent = modeContent[mode].title;
    }

    if (stageText) {
      stageText.textContent = modeContent[mode].text;
    }

    if (stageHint) {
      stageHint.textContent = modeContent[mode].hint;
    }

    $$(".mode-card").forEach((card) => {
      const isSelected = card.dataset.mode === mode;

      card.classList.toggle("selected", isSelected);

      card.setAttribute(
        "aria-pressed",
        String(isSelected)
      );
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
      $("#playground")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }

  $$(".mode-card").forEach((card) => {
    card.addEventListener("click", () => {
      setMode(card.dataset.mode, true);
    });
  });

  // ==========================================
  // CONTROL BUTTON HELPERS
  // ==========================================

  function createButton(
    text,
    className = "control-button",
    onClick
  ) {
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

  // ==========================================
  // GROUNDING MODE
  // ==========================================

  function renderGroundControls() {
    clearControls();

    if (!controls) return;

    controls.appendChild(
      createButton(
        "Shuffle the shapes ↗",
        "control-button primary",
        shuffleJellies
      )
    );

    controls.appendChild(
      createButton(
        "A little reset",
        "control-button",
        resetGrounding
      )
    );
  }

  function resetGrounding() {
    $$(".jelly").forEach((jelly) => {
      jelly.style.left = "";
      jelly.style.top = "";
      jelly.style.right = "";
      jelly.style.bottom = "";
      jelly.style.transform = "";
      jelly.style.animationPlayState = "";
      jelly.style.zIndex = "";
    });
  }

  function shuffleJellies() {
    if (!stage) return;

    const stageRect = stage.getBoundingClientRect();

    $$(".jelly").forEach((jelly, index) => {
      const maxX = Math.max(
        0,
        stageRect.width - jelly.offsetWidth - 24
      );

      const maxY = Math.max(
        0,
        stageRect.height - jelly.offsetHeight - 24
      );

      jelly.style.left =
        `${12 + Math.random() * maxX}px`;

      jelly.style.top =
        `${12 + Math.random() * maxY}px`;

      jelly.style.right = "auto";
      jelly.style.bottom = "auto";

      jelly.animate(
        [
          {
            transform: "translateY(12px) scale(.86) rotate(-7deg)",
            opacity: 0.65
          },
          {
            transform: "translateY(-5px) scale(1.04) rotate(4deg)",
            opacity: 1
          },
          {
            transform: "translateY(0) scale(1) rotate(0deg)",
            opacity: 1
          }
        ],
        {
          duration: 600 + index * 100,
          delay: index * 60,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  }

  // ==========================================
  // DRAGGABLE SHAPES
  // ==========================================

  $$(".jelly").forEach((jelly) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let moved = false;

    jelly.addEventListener("pointerdown", (event) => {
      if (currentMode !== "ground" || !stage) return;

      dragging = true;
      moved = false;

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
      jelly.style.zIndex = "8";

      jelly.style.animationPlayState = "paused";
    });

    jelly.addEventListener("pointermove", (event) => {
      if (!dragging || !stage) return;

      const stageRect = stage.getBoundingClientRect();

      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;

      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        moved = true;
      }

      let nextLeft = initialLeft + deltaX;
      let nextTop = initialTop + deltaY;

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

      if (moved) {
        jelly.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.04)" },
            { transform: "scale(1)" }
          ],
          {
            duration: 350,
            easing: "cubic-bezier(.2,.8,.2,1)"
          }
        );
      }
    }

    jelly.addEventListener("pointerup", releaseJelly);
    jelly.addEventListener("pointercancel", releaseJelly);

    jelly.addEventListener("click", () => {
      if (currentMode !== "ground" || moved) return;

      jelly.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.08) rotate(-3deg)" },
          { transform: "scale(.96) rotate(2deg)" },
          { transform: "scale(1) rotate(0deg)" }
        ],
        {
          duration: 500,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  });

  // ==========================================
  // PART 2 CONTINUES:
  // BREATHING RHYTHMS + FOCUS TIMER
  // ==========================================
    // ==========================================
  // BREATHING MODE — RHYTHM OPTIONS
  // ==========================================

  const breathCircle =
    $("#breathCircle") ||
    $(".breath-circle") ||
    $(".breathing-circle") ||
    $("#breathGuide");

  const breathLabel =
    $("#breathLabel") ||
    $("#breathText") ||
    $("#breathPhase") ||
    $(".breath-label") ||
    $(".breathing-label");

  const breathStatus =
    $("#breathStatus") ||
    $(".breath-status");

  const breathingOptions = [
    {
      name: "Soft",
      label: "Inhale 4 · Exhale 6",
      inhale: 4,
      hold: 0,
      exhale: 6
    },
    {
      name: "Balanced",
      label: "Inhale 4 · Exhale 4",
      inhale: 4,
      hold: 0,
      exhale: 4
    },
    {
      name: "Slow",
      label: "Inhale 5 · Exhale 5",
      inhale: 5,
      hold: 0,
      exhale: 5
    },
    {
      name: "4–7–8",
      label: "Inhale 4 · Hold 7 · Exhale 8",
      inhale: 4,
      hold: 7,
      exhale: 8
    }
  ];

  let selectedBreathing = 0;
  let breathingActive = false;
  let breathingTimeout = null;
  let breathingCycle = 0;
  let breathingCountInterval = null;
  let currentBreathScale = 1;

  function getBreathCircle() {
    return (
      $("#breathCircle") ||
      $(".breath-circle") ||
      $(".breathing-circle") ||
      $("#breathGuide")
    );
  }

  function getBreathLabel() {
    return (
      $("#breathLabel") ||
      $("#breathText") ||
      $("#breathPhase") ||
      $(".breath-label") ||
      $(".breathing-label")
    );
  }

  function updateBreathText(text, detail = "") {
    const phase = $("#breathPhase");
    const count = $("#breathCount");

    if (phase) {
      phase.textContent = text;
      phase.animate(
        [{ opacity: 0.35, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 350, easing: "ease-out" }
      );
    }

    if (count && detail) {
      count.textContent = detail;
    }

    if (breathStatus) breathStatus.textContent = text;
    if (stageHint) stageHint.textContent = text;
  }

  function startBreathCountdown(seconds) {
    const count = $("#breathCount");
    if (breathingCountInterval) clearInterval(breathingCountInterval);

    let remaining = seconds;
    if (count) count.textContent = String(remaining);

    breathingCountInterval = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (count) count.textContent = String(remaining);

      if (remaining <= 0) {
        clearInterval(breathingCountInterval);
        breathingCountInterval = null;
      }
    }, 1000);
  }

  function animateBreathCircle(scale, duration) {
    const circle = getBreathCircle();
    if (!circle) return;

    circle.getAnimations().forEach((animation) => animation.cancel());

    const fromScale = currentBreathScale;
    currentBreathScale = scale;

    circle.animate(
      [
        { transform: `scale(${fromScale})` },
        { transform: `scale(${scale})` }
      ],
      {
        duration: duration * 1000,
        easing: "cubic-bezier(.42, 0, .25, 1)",
        fill: "forwards"
      }
    );
  }

  function resetBreathCircle() {
    const circle = getBreathCircle();

    if (!circle) return;

    circle.getAnimations().forEach((animation) => {
      animation.cancel();
    });

    circle.style.transform = "scale(1)";
    circle.style.borderRadius = "50%";
    currentBreathScale = 1;
  }

  function runBreathingPhase(phase) {
    if (!breathingActive || currentMode !== "breathe") return;

    const rhythm = breathingOptions[selectedBreathing];
    if (stage) {
      stage.dataset.breathPhase = phase;
    }

    if (phase === "inhale") {
      breathingCycle++;

      updateBreathText("Breathe in", String(rhythm.inhale));
      startBreathCountdown(rhythm.inhale);

      animateBreathCircle(1.24, rhythm.inhale);

      breathingTimeout = setTimeout(() => {
        if (rhythm.hold > 0) {
          runBreathingPhase("hold");
        } else {
          runBreathingPhase("exhale");
        }
      }, rhythm.inhale * 1000);

      return;
    }

    if (phase === "hold") {
      updateBreathText("Hold gently", String(rhythm.hold));
      startBreathCountdown(rhythm.hold);

      breathingTimeout = setTimeout(() => {
        runBreathingPhase("exhale");
      }, rhythm.hold * 1000);

      return;
    }

    if (phase === "exhale") {
      updateBreathText("Breathe out", String(rhythm.exhale));
      startBreathCountdown(rhythm.exhale);

      animateBreathCircle(0.82, rhythm.exhale);

      breathingTimeout = setTimeout(() => {
        runBreathingPhase("inhale");
      }, rhythm.exhale * 1000);
    }
  }

  function startBreathing() {
    stopBreathing();

    breathingActive = true;
    breathingCycle = 0;

    const circle = getBreathCircle();

    if (circle) {
      circle.style.transformOrigin = "center center";
      circle.style.willChange = "transform";
    }

    runBreathingPhase("inhale");
    updateBreathingButton();
  }

  function pauseBreathing() {
    breathingActive = false;

    if (breathingTimeout) {
      clearTimeout(breathingTimeout);
      breathingTimeout = null;
    }
    if (breathingCountInterval) {
      clearInterval(breathingCountInterval);
      breathingCountInterval = null;
    }

    const circle = getBreathCircle();

    if (circle) {
      circle.getAnimations().forEach((animation) => {
        animation.pause();
      });
    }

    updateBreathText("Take a moment");

    updateBreathingButton();
  }

  function stopBreathing() {
    breathingActive = false;

    if (breathingTimeout) {
      clearTimeout(breathingTimeout);
      breathingTimeout = null;
    }
    if (breathingCountInterval) {
      clearInterval(breathingCountInterval);
      breathingCountInterval = null;
    }

    resetBreathCircle();
  }

  function updateBreathingButton() {
    const button =
      $("#breathingToggle") ||
      $("#pauseBreathing") ||
      $("#pauseButton");

    if (!button) return;

    button.textContent = breathingActive
      ? "Pause breathing"
      : "Resume breathing";

    button.setAttribute(
      "aria-pressed",
      String(breathingActive)
    );
  }

  function renderBreathingControls() {
    clearControls();

    if (!controls) return;

    const rhythmGroup = document.createElement("div");
    rhythmGroup.className = "breathing-options";

    const rhythmTitle = document.createElement("p");
    rhythmTitle.className = "control-label";
    rhythmTitle.textContent = "Choose your rhythm";

    rhythmGroup.appendChild(rhythmTitle);

    breathingOptions.forEach((rhythm, index) => {
      const button = createButton(
        rhythm.name,
        "control-button rhythm-option",
        () => {
          selectedBreathing = index;

          $$(".rhythm-option", rhythmGroup).forEach(
            (option, optionIndex) => {
              const selected = optionIndex === index;

              option.classList.toggle("selected", selected);
              option.setAttribute(
                "aria-pressed",
                String(selected)
              );
            }
          );

          if (breathingActive) {
            startBreathing();
          }

          const description =
            $("#breathingDescription") ||
            $("#breathingRhythm") ||
            $(".breathing-description");

          if (description) {
            description.textContent = rhythm.label;
          }
        }
      );

      if (index === selectedBreathing) {
        button.classList.add("selected");
      }

      button.setAttribute(
        "aria-pressed",
        String(index === selectedBreathing)
      );

      rhythmGroup.appendChild(button);
    });

    controls.appendChild(rhythmGroup);

    const pauseBreathButton = createButton(
      breathingActive ? "Pause breathing" : "Resume breathing",
      "control-button",
      () => {
        if (breathingActive) {
          pauseBreathing();
        } else {
          startBreathing();
        }
      }
    );

    pauseBreathButton.id = "breathingToggle";
    controls.appendChild(pauseBreathButton);

    updateBreathingButton();
  }

  // ==========================================
  // FOCUS TIMER
  // ==========================================

  const timerDisplay =
    $("#timerDisplay") ||
    $("#focusTimer") ||
    $("#timerText") ||
    $(".timer-display");

  const timerProgress =
    $("#timerProgress") ||
    $(".timer-progress") ||
    $("#focusProgress");

  const timerMessage =
    $("#timerMessage") ||
    $(".timer-message");

  let timerDuration = 25 * 60;
  let timerRemaining = timerDuration;
  let timerInterval = null;
  let timerRunning = false;
  let timerEndTime = null;

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    const minutes = Math.floor(safeSeconds / 60);
    const remainder = safeSeconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainder).padStart(2, "0")
    );
  }

  function updateTimerDisplay() {
    if (timerDisplay) {
      timerDisplay.textContent = formatTime(timerRemaining);
    }

    const minutesText = Math.ceil(timerRemaining / 60);

    if (timerMessage && !timerRunning) {
      timerMessage.textContent =
        timerRemaining === 0
          ? "You made it through. Take a little rest."
          : `${minutesText} minute${minutesText === 1 ? "" : "s"} to yourself`;
    }
  }

  function updateTimerRing() {
    if (!timerProgress) return;

    const radius =
      Number(timerProgress.getAttribute("r")) || 108;

    const circumference = 2 * Math.PI * radius;

    const progress =
      timerDuration > 0
        ? timerRemaining / timerDuration
        : 0;

    timerProgress.style.strokeDasharray = `${circumference} ${circumference}`;
    timerProgress.style.strokeDashoffset = `${circumference * (1 - progress)}`;
    timerProgress.style.transformOrigin = "center";
  }

  function stopTimer() {
    timerRunning = false;

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    timerEndTime = null;

    updateTimerDisplay();
    updateTimerRing();
  }

  function pauseTimer() {
    if (!timerRunning) return;

    if (timerEndTime) {
      timerRemaining = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
      );
    }

    stopTimer();
  }

  function resetTimer() {
    stopTimer();

    timerRemaining = timerDuration;

    updateTimerDisplay();
    updateTimerRing();

    if (timerMessage) {
      timerMessage.textContent =
        "You can begin whenever you're ready.";
    }
  }

  function playCompletionChime() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      const chimeContext = new AudioContextClass();
      if (chimeContext.state === "suspended") chimeContext.resume();

      const notes = [
        { frequency: 659.25, start: 0, duration: 0.65 },
        { frequency: 783.99, start: 0.22, duration: 0.75 },
        { frequency: 987.77, start: 0.46, duration: 0.95 }
      ];

      notes.forEach((note) => {
        const oscillator = chimeContext.createOscillator();
        const gain = chimeContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = note.frequency;
        gain.gain.setValueAtTime(0, chimeContext.currentTime + note.start);
        gain.gain.linearRampToValueAtTime(0.12, chimeContext.currentTime + note.start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, chimeContext.currentTime + note.start + note.duration);
        oscillator.connect(gain);
        gain.connect(chimeContext.destination);
        oscillator.start(chimeContext.currentTime + note.start);
        oscillator.stop(chimeContext.currentTime + note.start + note.duration + 0.05);
      });

      setTimeout(() => chimeContext.close().catch(() => {}), 2200);
    } catch (error) {
      // The timer still completes if audio is unavailable or blocked.
    }
  }

  function finishTimer() {
    stopTimer();

    timerRemaining = 0;
    playCompletionChime();

    updateTimerDisplay();
    updateTimerRing();

    if (timerMessage) {
      timerMessage.textContent =
        "A little focus, completed. Take a breath.";
    }

    const finishText =
      $("#timerFinishMessage") ||
      $("#focusFinishMessage");

    if (finishText) {
      finishText.textContent = "You did enough for now.";
    }

    const finishAnimation = $("#focusGuide");

    if (finishAnimation) {
      finishAnimation.animate(
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(1.08)", opacity: 0.7 },
          { transform: "scale(1)", opacity: 1 }
        ],
        {
          duration: 900,
          easing: "ease-out"
        }
      );
    }
  }

  function startTimer() {
    if (timerRunning) return;

    if (timerRemaining <= 0) {
      timerRemaining = timerDuration;
    }

    timerRunning = true;
    timerEndTime = Date.now() + timerRemaining * 1000;

    if (timerMessage) {
      timerMessage.textContent =
        "One thing at a time. You can pause whenever you need.";
    }

    timerInterval = setInterval(() => {
      timerRemaining = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
      );

      updateTimerDisplay();
      updateTimerRing();

      if (timerRemaining <= 0) {
        finishTimer();
      }
    }, 250);

    renderFocusControls();
  }

  function setTimerDuration(minutes) {
    const parsed = Number(minutes);

    if (
      !Number.isFinite(parsed) ||
      parsed < 1 ||
      parsed > 180
    ) {
      return;
    }

    stopTimer();

    timerDuration = Math.round(parsed * 60);
    timerRemaining = timerDuration;

    updateTimerDisplay();
    updateTimerRing();

    renderFocusControls();
  }

  function renderFocusControls() {
    clearControls();

    if (!controls) return;

    const presets = [5, 10, 15, 25];

    const presetGroup = document.createElement("div");
    presetGroup.className = "timer-presets";

    presets.forEach((minutes) => {
      const button = createButton(
        `${minutes} min`,
        "control-button timer-preset",
        () => setTimerDuration(minutes)
      );

      if (timerDuration === minutes * 60) {
        button.classList.add("selected");
      }

      presetGroup.appendChild(button);
    });

    controls.appendChild(presetGroup);

    const customGroup = document.createElement("div");
    customGroup.className = "timer-custom";

    const customLabel = document.createElement("label");
    customLabel.textContent = "Custom minutes";
    customLabel.setAttribute("for", "customTimerMinutes");

    const customInput = document.createElement("input");
    customInput.type = "number";
    customInput.id = "customTimerMinutes";
    customInput.min = "1";
    customInput.max = "180";
    customInput.value = String(
      Math.round(timerDuration / 60)
    );

    customInput.className = "timer-input";

    const setCustomButton = createButton(
      "Set",
      "control-button",
      () => setTimerDuration(customInput.value)
    );

    customGroup.appendChild(customLabel);
    customGroup.appendChild(customInput);
    customGroup.appendChild(setCustomButton);

    controls.appendChild(customGroup);

    const actionGroup = document.createElement("div");
    actionGroup.className = "timer-actions";

    const startButton = createButton(
      timerRunning ? "Pause focus" : "Start focus",
      "control-button primary",
      () => {
        if (timerRunning) {
          pauseTimer();
          renderFocusControls();
        } else {
          startTimer();
        }
      }
    );

    startButton.id = "focusStartButton";

    const resetButton = createButton(
      "Reset",
      "control-button",
      resetTimer
    );

    actionGroup.appendChild(startButton);
    actionGroup.appendChild(resetButton);

    controls.appendChild(actionGroup);
  }

  // ==========================================
  // PART 3 CONTINUES:
  // AMBIENCE + WHITE NOISE + RESET + INIT
  // ==========================================
    // ==========================================
  // AMBIENCE — WHITE NOISE
  // ==========================================

  let audioContext = null;
  let noiseSource = null;
  let noiseFilter = null;
  let noiseGain = null;

  let ambiencePlaying = false;
  let selectedAmbience = "rain";

  const ambienceTypes = {
    rain: {
      label: "Rain",
      frequency: 850,
      filterType: "lowpass"
    },

    waves: {
      label: "Ocean waves",
      frequency: 420,
      filterType: "lowpass"
    },

    forest: {
      label: "Forest",
      frequency: 1800,
      filterType: "bandpass"
    },

    white: {
      label: "White noise",
      frequency: 4000,
      filterType: "highpass"
    }
  };

  function updateAmbienceButton() {
    if (ambienceIcon) {
      ambienceIcon.textContent = ambiencePlaying
        ? "Ⅱ"
        : "▶";
    }

    if (ambienceLabel) {
      ambienceLabel.textContent = ambiencePlaying
        ? "Pause sound"
        : "Play sound";
    }

    if (ambienceToggle) {
      ambienceToggle.setAttribute(
        "aria-pressed",
        String(ambiencePlaying)
      );
    }
  }

  function getAudioContext() {
    if (audioContext) return audioContext;

    const AudioContextClass =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioContextClass) {
      if (ambienceLabel) {
        ambienceLabel.textContent =
          "Audio not supported";
      }

      return null;
    }

    audioContext = new AudioContextClass();

    noiseGain = audioContext.createGain();
    noiseFilter = audioContext.createBiquadFilter();

    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 850;

    noiseGain.gain.value = 0;

    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    return audioContext;
  }

  function createNoiseSource() {
    if (!audioContext || !noiseFilter) return;

    const bufferSize = audioContext.sampleRate * 3;

    const noiseBuffer = audioContext.createBuffer(
      1,
      bufferSize,
      audioContext.sampleRate
    );

    const channelData = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }

    noiseSource = audioContext.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    noiseSource.connect(noiseFilter);
    noiseSource.start();
  }

  function updateAmbienceSound() {
    if (!audioContext || !noiseFilter) return;

    const ambience = ambienceTypes[selectedAmbience];

    if (!ambience) return;

    noiseFilter.type = ambience.filterType;
    noiseFilter.frequency.setTargetAtTime(
      ambience.frequency,
      audioContext.currentTime,
      0.3
    );
  }

  function getAmbienceVolume() {
    if (!ambienceVolume) return 0.25;

    const value = Number(ambienceVolume.value);

    if (!Number.isFinite(value)) return 0.25;

    // Supports either 0–1 or 0–100 slider values.
    return value > 1 ? value / 100 : value;
  }

  function playAmbience() {
    const context = getAudioContext();

    if (!context || !noiseGain) return;

    if (context.state === "suspended") {
      context.resume();
    }

    if (!noiseSource) {
      createNoiseSource();
    }

    updateAmbienceSound();

    const volume = getAmbienceVolume();

    noiseGain.gain.cancelScheduledValues(
      context.currentTime
    );

    noiseGain.gain.setTargetAtTime(
      volume * 0.22,
      context.currentTime,
      0.25
    );

    ambiencePlaying = true;
    if (soundVisualizer) soundVisualizer.classList.add("is-playing");

    updateAmbienceButton();
  }

  function pauseAmbience() {
    if (audioContext && noiseGain) {
      noiseGain.gain.cancelScheduledValues(
        audioContext.currentTime
      );

      noiseGain.gain.setTargetAtTime(
        0,
        audioContext.currentTime,
        0.2
      );
    }

    ambiencePlaying = false;
    if (soundVisualizer) soundVisualizer.classList.remove("is-playing");

    updateAmbienceButton();
  }

  function toggleAmbience() {
    if (ambiencePlaying) {
      pauseAmbience();
    } else {
      playAmbience();
    }
  }

  if (ambienceToggle) {
    ambienceToggle.addEventListener(
      "click",
      toggleAmbience
    );
  }

  if (ambienceSelect) {
    ambienceSelect.addEventListener("change", () => {
      selectedAmbience = ambienceSelect.value;

      // Match the available select option values.
      if (!ambienceTypes[selectedAmbience]) {
        selectedAmbience = "rain";
      }

      updateAmbienceSound();

      if (ambiencePlaying) {
        playAmbience();
      }
    });

    if (ambienceTypes[ambienceSelect.value]) {
      selectedAmbience = ambienceSelect.value;
    }
  }

  if (ambienceVolume) {
    ambienceVolume.addEventListener("input", () => {
      if (!audioContext || !noiseGain) return;

      const volume = getAmbienceVolume();

      noiseGain.gain.setTargetAtTime(
        ambiencePlaying ? volume * 0.22 : 0,
        audioContext.currentTime,
        0.1
      );
    });
  }

  updateAmbienceButton();

  // ==========================================
  // PAUSE / LITTLE HEART MESSAGE
  // ==========================================

  const pauseMessages = [
    "You can pause without earning it.",
    "Let this moment be enough.",
    "Nothing needs to happen right now.",
    "Take a breath. You're still here.",
    "A small pause is still a pause.",
    "You don't have to do everything today.",
    "Rest is part of the process."
  ];

  let pauseMessageIndex = -1;

  function showPauseMessage() {
    if (!pauseMessage) return;

    pauseMessageIndex =
      (pauseMessageIndex + 1) % pauseMessages.length;

    pauseMessage.textContent =
      pauseMessages[pauseMessageIndex];

    pauseMessage.animate(
      [
        {
          opacity: 0,
          transform: "translateY(8px)"
        },
        {
          opacity: 1,
          transform: "translateY(0)"
        }
      ],
      {
        duration: 500,
        easing: "ease-out"
      }
    );
  }

  if (pauseHeart) {
    pauseHeart.addEventListener("click", () => {
      showPauseMessage();

      pauseHeart.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.22)" },
          { transform: "scale(0.96)" },
          { transform: "scale(1)" }
        ],
        {
          duration: 550,
          easing: "cubic-bezier(.2,.8,.2,1)"
        }
      );
    });
  }

  // ==========================================
  // GENERAL PAUSE BUTTON
  // ==========================================

  function updatePauseButton() {
    if (!pauseButton) return;

    if (currentMode === "breathe") {
      pauseButton.textContent = breathingActive
        ? "Pause breathing"
        : "Resume breathing";

      return;
    }

    if (currentMode === "focus") {
      pauseButton.textContent = timerRunning
        ? "Pause focus"
        : "Resume focus";

      return;
    }

    pauseButton.textContent = isPaused
      ? "Resume space"
      : "Pause space";
  }

  if (pauseButton) {
    pauseButton.addEventListener("click", () => {
      if (currentMode === "breathe") {
        if (breathingActive) {
          pauseBreathing();
        } else {
          startBreathing();
        }

        updatePauseButton();
        return;
      }

      if (currentMode === "focus") {
        if (timerRunning) {
          pauseTimer();
        } else {
          startTimer();
        }

        renderFocusControls();
        updatePauseButton();
        return;
      }

      isPaused = !isPaused;

      $$(".jelly").forEach((jelly) => {
        jelly.style.animationPlayState =
          isPaused ? "paused" : "running";
      });

      if (stage) {
        stage.classList.toggle("paused", isPaused);
      }

      updatePauseButton();
    });
  }

  // ==========================================
  // RESET SPACE
  // ==========================================

  function resetSpaceToDefault() {
    stopBreathing();
    stopTimer();

    timerRemaining = timerDuration;

    resetGrounding();

    isPaused = false;

    if (stage) {
      stage.classList.remove("paused");
    }

    $$(".jelly").forEach((jelly) => {
      jelly.style.animationPlayState = "running";
    });

    if (pauseMessage) {
      pauseMessage.textContent =
        "A little space to breathe.";
    }

    setMode("ground");

    updateTimerDisplay();
    updateTimerRing();
    updatePauseButton();
  }

  if (resetSpace) {
    resetSpace.addEventListener(
      "click",
      resetSpaceToDefault
    );
  }

  // ==========================================
  // ESCAPE KEY — CLOSE MOBILE MENU
  // ==========================================

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  // ==========================================
  // INITIALIZE
  // ==========================================

  function initializeSoftSpace() {
    updateAmbienceButton();
    updateTimerDisplay();
    updateTimerRing();

    renderGroundControls();

    setMode("ground");

    updatePauseButton();

    if (reminderMessage) {
      reminderMessage.textContent =
        reminders[reminderIndex];
    }

    // Keep the stage animations ready.
    if (stage) {
      stage.classList.add("ready");
    }
  }

  initializeSoftSpace();

  // ==========================================
  // END OF SOFT SPACE SCRIPT
  // ==========================================
});
