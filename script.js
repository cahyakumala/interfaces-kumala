
/* =====================================
   SOFT SPACE
   Interactive Sensory Reset
===================================== */

const title = document.getElementById('stageTitle');
const text = document.getElementById('stageText');
const stage = document.getElementById('stage');
const controls = document.getElementById('controls');

let currentMode = '';
let audioContext = null;

/* =====================================
   SOUND EFFECT
===================================== */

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
      260,
      audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      120,
      audioContext.currentTime + 0.12
    );

    gain.gain.setValueAtTime(
      0.035,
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
    console.log('Audio is not available.');
  }
}

/* =====================================
   OPEN INTERACTION MODE
===================================== */

function openMode(mode) {

  currentMode = mode;

  stage.innerHTML = '';
  controls.innerHTML = '';

  stage.onpointermove = null;
  stage.onpointerleave = null;

  if (mode === 'focus') {
    openFocusMode();
  }

  else if (mode === 'breathe') {
    openBreatheMode();
  }

  else if (mode === 'ground') {
    openGroundMode();
  }

  document.getElementById('playArea').scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });
}

/* =====================================
   01. FOCUS MODE
===================================== */

function openFocusMode() {

  title.textContent = 'Just one little thing.';

  text.textContent =
    'Move your mouse gently and follow the glow.';

  const orb = document.createElement('div');

  orb.className = 'orb';

  stage.appendChild(orb);

  stage.onpointermove = function(event) {

    if (event.pointerType === 'touch') return;

    const rect = stage.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const x = (event.clientX - centerX) * 0.12;
    const y = (event.clientY - centerY) * 0.12;

    orb.style.transform =
      `translate(${x}px, ${y}px)`;
  };

  stage.onpointerleave = function() {
    orb.style.transform = '';
  };

  const instruction = document.createElement('p');

  instruction.textContent =
    'There is nothing else you need to do right now.';

  controls.appendChild(instruction);
}

/* =====================================
   02. BREATHE MODE
===================================== */

function openBreatheMode() {

  title.textContent = 'Breathe at your own pace.';

  text.textContent =
    'Follow the circle if it feels comfortable.';

  const circle = document.createElement('div');

  circle.className = 'breath-circle';

  stage.appendChild(circle);

  const pauseButton = document.createElement('button');

  pauseButton.className = 'control-btn';

  pauseButton.textContent = 'Pause animation';

  let paused = false;

  pauseButton.addEventListener('click', function() {

    paused = !paused;

    circle.style.animationPlayState =
      paused ? 'paused' : 'running';

    pauseButton.textContent =
      paused ? 'Resume animation' : 'Pause animation';

  });

  controls.appendChild(pauseButton);

  const note = document.createElement('p');

  note.textContent =
    'No need to force your breathing. Take your time.';

  controls.appendChild(note);
}

/* =====================================
   03. GROUND MODE
===================================== */

function openGroundMode() {

  title.textContent = 'Squish it. Squeeze it.';

  text.textContent =
    'Press and hold the little jelly. Let go whenever.';

  const jelly = document.createElement('div');

  jelly.className = 'squishy';

  jelly.setAttribute('role', 'button');
  jelly.setAttribute('tabindex', '0');
  jelly.setAttribute('aria-label', 'Squishy sensory object');

  stage.appendChild(jelly);

  /* SQUISH INTERACTION */

  function pressJelly() {

    jelly.classList.add('pressed');

    playSquishSound();
  }

  function releaseJelly() {

    jelly.classList.remove('pressed');
  }

  jelly.addEventListener('pointerdown', function(event) {

    pressJelly();

    if (jelly.setPointerCapture) {
      jelly.setPointerCapture(event.pointerId);
    }

  });

  jelly.addEventListener('pointerup', releaseJelly);

  jelly.addEventListener('pointercancel', releaseJelly);

  jelly.addEventListener('lostpointercapture', releaseJelly);

  /* KEYBOARD ACCESS */

  jelly.addEventListener('keydown', function(event) {

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pressJelly();
    }

  });

  jelly.addEventListener('keyup', function(event) {

    if (event.key === 'Enter' || event.key === ' ') {
      releaseJelly();
    }

  });

  /* COLOR OPTIONS */

  const colors = [
    {
      name: 'Strawberry',
      light: '#fff8fc',
      middle: '#f7b8d4',
      dark: '#e98db7'
    },
    {
      name: 'Peach',
      light: '#fff9ed',
      middle: '#f6d28b',
      dark: '#e9ad58'
    },
    {
      name: 'Mint',
      light: '#f4fffd',
      middle: '#a8e4d8',
      dark: '#71c6b6'
    },
    {
      name: 'Grape',
      light: '#f8f5ff',
      middle: '#c9bfff',
      dark: '#a296e8'
    }
  ];

  let colorIndex = 0;

  const colorButton = document.createElement('button');

  colorButton.className = 'control-btn';

  colorButton.textContent = 'Change jelly color ✦';

  colorButton.addEventListener('click', function() {

    colorIndex = (colorIndex + 1) % colors.length;

    const color = colors[colorIndex];

    jelly.style.background =
      `radial-gradient(circle at 35% 25%,
      ${color.light},
      ${color.middle} 45%,
      ${color.dark} 85%)`;

    colorButton.textContent =
      color.name + ' jelly ✦';

  });

  controls.appendChild(colorButton);

  /* RESET JELLY */

  const resetButton = document.createElement('button');

  resetButton.className = 'control-btn';

  resetButton.textContent = 'Reset jelly ↺';

  resetButton.addEventListener('click', function() {

    jelly.classList.remove('pressed');

    colorIndex = 0;

    jelly.style.background = '';

    colorButton.textContent = 'Change jelly color ✦';

  });

  controls.appendChild(resetButton);
}

/* =====================================
   RESET TO HOME STATE
===================================== */

function resetSpace() {

  currentMode = '';

  stage.onpointermove = null;
  stage.onpointerleave = null;

  stage.innerHTML =
    '<div style="font-size:48px; opacity:.35;">☁</div>';

  controls.innerHTML = '';

  title.textContent = 'Choose your little space';

  text.textContent =
    'You can stay here for as long as you need.';

}

/* =====================================
   INITIALIZATION
===================================== */

document.addEventListener('DOMContentLoaded', function() {

  console.log('Soft Space is ready!');

});
