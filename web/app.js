const state = {
  playing: false,
  bpm: 128,
  step: 0,
  energy: 0,
  pulse: 0,
  canonMode: "staggered",
  patternMode: "steady",
  recursion: 4,
  counterpoint: 58,
  levels: {
    kick: 0.88,
    bass: 0.72,
    lead: 0.56,
    hat: 0.62
  },
  patterns: {
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    lead: [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
    hat: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]
  }
};

let audioContext;
let masterGain;
let delayNode;
let feedbackGain;
let filterNode;
let schedulerTimer;
let nextNoteTime = 0;

const lookAheadMs = 25;
const scheduleAheadTime = 0.11;
const stepCount = 16;
const noteNames = ["C2", "D2", "E2", "G2", "A2", "C3", "D3", "E3"];
const noteFreq = {
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  G3: 196.0
};

const elements = {
  playButton: document.querySelector("#playButton"),
  bpm: document.querySelector("#bpm"),
  bpmValue: document.querySelector("#bpmValue"),
  statusLine: document.querySelector("#statusLine"),
  stepReadout: document.querySelector("#stepReadout"),
  energyReadout: document.querySelector("#energyReadout"),
  loopDepth: document.querySelector("#loopDepth"),
  canonMode: document.querySelector("#canonMode"),
  patternMode: document.querySelector("#patternMode"),
  recursionAmount: document.querySelector("#recursionAmount"),
  recursionValue: document.querySelector("#recursionValue"),
  counterpointAmount: document.querySelector("#counterpointAmount"),
  counterpointValue: document.querySelector("#counterpointValue"),
  visualizer: document.querySelector("#visualizer")
};

const faders = [
  ["kick", document.querySelector("#kickLevel"), document.querySelector("#kickValue")],
  ["bass", document.querySelector("#bassLevel"), document.querySelector("#bassValue")],
  ["lead", document.querySelector("#leadLevel"), document.querySelector("#leadValue")],
  ["hat", document.querySelector("#hatLevel"), document.querySelector("#hatValue")]
];

function ensureAudio() {
  if (audioContext) {
    return;
  }

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  delayNode = audioContext.createDelay(0.7);
  feedbackGain = audioContext.createGain();
  filterNode = audioContext.createBiquadFilter();

  masterGain.gain.value = 0.82;
  delayNode.delayTime.value = 0.18;
  feedbackGain.gain.value = 0.26;
  filterNode.type = "lowpass";
  filterNode.frequency.value = 6800;
  filterNode.Q.value = 0.8;

  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);
  delayNode.connect(filterNode);
  filterNode.connect(masterGain);
  masterGain.connect(audioContext.destination);
}

function secondsPerStep() {
  return 60 / state.bpm / 4;
}

function dbLikeLevel(value) {
  return Math.max(0.0001, value * value);
}

function triggerEnvelope(gainNode, time, peak, attack, decay) {
  gainNode.gain.cancelScheduledValues(time);
  gainNode.gain.setValueAtTime(0.0001, time);
  gainNode.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), time + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, time + attack + decay);
}

function triggerKick(time, level) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(110, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.16);
  triggerEnvelope(gain, time, 0.94 * dbLikeLevel(level), 0.004, 0.22);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(time);
  osc.stop(time + 0.28);
}

function triggerBass(time, step, level) {
  const osc = audioContext.createOscillator();
  const sub = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const note = getBassNote(step);
  const freq = noteFreq[note] || 65.41;

  osc.type = "sawtooth";
  sub.type = "square";
  osc.frequency.setValueAtTime(freq, time);
  sub.frequency.setValueAtTime(freq / 2, time);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(260 + state.counterpoint * 5, time);
  filter.Q.value = 7;
  triggerEnvelope(gain, time, 0.28 * dbLikeLevel(level), 0.012, 0.18);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  gain.connect(delayNode);
  osc.start(time);
  sub.start(time);
  osc.stop(time + 0.28);
  sub.stop(time + 0.28);
}

function triggerLead(time, step, level, offset = 0) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const note = getLeadNote(step, offset);
  const freq = noteFreq[note] || 261.63;

  osc.type = state.canonMode === "inverted" ? "triangle" : "square";
  osc.frequency.setValueAtTime(freq, time);
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(freq * 2.4, time);
  filter.Q.value = 3.4;
  triggerEnvelope(gain, time, 0.12 * dbLikeLevel(level), 0.006, 0.15);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  gain.connect(delayNode);
  osc.start(time);
  osc.stop(time + 0.22);
}

function triggerHat(time, level) {
  const bufferSize = audioContext.sampleRate * 0.08;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const source = audioContext.createBufferSource();

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.value = 6800;
  triggerEnvelope(gain, time, 0.12 * dbLikeLevel(level), 0.002, 0.055);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(time);
  source.stop(time + 0.08);
}

function getBassNote(step) {
  const base = ["C2", "C2", "G2", "C2", "F2", "F2", "G2", "E2"];
  if (state.canonMode === "mirror") {
    return base[(base.length - 1 - Math.floor(step / 2)) % base.length];
  }
  if (state.canonMode === "inverted") {
    return ["C2", "G2", "F2", "E2", "D2", "G2", "C2", "F2"][Math.floor(step / 2) % 8];
  }
  return base[Math.floor(step / 2) % base.length];
}

function getLeadNote(step, offset) {
  const index = (step + offset + stepCount) % stepCount;
  const source = state.canonMode === "mirror" ? stepCount - 1 - index : index;
  const scaleIndex = Math.floor(source / 2) % noteNames.length;
  const inversion = state.canonMode === "inverted" ? noteNames.length - 1 - scaleIndex : scaleIndex;
  return noteNames[inversion];
}

function patternIsOn(track, step) {
  const pattern = state.patterns[track];
  if (state.patternMode === "dense" && track === "hat") {
    return step % 2 === 1 || step % 4 === 0;
  }
  if (state.patternMode === "offbeat" && track === "bass") {
    return [2, 6, 10, 14].includes(step);
  }
  if (state.patternMode === "broken" && track === "kick") {
    return [0, 4, 7, 10, 12].includes(step);
  }
  return Boolean(pattern[step]);
}

function scheduleStep(step, time) {
  let hits = 0;

  if (patternIsOn("kick", step)) {
    triggerKick(time, state.levels.kick);
    hits += state.levels.kick;
  }

  if (patternIsOn("bass", step)) {
    triggerBass(time, step, state.levels.bass);
    hits += state.levels.bass * 0.75;
  }

  if (patternIsOn("lead", step)) {
    triggerLead(time, step, state.levels.lead);
    hits += state.levels.lead * 0.55;
  }

  if (state.canonMode === "staggered" && patternIsOn("lead", (step + 12) % stepCount)) {
    triggerLead(time + secondsPerStep() * 0.5, step, state.levels.lead * 0.72, 3);
    hits += state.levels.lead * 0.3;
  }

  if (patternIsOn("hat", step)) {
    triggerHat(time, state.levels.hat);
    hits += state.levels.hat * 0.35;
  }

  state.energy = Math.min(1, hits / 2.5);
  state.pulse = 1;
  updateStepUi();
}

function scheduler() {
  while (nextNoteTime < audioContext.currentTime + scheduleAheadTime) {
    scheduleStep(state.step, nextNoteTime);
    nextNoteTime += secondsPerStep();
    state.step = (state.step + 1) % stepCount;
  }
}

async function togglePlayback() {
  ensureAudio();
  await audioContext.resume();

  state.playing = !state.playing;

  if (state.playing) {
    state.step = 0;
    nextNoteTime = audioContext.currentTime + 0.04;
    schedulerTimer = window.setInterval(scheduler, lookAheadMs);
  } else {
    window.clearInterval(schedulerTimer);
    state.energy = 0;
  }

  renderTransport();
  updateStepUi();
}

function renderTransport() {
  elements.playButton.textContent = state.playing ? "Stop" : "Play";
  elements.playButton.setAttribute("aria-pressed", String(state.playing));
  elements.statusLine.textContent = state.playing ? `${state.canonMode} canon running` : "Stopped";
}

function renderFader(name, input, output) {
  const value = Number(input.value);
  state.levels[name] = value / 100;
  output.value = String(value);
}

function renderSteps() {
  Object.keys(state.patterns).forEach((track) => {
    const container = document.querySelector(`#${track}Steps`);
    container.innerHTML = "";

    state.patterns[track].forEach((enabled, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `step${enabled ? " is-on" : ""}`;
      button.setAttribute("aria-label", `${track} step ${index + 1}`);
      button.setAttribute("aria-pressed", String(Boolean(enabled)));
      button.addEventListener("click", () => {
        state.patterns[track][index] = state.patterns[track][index] ? 0 : 1;
        button.classList.toggle("is-on", Boolean(state.patterns[track][index]));
        button.setAttribute("aria-pressed", String(Boolean(state.patterns[track][index])));
      });
      container.appendChild(button);
    });
  });
}

function updateStepUi() {
  document.querySelectorAll(".step").forEach((button, index) => {
    button.classList.toggle("is-active", index % stepCount === state.step);
  });
  elements.stepReadout.textContent = `Step ${String(state.step + 1).padStart(2, "0")}`;
  elements.energyReadout.textContent = `Energy ${state.energy.toFixed(2)}`;
}

function bindControls() {
  elements.playButton.addEventListener("click", togglePlayback);

  elements.bpm.addEventListener("input", () => {
    state.bpm = Number(elements.bpm.value);
    elements.bpmValue.value = String(state.bpm);
  });

  elements.canonMode.addEventListener("change", () => {
    state.canonMode = elements.canonMode.value;
    renderTransport();
  });

  elements.patternMode.addEventListener("change", () => {
    state.patternMode = elements.patternMode.value;
  });

  elements.recursionAmount.addEventListener("input", () => {
    state.recursion = Number(elements.recursionAmount.value);
    elements.recursionValue.value = String(state.recursion);
    elements.loopDepth.textContent = `Depth ${state.recursion}`;
  });

  elements.counterpointAmount.addEventListener("input", () => {
    state.counterpoint = Number(elements.counterpointAmount.value);
    elements.counterpointValue.value = String(state.counterpoint);
  });

  faders.forEach(([name, input, output]) => {
    input.addEventListener("input", () => renderFader(name, input, output));
    renderFader(name, input, output);
  });
}

function resizeCanvas() {
  const rect = elements.visualizer.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  elements.visualizer.width = Math.max(320, Math.floor(rect.width * ratio));
  elements.visualizer.height = Math.max(260, Math.floor(rect.height * ratio));
}

function drawRecursiveTile(ctx, x, y, size, depth, rotation, energy) {
  if (depth <= 0 || size < 12) {
    return;
  }

  const alpha = 0.18 + depth * 0.045 + energy * 0.16;
  const hueColor = depth % 3 === 0 ? "0, 209, 116" : depth % 3 === 1 ? "255, 155, 53" : "86, 214, 233";

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(${hueColor}, ${alpha})`;
  ctx.lineWidth = Math.max(1, depth * 0.5);
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, -size * 0.5);
  ctx.lineTo(size * 0.5, -size * 0.42);
  ctx.lineTo(size * 0.36, size * 0.5);
  ctx.lineTo(-size * 0.44, size * 0.34);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-size * 0.12, -size * 0.06, size * 0.24, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();

  const next = size * 0.52;
  const spin = rotation + 0.34 + energy * 0.18;
  drawRecursiveTile(ctx, x - size * 0.24, y - size * 0.2, next, depth - 1, spin, energy);
  drawRecursiveTile(ctx, x + size * 0.23, y + size * 0.21, next, depth - 1, -spin, energy);
}

function drawVisualizer() {
  const canvas = elements.visualizer;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const ratio = window.devicePixelRatio || 1;
  const time = performance.now() / 1000;

  state.pulse *= 0.91;
  state.energy *= state.playing ? 0.975 : 0.94;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#080b0a";
  ctx.fillRect(0, 0, width, height);

  const grid = 6;
  const cell = Math.max(width, height) / grid;
  const spin = time * 0.12 + state.step * 0.05;
  const depth = state.recursion;
  const energy = Math.min(1, state.energy + state.pulse * 0.35);

  ctx.save();
  ctx.scale(ratio, ratio);
  const cssWidth = width / ratio;
  const cssHeight = height / ratio;
  const cssCell = Math.max(cssWidth, cssHeight) / grid;

  ctx.fillStyle = `rgba(0, 209, 116, ${0.025 + energy * 0.04})`;
  ctx.fillRect(0, 0, cssWidth, cssHeight);

  for (let row = -1; row <= grid + 1; row += 1) {
    for (let col = -1; col <= grid + 1; col += 1) {
      const phase = (row + col + state.step) % 4;
      const x = col * cssCell + (row % 2) * cssCell * 0.5;
      const y = row * cssCell * 0.84;
      const size = cssCell * (0.62 + energy * 0.18);
      drawRecursiveTile(ctx, x, y, size, Math.max(1, depth - phase * 0.2), spin + phase, energy);
    }
  }

  const bars = stepCount;
  const barWidth = cssWidth / bars;
  for (let i = 0; i < bars; i += 1) {
    const active = i === state.step;
    const heightFactor = active ? 0.42 + energy * 0.35 : 0.12 + ((i % 4) * 0.03);
    ctx.fillStyle = active ? "rgba(255, 155, 53, 0.78)" : "rgba(241, 246, 240, 0.08)";
    ctx.fillRect(i * barWidth, cssHeight - cssHeight * heightFactor, Math.max(2, barWidth - 4), cssHeight * heightFactor);
  }

  ctx.restore();
  requestAnimationFrame(drawVisualizer);
}

function init() {
  renderSteps();
  bindControls();
  renderTransport();
  resizeCanvas();
  updateStepUi();
  drawVisualizer();
}

window.addEventListener("resize", resizeCanvas);
init();
