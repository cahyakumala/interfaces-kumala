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
  const kindnessButton = $("#kindnessButton");
  const thoughtRefresh = $("#thoughtRefresh");
  const thoughtQuote = $(".thought-content blockquote");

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
        // "My space" always opens the usable Grounding studio,
        // even if the visitor was previously in breathing or focus mode.
        if (targetId === "playground") {
          setMode("ground");
        }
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
  // SENSORY PLAYGROUND — FOUR REAL TOOLS
  // ==========================================

  const sensoryTools = {
    garden: { label: "Zen garden", hint: "Drag through the sand. Place and move stones." },
    bubbles: { label: "Bubble wrap", hint: "Pop each bubble. Swipe across a whole row." },
    stress: { label: "Stress ball", hint: "Press and hold to squeeze. Drag and release to toss." },
    cradle: { label: "Newton's cradle", hint: "Pull a ball back, then release the motion." }
  };
  let activeSensoryTool = "garden";
  let sensoryCanvas = null;
  let sensoryContext = null;
  let sensoryFrame = 0;
  let sensoryWidth = 0;
  let sensoryHeight = 0;
  let sensoryPointer = null;
  let gardenStrokes = [];
  let gardenStones = [{x:.25,y:.53,r:23},{x:.68,y:.42,r:29},{x:.55,y:.72,r:17}];
  let bubblePops = new Set();
  let stress = { x:.5, y:.52, scale:1, vx:0, vy:0, held:false, lastX:0, lastY:0 };
  let cradle = { angles:[0,0,0,0,0], velocities:[0,0,0,0,0], impacts:0, dragging:-1 };

  function setupSensoryCanvas() {
    if (!stage || sensoryCanvas) return;
    sensoryCanvas = document.createElement("canvas");
    sensoryCanvas.className = "sensory-canvas";
    sensoryCanvas.id = "sensoryCanvas";
    sensoryCanvas.setAttribute("aria-label", "Interactive sensory playground. Use pointer or touch to interact.");
    sensoryCanvas.setAttribute("role", "img");
    stage.appendChild(sensoryCanvas);
    sensoryContext = sensoryCanvas.getContext("2d");
    resizeSensoryCanvas();
    if ("ResizeObserver" in window) {
      new ResizeObserver(resizeSensoryCanvas).observe(stage);
    } else {
      window.addEventListener("resize", resizeSensoryCanvas);
    }
    sensoryCanvas.addEventListener("pointerdown", sensoryPointerDown);
    sensoryCanvas.addEventListener("pointermove", sensoryPointerMove);
    sensoryCanvas.addEventListener("pointerup", sensoryPointerUp);
    sensoryCanvas.addEventListener("pointercancel", sensoryPointerUp);
    sensoryCanvas.addEventListener("pointerleave", (event) => {
      if (sensoryPointer && event.pointerType === "mouse") sensoryPointerUp(event);
    });
    drawSensoryScene();
  }

  function resizeSensoryCanvas() {
    if (!sensoryCanvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    sensoryWidth = rect.width;
    sensoryHeight = rect.height;
    sensoryCanvas.width = Math.round(rect.width * ratio);
    sensoryCanvas.height = Math.round(rect.height * ratio);
    sensoryCanvas.style.width = rect.width + "px";
    sensoryCanvas.style.height = rect.height + "px";
    sensoryContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawSensoryScene();
  }

  function pointerPosition(event) {
    const rect = sensoryCanvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function sensoryPointerDown(event) {
    if (currentMode !== "ground" || isPaused) return;
    event.preventDefault();
    sensoryCanvas.setPointerCapture(event.pointerId);
    const p = pointerPosition(event);
    sensoryPointer = { ...p, lastX:p.x, lastY:p.y, id:event.pointerId };

    if (activeSensoryTool === "garden") {
      const stoneIndex = gardenStones.findIndex(stone => Math.hypot(p.x-stone.x*sensoryWidth,p.y-stone.y*sensoryHeight) < stone.r+12);
      if (stoneIndex >= 0) sensoryPointer.stoneIndex = stoneIndex;
      else gardenStrokes.push([{x:p.x,y:p.y}]);
    } else if (activeSensoryTool === "bubbles") {
      popBubbleAt(p.x,p.y);
    } else if (activeSensoryTool === "stress") {
      stress.held = true;
      stress.lastX = p.x; stress.lastY = p.y;
      stress.scale = .82;
      stress.vx = 0; stress.vy = 0;
      playSoftTick(180, .025);
    } else if (activeSensoryTool === "cradle") {
      const index = nearestCradleBall(p.x,p.y);
      cradle.dragging = index;
      if (index >= 0) cradle.angles[index] = Math.max(-.75, Math.min(.75,(p.x - sensoryWidth/2) / 150));
    }
    drawSensoryScene();
  }

  function sensoryPointerMove(event) {
    if (!sensoryPointer || sensoryPointer.id !== event.pointerId) return;
    const p = pointerPosition(event);
    if (activeSensoryTool === "garden") {
      if (sensoryPointer.stoneIndex !== undefined) {
        const stone = gardenStones[sensoryPointer.stoneIndex];
        stone.x = Math.max(.08,Math.min(.92,p.x/sensoryWidth));
        stone.y = Math.max(.16,Math.min(.84,p.y/sensoryHeight));
      } else {
        const stroke = gardenStrokes[gardenStrokes.length-1];
        stroke.push({x:p.x,y:p.y});
        if (stroke.length > 240) stroke.shift();
      }
    } else if (activeSensoryTool === "bubbles") {
      popBubbleAt(p.x,p.y);
    } else if (activeSensoryTool === "stress" && stress.held) {
      stress.x = p.x/sensoryWidth;
      stress.y = p.y/sensoryHeight;
      stress.vx = (p.x-sensoryPointer.lastX)*.08;
      stress.vy = (p.y-sensoryPointer.lastY)*.08;
      stress.scale = Math.max(.68, .9 - Math.min(18,Math.hypot(stress.vx,stress.vy))*.008);
    } else if (activeSensoryTool === "cradle" && cradle.dragging >= 0) {
      const index = cradle.dragging;
      cradle.angles[index] = Math.max(-.85,Math.min(.85,(p.x - (sensoryWidth/2 + (index-2)*43))/150));
    }
    sensoryPointer.lastX = p.x; sensoryPointer.lastY = p.y;
    drawSensoryScene();
  }

  function sensoryPointerUp(event) {
    if (!sensoryPointer) return;
    if (activeSensoryTool === "stress") {
      stress.held = false;
      stress.vx *= 1.9;
      stress.vy *= 1.9;
      playSoftTick(260, .035);
    }
    if (activeSensoryTool === "cradle" && cradle.dragging >= 0) {
      const i = cradle.dragging;
      cradle.velocities[i] = -cradle.angles[i] * 2.8;
      cradle.impacts++;
    }
    cradle.dragging = -1;
    sensoryPointer = null;
    drawSensoryScene();
  }

  function popBubbleAt(x,y) {
    const cols = 11, rows = 6;
    const gapX = sensoryWidth/(cols+1), gapY = (sensoryHeight-120)/(rows+1);
    const col = Math.round(x/gapX)-1;
    const row = Math.round((y-58)/gapY)-1;
    if (col<0 || col>=cols || row<0 || row>=rows) return;
    const key = row*cols+col;
    if (!bubblePops.has(key)) {
      bubblePops.add(key);
      playSoftTick(420 + (key%5)*65, .018);
    }
  }

  function nearestCradleBall(x,y) {
    let best=-1, distance=Infinity;
    for(let i=0;i<5;i++){
      const bx=sensoryWidth/2+(i-2)*43+Math.sin(cradle.angles[i])*145;
      const by=105+Math.cos(cradle.angles[i])*145;
      const d=Math.hypot(x-bx,y-by);
      if(d<distance && d<42){distance=d;best=i;}
    }
    return best;
  }

  let sensoryAudio = null;
  function playSoftTick(frequency=440, volume=.02) {
    try {
      const AudioClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioClass) return;
      sensoryAudio ||= new AudioClass();
      if(sensoryAudio.state==="suspended") sensoryAudio.resume();
      const osc=sensoryAudio.createOscillator(), gain=sensoryAudio.createGain();
      osc.type="sine"; osc.frequency.setValueAtTime(frequency,sensoryAudio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(90,frequency*.65),sensoryAudio.currentTime+.11);
      gain.gain.setValueAtTime(volume,sensoryAudio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,sensoryAudio.currentTime+.13);
      osc.connect(gain);gain.connect(sensoryAudio.destination);
      osc.start();osc.stop(sensoryAudio.currentTime+.14);
    }catch(error){}
  }

  function drawSensoryScene() {
    if (!sensoryContext || !sensoryCanvas) return;
    const ctx=sensoryContext,w=sensoryWidth,h=sensoryHeight;
    ctx.clearRect(0,0,w,h);
    if(activeSensoryTool==="garden") drawZenGarden(ctx,w,h);
    if(activeSensoryTool==="bubbles") drawBubbleWrap(ctx,w,h);
    if(activeSensoryTool==="stress") drawStressBall(ctx,w,h);
    if(activeSensoryTool==="cradle") drawNewtonCradle(ctx,w,h);
  }

  function drawZenGarden(ctx,w,h) {
    const bg=ctx.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,"#f2e4d5");bg.addColorStop(.55,"#eadacb");bg.addColorStop(1,"#e1d5c9");
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    for(let y=22;y<h;y+=16){
      ctx.beginPath();ctx.strokeStyle="rgba(151,123,101,.12)";ctx.lineWidth=1;
      ctx.moveTo(0,y);
      for(let x=0;x<=w;x+=12) ctx.lineTo(x,y+Math.sin(x*.018+y*.027)*2);
      ctx.stroke();
    }
    gardenStrokes.forEach(stroke=>{
      if(stroke.length<2)return;
      ctx.beginPath();ctx.moveTo(stroke[0].x,stroke[0].y);
      stroke.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));
      ctx.strokeStyle="rgba(126,99,81,.52)";ctx.lineWidth=3;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
      ctx.beginPath();ctx.moveTo(stroke[0].x,stroke[0].y+5);
      stroke.slice(1).forEach(p=>ctx.lineTo(p.x,p.y+5));
      ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1;ctx.stroke();
    });
    gardenStones.forEach((stone,i)=>{
      const x=stone.x*w,y=stone.y*h;
      ctx.save();ctx.translate(x,y);ctx.rotate(i*.3);
      ctx.shadowColor="rgba(76,61,51,.25)";ctx.shadowBlur=18;ctx.shadowOffsetY=8;
      const g=ctx.createLinearGradient(-stone.r,-stone.r,stone.r,stone.r);
      g.addColorStop(0,"#a9a6a0");g.addColorStop(.5,"#777a78");g.addColorStop(1,"#555c5b");
      ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,stone.r*1.25,stone.r*.83,0,0,Math.PI*2);ctx.fill();
      ctx.shadowColor="transparent";ctx.fillStyle="rgba(255,255,255,.28)";
      ctx.beginPath();ctx.ellipse(-stone.r*.25,-stone.r*.28,stone.r*.35,stone.r*.13,-.3,0,Math.PI*2);ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle="rgba(84,68,58,.55)";ctx.font="600 10px 'DM Sans',sans-serif";ctx.letterSpacing="3px";ctx.fillText("DRAG TO RAKE  ·  MOVE THE STONES",26,h-26);
  }

  function drawBubbleWrap(ctx,w,h) {
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#e8e0f2");bg.addColorStop(1,"#f6e5df");
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const cols=11,rows=6,gapX=w/(cols+1),gapY=(h-120)/(rows+1);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const key=r*cols+c,x=(c+1)*gapX,y=58+(r+1)*gapY, popped=bubblePops.has(key);
      ctx.save();ctx.translate(x,y);
      if(popped){
        ctx.fillStyle="rgba(147,126,169,.12)";ctx.beginPath();ctx.ellipse(0,3,14,7,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="rgba(147,126,169,.25)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();
      }else{
        const g=ctx.createRadialGradient(-5,-6,2,0,0,19);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.45,"rgba(255,255,255,.65)");g.addColorStop(1,"rgba(175,151,202,.38)");
        ctx.fillStyle=g;ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle="rgba(94,77,112,.58)";ctx.font="600 10px 'DM Sans',sans-serif";ctx.letterSpacing="3px";ctx.fillText(`${bubblePops.size} / 66 POPPED`,26,h-26);
  }

  function drawStressBall(ctx,w,h) {
    const bg=ctx.createRadialGradient(w*.5,h*.45,30,w*.5,h*.5,Math.max(w,h)*.7);
    bg.addColorStop(0,"#f7e8df");bg.addColorStop(1,"#dcd6eb");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const x=stress.x*w,y=stress.y*h,r=Math.min(130,w*.19)*stress.scale;
    ctx.save();ctx.translate(x,y);ctx.scale(1,stress.scale*.94);
    ctx.shadowColor="rgba(100,76,120,.22)";ctx.shadowBlur=42;ctx.shadowOffsetY=22;
    const g=ctx.createRadialGradient(-r*.38,-r*.48,r*.06,0,0,r*1.25);
    g.addColorStop(0,"#fff8f3");g.addColorStop(.35,"#e9c4d7");g.addColorStop(.75,"#b9a4d2");g.addColorStop(1,"#8875a8");
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r,r*.88,stress.held?-.12:0,0,Math.PI*2);ctx.fill();
    ctx.shadowColor="transparent";ctx.strokeStyle="rgba(255,255,255,.45)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(-r*.22,-r*.3,r*.36,r*.12,-.4,0,Math.PI*2);ctx.stroke();
    ctx.restore();
    ctx.fillStyle="rgba(90,73,109,.62)";ctx.font="600 10px 'DM Sans',sans-serif";ctx.letterSpacing="3px";ctx.textAlign="center";ctx.fillText(stress.held?"SQUEEZE...":"PRESS  /  HOLD  /  LET GO",w/2,h-28);ctx.textAlign="left";
  }

  function drawNewtonCradle(ctx,w,h) {
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,"#eee7f1");bg.addColorStop(1,"#e6e2df");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const cx=w/2,top=90,spacing=Math.min(48,w/8),length=Math.min(170,h*.38);
    ctx.strokeStyle="rgba(91,78,101,.28)";ctx.lineWidth=5;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(cx-spacing*3,top);ctx.lineTo(cx+spacing*3,top);ctx.stroke();
    for(let i=0;i<5;i++){
      const angle=cradle.angles[i],x=cx+(i-2)*spacing+Math.sin(angle)*length,y=top+Math.cos(angle)*length;
      ctx.strokeStyle="rgba(95,84,103,.42)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+(i-2)*spacing,top);ctx.lineTo(x,y);ctx.stroke();
      const g=ctx.createLinearGradient(x-18,y-18,x+18,y+18);g.addColorStop(0,"#fff");g.addColorStop(.3,"#c8c6c8");g.addColorStop(.7,"#7f8289");g.addColorStop(1,"#454a53");
      ctx.fillStyle=g;ctx.shadowColor="rgba(64,58,69,.2)";ctx.shadowBlur=13;ctx.shadowOffsetY=7;ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.fill();ctx.shadowColor="transparent";
      ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x-5,y-6,5,Math.PI,Math.PI*1.7);ctx.stroke();
    }
    ctx.fillStyle="rgba(83,72,94,.55)";ctx.font="600 10px 'DM Sans',sans-serif";ctx.letterSpacing="3px";ctx.textAlign="center";ctx.fillText(`${cradle.impacts} RELEASES`,w/2,h-28);ctx.textAlign="left";
  }

  function animateSensory() {
    if(currentMode==="ground" && !isPaused){
      if(activeSensoryTool==="stress" && !stress.held){
        stress.x += stress.vx/sensoryWidth;stress.y += stress.vy/sensoryHeight;
        stress.vx *= .91;stress.vy *= .91;
        if(stress.x<.2||stress.x>.8)stress.vx*=-.72;
        if(stress.y<.2||stress.y>.8)stress.vy*=-.72;
        stress.x=Math.max(.2,Math.min(.8,stress.x));stress.y=Math.max(.2,Math.min(.8,stress.y));
        stress.scale += (1-stress.scale)*.12;
      }
      if(activeSensoryTool==="cradle" && cradle.dragging<0){
        for(let i=0;i<5;i++){
          cradle.velocities[i] += -cradle.angles[i]*.018;
          cradle.velocities[i] *= .992;
          cradle.angles[i] += cradle.velocities[i];
          if(Math.abs(cradle.angles[i])<.002 && Math.abs(cradle.velocities[i])<.002){cradle.angles[i]=0;cradle.velocities[i]=0;}
        }
      }
      drawSensoryScene();
    }
    sensoryFrame=requestAnimationFrame(animateSensory);
  }

  function selectSensoryTool(tool) {
    if(!sensoryTools[tool])return;
    activeSensoryTool=tool;
    if(stage)stage.dataset.toy=tool;
    if(stageHint)stageHint.textContent=sensoryTools[tool].hint;
    controls?.querySelectorAll(".sensory-tool-button").forEach(button=>{
      const active=button.dataset.toy===tool;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    renderSensoryControls();
    drawSensoryScene();
  }

  function renderSensoryControls() {
    clearControls();
    if(!controls)return;
    const tabs=document.createElement("div");tabs.className="sensory-tool-tabs";tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Choose a sensory activity");
    Object.entries(sensoryTools).forEach(([key,tool])=>{
      const button=createButton(tool.label,"sensory-tool-button"+(key===activeSensoryTool?" active":""),()=>selectSensoryTool(key));
      button.dataset.toy=key;button.setAttribute("aria-pressed",String(key===activeSensoryTool));tabs.appendChild(button);
    });
    controls.appendChild(tabs);
    const actions=document.createElement("div");actions.className="sensory-actions";
    if(activeSensoryTool==="garden"){
      actions.appendChild(createButton("Add a stone +","control-button",()=>{gardenStones.push({x:.25+Math.random()*.5,y:.3+Math.random()*.45,r:13+Math.random()*13});drawSensoryScene();}));
      actions.appendChild(createButton("Smooth sand ↺","control-button",()=>{gardenStrokes=[];drawSensoryScene();}));
    }else if(activeSensoryTool==="bubbles"){
      actions.appendChild(createButton("Pop all","control-button",()=>{bubblePops=new Set(Array.from({length:66},(_,i)=>i));drawSensoryScene();}));
      actions.appendChild(createButton("Fresh sheet ↺","control-button",()=>{bubblePops.clear();drawSensoryScene();}));
    }else if(activeSensoryTool==="stress"){
      actions.appendChild(createButton("Let it settle ↺","control-button",()=>{stress={x:.5,y:.52,scale:1,vx:0,vy:0,held:false,lastX:0,lastY:0};drawSensoryScene();}));
    }else{
      actions.appendChild(createButton("Reset motion ↺","control-button",()=>{cradle={angles:[0,0,0,0,0],velocities:[0,0,0,0,0],impacts:0,dragging:-1};drawSensoryScene();}));
    }
    controls.appendChild(actions);
  }

  // ==========================================
  // GROUNDING MODE
  // ==========================================

  function renderGroundControls() {
    setupSensoryCanvas();
    renderSensoryControls();
    if (stage) stage.dataset.toy = activeSensoryTool;
    if (!sensoryFrame) sensoryFrame = requestAnimationFrame(animateSensory);
  }

  function resetGrounding() {
    gardenStrokes = [];
    gardenStones = [{x:.25,y:.53,r:23},{x:.68,y:.42,r:29},{x:.55,y:.72,r:17}];
    bubblePops.clear();
    stress = {x:.5,y:.52,scale:1,vx:0,vy:0,held:false,lastX:0,lastY:0};
    cradle = {angles:[0,0,0,0,0],velocities:[0,0,0,0,0],impacts:0,dragging:-1};
    drawSensoryScene();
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

  let timerAlarmEnabled = true;

  function playCompletionChime() {
    if (!timerAlarmEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      const chimeContext = new AudioContextClass();
      if (chimeContext.state === "suspended") chimeContext.resume();

      const notes = [
        { frequency: 659.25, start: 0, duration: 0.48 },
        { frequency: 783.99, start: 0.24, duration: 0.48 },
        { frequency: 987.77, start: 0.48, duration: 0.58 },
        { frequency: 783.99, start: 0.92, duration: 0.48 },
        { frequency: 659.25, start: 1.18, duration: 0.85 }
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

      if ("vibrate" in navigator) navigator.vibrate([90, 55, 90]);
      setTimeout(() => chimeContext.close().catch(() => {}), 2600);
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

    const alarmToggle = document.createElement("button");
    alarmToggle.type = "button";
    alarmToggle.className = "control-button alarm-toggle" + (timerAlarmEnabled ? " selected" : "");
    alarmToggle.setAttribute("aria-pressed", String(timerAlarmEnabled));
    alarmToggle.textContent = timerAlarmEnabled ? "♬ Alarm on" : "♬ Alarm off";
    alarmToggle.addEventListener("click", () => {
      timerAlarmEnabled = !timerAlarmEnabled;
      renderFocusControls();
    });
    controls.appendChild(alarmToggle);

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
  // A THOUGHT TO KEEP — INTERACTIVE REFRAME
  // ==========================================

  const softerThoughts = [
    ["Not everything", "needs to be fixed."],
    ["You can begin", "again, gently."],
    ["Doing your best", "can look like resting."],
    ["You are allowed", "to take up space."]
  ];
  let softerThoughtIndex = 0;

  if (thoughtRefresh && thoughtQuote) {
    thoughtRefresh.addEventListener("click", () => {
      softerThoughtIndex = (softerThoughtIndex + 1) % softerThoughts.length;
      const [first, second] = softerThoughts[softerThoughtIndex];
      thoughtQuote.animate(
        [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 420, easing: "ease-out" }
      );
      thoughtQuote.innerHTML = `${first}<br>${second}`;
    });
  }

  // ==========================================
  // PAUSE / LITTLE HEART MESSAGE
  // ==========================================

  const pauseMessages = [
    "You deserve the kindness you give to others.",
    "You do not have to earn your rest.",
    "You are allowed to take things slowly.",
    "Your best is enough for today.",
    "You can be a work in progress and still be worthy.",
    "Speak to yourself with a little more softness.",
    "You deserve patience, especially from yourself."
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

  if (kindnessButton) {
    kindnessButton.addEventListener("click", showPauseMessage);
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
    // Put the activity selector before the interactive stage so it is
    // immediately visible, rather than hidden below a tall canvas.
    if (controls && stage && controls.parentNode === stage.parentNode) {
      stage.parentNode.insertBefore(controls, stage);
    }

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
