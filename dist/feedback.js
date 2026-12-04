(() => {
  const toggle = document.querySelector('#sound-toggle');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let available = Boolean(Audio);
  let muted = false;
  let audio;
  let output;
  let effects;
  let noise;
  try { muted = localStorage.getItem('t725-muted') === 'yes'; } catch {}

  function updateAudio() {
    const playing = !muted && audio?.state === 'running';
    if (output) {
      output.gain.setTargetAtTime(playing ? 0.32 : 0, audio.currentTime, 0.025);
    }
    toggle.hidden = !available;
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.querySelector('span').textContent = playing ? 'On' : muted ? 'Off' : 'Enable';
  }

  function startStatic() {
    // Band-limit the air hiss so it stays behind the mechanical clicks.
    const source = audio.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const high = audio.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 510;
    const low = audio.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 4150;
    const level = audio.createGain();
    level.gain.value = 0.25;
    source.connect(high).connect(low).connect(level).connect(output);
    source.start();
  }

  function prepareAudio() {
    if (!available || muted) return false;
    if (!audio) {
      try {
        audio = new Audio();
      } catch {
        available = false;
        updateAudio();
        return false;
      }
      output = audio.createGain();
      output.gain.value = 0;
      output.connect(audio.destination);
      effects = audio.createGain();
      effects.gain.value = 2.55;
      effects.connect(output);
      noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 3), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
      startStatic();
      audio.addEventListener('statechange', updateAudio);
    }
    if (audio.state !== 'running') audio.resume().then(updateAudio, updateAudio);
    updateAudio();
    return true;
  }

  function envelope(time, length, level) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    gain.connect(effects);
    return gain;
  }

  function click(time, frequency, length, level) {
    const grit = audio.createBufferSource();
    grit.buffer = noise;
    const band = audio.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = frequency;
    band.Q.value = 0.95;
    grit.connect(band).connect(envelope(time, length, level));
    grit.start(time);
    grit.stop(time + length);
  }

  function strike(time, frequency, length, level) {
    const resonator = audio.createOscillator();
    resonator.frequency.setValueAtTime(frequency, time);
    resonator.frequency.exponentialRampToValueAtTime(frequency * 0.64, time + length);
    resonator.connect(envelope(time, length, level));
    resonator.start(time);
    resonator.stop(time + length);
  }

  function ringCoin(time, pitch, strength) {
    // Inharmonic partials decay at different speeds, like struck metal.
    const partials = [
      {ratio: 1, level: 0.35, decay: 0.24},
      {ratio: 1.56, level: 0.29, decay: 0.15},
      {ratio: 2.27, level: 0.20, decay: 0.094},
      {ratio: 3.23, level: 0.10, decay: 0.045},
    ];
    click(time, 3200, 0.025, strength * 0.48);
    for (const {ratio, level, decay} of partials) {
      const partial = audio.createOscillator();
      partial.frequency.value = pitch * ratio;
      partial.connect(envelope(time, decay, strength * level));
      partial.start(time);
      partial.stop(time + decay);
    }
  }

  function coinBell(time) {
    // The short first hit gives the following three strikes their cha-ching shape.
    click(time, 1850, 0.049, 0.29);
    ringCoin(time + 0.054, 1030, 0.42);
    ringCoin(time + 0.192, 1300, 0.40);
    ringCoin(time + 0.338, 1560, 0.40);
  }

  toggle.addEventListener('click', () => {
    muted = !muted && audio?.state === 'running';
    if (muted) updateAudio();
    else prepareAudio();
    try { localStorage.setItem('t725-muted', muted ? 'yes' : 'no'); } catch {}
  });
  document.addEventListener('click', event => {
    if (event.isTrusted && !audio && !toggle.contains(event.target)) prepareAudio();
  });

  // An original dry latch, spring chatter and reel stops. Each stop is driven by the actual reel.
  document.addEventListener('machine:spin', ({detail}) => {
    if (detail.touch && detail.animate && typeof navigator.vibrate === 'function') navigator.vibrate(15);
    if (!prepareAudio()) return;
    const time = audio.currentTime + 0.013;
    const latch = time + (detail.dragged || !detail.animate ? 0.027 : 0.15);
    click(time, 960, 0.043, 0.26);
    strike(latch, 185, 0.105, 0.35);
    click(latch, 720, 0.086, 0.3);
    if (!detail.animate) return;
    const teeth = [0.14, 0.18, 0.219, 0.261, 0.31, 0.369, 0.44, 0.524, 0.624];
    teeth.forEach((offset, index) => click(latch + offset, 1490 - index * 64, 0.027, 0.16 - index * 0.007));
  });

  document.addEventListener('machine:reel-stop', ({detail}) => {
    if (!audio || muted || (!detail.animate && !detail.last)) return;
    const time = audio.currentTime + (detail.animate ? 0.008 : 0.10);
    click(time, 1030 - detail.index * 115, 0.060, 0.3);
    strike(time, 260 - detail.index * 24, 0.071, 0.16);
    if (detail.last) coinBell(time + 0.069);
  });
  updateAudio();
})();
