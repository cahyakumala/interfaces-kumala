
/* =========================================
   SOFT SPACE
   Interactive Sensory Sanctuary
   Kartika Kumala | CCT360
========================================= */


/* =========================================
   01. GLOBAL ELEMENTS
========================================= */

const sidebar = document.getElementById('sidebar');
const mobileMenu = document.getElementById('mobileMenu');

const title = document.getElementById('stageTitle');
const text = document.getElementById('stageText');
const stage = document.getElementById('stage');
const controls = document.getElementById('controls');

const playArea = document.getElementById('playArea');

let currentMode = null;

let focusInterval = null;
let focusDuration = 300;
let focusRemaining = 300;
let focusRunning = false;

let audioContext = null;


/* =========================================
   02. MOBILE SIDEBAR
========================================= */

function toggleSidebar() {

  const isOpen = sidebar.classList.toggle('open');

  mobileMenu.classList.toggle('active', isOpen);

  mobileMenu.setAttribute('aria-expanded', isOpen);

}

mobileMenu.addEventListener('click', toggleSidebar);


function closeSidebar() {

  sidebar.classList.remove('open');
  mobileMenu.classList.remove('active');

  mobileMenu.setAttribute('aria-expanded', 'false');

}


document.querySelectorAll('.nav-link').forEach(link => {

  link.addEventListener('click', closeSidebar);

});


/* =========================================
   03. ACTIVE NAVIGATION
========================================= */

const sections = document.querySelectorAll(
  '#home, #explore, #experience, #about'
);

const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(entries => {

  entries.forEach(entry => {

    if (entry.isIntersecting) {

      const sectionId = entry.target.id;

      navLinks.forEach(link => {

        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${sectionId}`
        );

      });

    }

  });

}, {
  threshold: 0,
  rootMargin: '-25% 0px -65% 0px'
});


sections.forEach(section => {
  sectionObserver.observe(section);
});


/* =========================================
   04. SCROLL REVEAL ANIMATION
========================================= */

const revealObserver = new IntersectionObserver(entries => {

  entries.forEach(entry => {

    if (entry.isIntersecting) {

      entry.target.classList.add('visible');

      revealObserver.unobserve(entry.target);

    }

  });

}, {
  threshold: 0.12
});


document.querySelectorAll('.reveal').forEach(element => {
  revealObserver.observe(element);
});


/* =========================================
   05. AUDIO FEEDBACK
========================================= */

function playSquishSound() {

  try {

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';

    oscillator.frequency.setValueAtTime(
      280,
      audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      120,
      audioContext.currentTime + 0.12
    );

    gain.gain.setValueAtTime(
      0.025,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.15
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.15);

  } catch (error) {

    console.log('Audio unavailable.');

  }

}


/* =========================================
   06. MODE NAVIGATION
========================================= */

function openMode(mode) {

  stopFocusTimer();

  currentMode = mode;

  stage.innerHTML = '';
  controls.innerHTML = '';

  stage.className = 'stage';

  if (mode === 'focus') {

    openFocusMode();

  } else if (mode === 'breathe') {

    openBreatheMode();

  } else if (mode === 'ground') {

    openGroundMode();

  }

  playArea.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });

}


/* Connect all three mode cards */

document.querySelectorAll('[data-mode]').forEach(button => {

  button.addEventListener('click', () => {

    openMode(button.dataset.mode);

  });

});


/* =========================================
   07. FOCUS MODE — TIMER
========================================= */

function formatTime(seconds) {

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = seconds % 60;

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(remainingSeconds).padStart(2, '0')
  );

}


function updateTimerDisplay() {

  const timeDisplay = document.getElementById('timerTime');

  const progress = document.getElementById('timerProgress');

  if (!timeDisplay || !progress) return;

  timeDisplay.textContent = formatTime(focusRemaining);

  const circumference = 565.49;

  const elapsed =
    1 - (focusRemaining / focusDuration);

  progress.style.strokeDashoffset =
    circumference * elapsed;

}


function stopFocusTimer() {

  clearInterval(focusInterval);

  focusInterval = null;

  focusRunning = false;

}


function startFocusTimer() {

  if (focusRunning) return;

  if (focusRemaining <= 0) {

    focusRemaining = focusDuration;

  }

  focusRunning = true;

  const button = document.getElementById('timerToggle');

  if (button) {

    button.textContent = 'Pause session';

  }

  focusInterval = setInterval(() => {

    focusRemaining--;

    updateTimerDisplay();

    if (focusRemaining <= 0) {

      stopFocusTimer();

      title.textContent = 'You made it through. ♡';

      text.textContent =
        'Your little session is complete. Take a moment before moving on.';

      if (button) {

        button.textContent = 'Start again';

      }

    }

  }, 1000);

}


function pauseFocusTimer() {

  stopFocusTimer();

  const button = document.getElementById('timerToggle');

  if (button) {

    button.textContent = 'Continue session';

  }

}


function setFocusDuration(minutes) {

  stopFocusTimer();

  focusDuration = minutes * 60;

  focusRemaining = focusDuration;

  document.querySelectorAll('.duration-btn').forEach(button => {

    button.classList.toggle(
      'active',
      Number(button.dataset.minutes) === minutes
    );

  });

  title.textContent = 'Ready when you are.';

  text.textContent =
    'Choose your own pace. There is no rush.';

  const toggle = document.getElementById('timerToggle');

  if (toggle) {

    toggle.textContent = 'Start session';

  }

  updateTimerDisplay();

}


function resetFocusTimer() {

  stopFocusTimer();

  focusRemaining = focusDuration;

  const button = document.getElementById('timerToggle');

  if (button) {

    button.textContent = 'Start session';

  }

  title.textContent = 'A little time for yourself.';

  text.textContent =
    'Your timer is ready whenever you are.';

  updateTimerDisplay();

}


/* FOCUS INTERFACE */

function openFocusMode() {

  focusDuration = 300;

  focusRemaining = 300;

  title.textContent = 'A little time for yourself.';

  text.textContent =
    'Choose a duration and give yourself permission to focus on one thing.';

  stage.innerHTML = `

    <div class="timer-wrapper">

      <svg class="timer-svg" viewBox="0 0 200 200">

        <circle
          class="timer-track"
          cx="100"
          cy="100"
          r="90">
        </circle>

        <circle
          class="timer-progress"
          id="timerProgress"
          cx="100"
          cy="100"
          r="90">
        </circle>

      </svg>

      <div class="timer-center">

        <span class="timer-time" id="timerTime">
          05:00
        </span>

        <span class="timer-label">
          GENTLE FOCUS
        </span>

      </div>

    </div>

  `;


  controls.innerHTML = `

    <div class="duration-options">

      <button class="duration-btn"
        data-minutes="3">
        3 min
      </button>

      <button class="duration-btn active"
        data-minutes="5">
        5 min
      </button>

      <button class="duration-btn"
        data-minutes="10">
        10 min
      </button>

      <button class="duration-btn"
        data-minutes="15">
        15 min
      </button>

    </div>

    <div class="timer-actions">

      <button class="control-btn" id="timerToggle">
        Start session
      </button>

      <button class="control-btn" id="timerReset">
        Reset ↺
      </button>

    </div>

  `;


  document.querySelectorAll('.duration-btn').forEach(button => {

    button.addEventListener('click', () => {

      setFocusDuration(Number(button.dataset.minutes));

    });

  });


  document.getElementById('timerToggle')
    .addEventListener('click', () => {

      if (focusRemaining <= 0) {

        focusRemaining = focusDuration;

        updateTimerDisplay();

        title.textContent = 'A little time for yourself.';

        text.textContent =
          'Your next little session is ready.';

      }

      if (focusRunning) {

        pauseFocusTimer();

      } else {

        startFocusTimer();

      }

    });


  document.getElementById('timerReset')
    .addEventListener('click', resetFocusTimer);


  updateTimerDisplay();

}


/* =========================================
   08. BREATHE MODE
========================================= */

function openBreatheMode() {

  title.textContent = 'Breathe at your own pace.';

  text.textContent =
    'Follow the gentle movement if it feels comfortable.';


  stage.innerHTML = `

    <div class="breath-circle"></div>

  `;


  const instruction = document.createElement('div');

  instruction.className = 'breath-instruction';

  instruction.textContent = 'A gentle rhythm';

  stage.appendChild(instruction);


  controls.innerHTML = `

    <button class="control-btn" id="breathPause">
      Pause animation
    </button>

    <button class="control-btn" id="breathRhythm">
      Change rhythm
    </button>

  `;


  const circle = stage.querySelector('.breath-circle');

  const pauseButton = document.getElementById('breathPause');

  const rhythmButton = document.getElementById('breathRhythm');

  let paused = false;

  let rhythmIndex = 0;

  const rhythms = [
    { duration: '8s', label: 'Gentle rhythm' },
    { duration: '10s', label: 'Slower rhythm' },
    { duration: '6s', label: 'A little quicker' }
  ];


  pauseButton.addEventListener('click', () => {

    paused = !paused;

    circle.style.animationPlayState =
      paused ? 'paused' : 'running';

    pauseButton.textContent =
      paused ? 'Resume animation' : 'Pause animation';

  });


  rhythmButton.addEventListener('click', () => {

    rhythmIndex = (rhythmIndex + 1) % rhythms.length;

    circle.style.animationDuration =
      rhythms[rhythmIndex].duration;

    instruction.textContent =
      rhythms[rhythmIndex].label;

  });

}


/* =========================================
   09. GROUND MODE — SQUISHY PLAYGROUND
========================================= */

function createSquishy(color, label) {

  const wrapper = document.createElement('div');

  wrapper.className = 'squishy-container';

  const jelly = document.createElement('div');

  jelly.className = `squishy ${color}`;

  jelly.setAttribute('role', 'button');

  jelly.setAttribute('tabindex', '0');

  jelly.setAttribute('aria-label', `Squish ${label} jelly`);


  const name = document.createElement('div');

  name.className = 'squishy-label';

  name.textContent = label;


  let isPressed = false;


  function pressJelly() {

    if (isPressed) return;

    isPressed = true;

    jelly.classList.add('pressed');

    playSquishSound();

  }


  function releaseJelly() {

    isPressed = false;

    jelly.classList.remove('pressed');

  }


  jelly.addEventListener('pointerdown', event => {

    pressJelly();

    if (jelly.setPointerCapture) {

      jelly.setPointerCapture(event.pointerId);

    }

  });


  jelly.addEventListener('pointerup', releaseJelly);

  jelly.addEventListener('pointercancel', releaseJelly);

  jelly.addEventListener('lostpointercapture', releaseJelly);


  jelly.addEventListener('keydown', event => {

    if (
      (event.key === 'Enter' || event.key === ' ') &&
      !event.repeat
    ) {

      event.preventDefault();

      pressJelly();

    }

  });


  jelly.addEventListener('keyup', event => {

    if (event.key === 'Enter' || event.key === ' ') {

      releaseJelly();

    }

  });


  wrapper.appendChild(jelly);

  wrapper.appendChild(name);

  return wrapper;

}


/* GROUND INTERFACE */

function openGroundMode() {

  title.textContent = 'A little squish goes a long way.';

  text.textContent =
    'Choose a jelly, press and hold, and let it bounce back.';


  const playground = document.createElement('div');

  playground.className = 'squishy-stage';


  const jellies = [
    ['strawberry', 'Strawberry'],
    ['peach', 'Peach'],
    ['mint', 'Mint'],
    ['grape', 'Grape'],
    ['blueberry', 'Blueberry']
  ];


  jellies.forEach(([color, label]) => {

    playground.appendChild(
      createSquishy(color, label)
    );

  });


  stage.appendChild(playground);


  controls.innerHTML = `

    <button class="control-btn" id="shuffleJellies">
      Mix the colors ✦
    </button>

    <button class="control-btn" id="resetJellies">
      Reset playground ↺
    </button>

  `;


  document.getElementById('shuffleJellies')
    .addEventListener('click', () => {

      const colors = [
        'strawberry',
        'peach',
        'mint',
        'grape',
        'blueberry'
      ];

      const labels = [
        'Strawberry',
        'Peach',
        'Mint',
        'Grape',
        'Blueberry'
      ];

      const shuffled = colors
        .map((color, index) => ({
          color,
          label: labels[index],
          order: Math.random()
        }))
        .sort((a, b) => a.order - b.order);

      playground.innerHTML = '';

      shuffled.forEach(item => {

        playground.appendChild(
          createSquishy(item.color, item.label)
        );

      });

    });


  document.getElementById('resetJellies')
    .addEventListener('click', () => {

      playground.innerHTML = '';

      jellies.forEach(([color, label]) => {

        playground.appendChild(
          createSquishy(color, label)
        );

      });

    });

}


/* =========================================
   10. RESET EXPERIENCE
========================================= */

function resetSpace() {

  stopFocusTimer();

  currentMode = null;

  stage.innerHTML = `
    <div class="welcome-cloud">☁</div>
  `;

  controls.innerHTML = '';

  title.textContent = 'Welcome to your little space.';

  text.textContent =
    'Select an activity above to begin your sensory reset.';

}


document.getElementById('resetSpace')
  .addEventListener('click', resetSpace);


/* =========================================
   11. INITIALIZE
========================================= */

document.addEventListener('DOMContentLoaded', () => {

  console.log(
    'Soft Space is ready. Take your time. ♡'
  );

});
