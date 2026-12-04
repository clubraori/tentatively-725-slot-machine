(() => {
  const toggle = document.querySelector('#sound-toggle');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let muted = false;
  let audio;
  let output;
  let noise;
  try { muted = localStorage.getItem('t725-muted') === 'yes'; } catch {}

  function updateToggle() {
    toggle.hidden = !Audio;
    toggle.setAttribute('aria-pressed', String(!muted));
    toggle.querySelector('span').textContent = muted ? 'Off' : 'On';
  }

  function prepareAudio() {
    if (!Audio || muted) return false;
    if (!audio) {
      try {
        audio = new Audio();
      } catch {
        toggle.hidden = true;
        return false;
      }
      output = audio.createGain();
      output.gain.value = 0.32;
      output.connect(audio.destination);
      noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.15), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return true;
  }

  function envelope(time, length, level) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    gain.connect(output);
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

  toggle.addEventListener('click', () => {
    muted = !muted;
    if (audio) output.gain.setTargetAtTime(muted ? 0 : 0.32, audio.currentTime, 0.012);
    try { localStorage.setItem('t725-muted', muted ? 'yes' : 'no'); } catch {}
    updateToggle();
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
  });
  updateToggle();
})();
