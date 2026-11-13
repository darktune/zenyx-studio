/**
 * Procedural Web Audio API Foley Engine (Zero external MP3 dependencies)
 * Provides Leica-style detent ticks, cursor velocity friction rustle, and stereo panning.
 */
export class FoleyEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.noiseNode = null;
    this.noiseFilter = null;
    this.noiseGain = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.enabled = true;
      this._setupSurfaceFriction();
    } catch {
      this.ctx = null;
      this.enabled = false;
    }
  }

  toggle() {
    if (!this.ctx) {
      this.init();
      this.tick(1800, 0.08);
      return true;
    }
    this.enabled = !this.enabled;
    if (this.enabled && this.ctx.state === 'suspended') this.ctx.resume();
    if (this.enabled) this.tick(1800, 0.08);
    return this.enabled;
  }

  /**
   * 4ms mechanical aperture/encoder tick
   * @param {number} freq - Center frequency in Hz (default 1800Hz)
   * @param {number} volume - Peak gain (default 0.06)
   * @param {number} pan - Stereo pan [-1, 1]
   */
  tick(freq = 1800, volume = 0.06, pan = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.35, now + 0.012);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(6.0, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.015);
  }

  /**
   * UI detent click alias used by studio controllers
   * @param {number} freq - Center frequency in Hz
   * @param {number} volume - Peak gain
   * @param {number} pan - Stereo pan [-1, 1]
   */
  click(freq = 1200, volume = 0.06, pan = 0) {
    this.tick(freq, volume, pan);
  }

  _setupSurfaceFriction() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }

    this.noiseNode = this.ctx.createBufferSource();
    this.noiseNode.buffer = buffer;
    this.noiseNode.loop = true;

    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 900;
    this.noiseFilter.Q.value = 2.5;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0;

    this.noiseNode.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.ctx.destination);
    this.noiseNode.start();
  }

  /**
   * Modulate fabric/paper surface rustle from cursor velocity
   * @param {number} speedPxPerFrame
   */
  updateVelocityFriction(speedPxPerFrame) {
    if (!this.enabled || !this.ctx || !this.noiseGain) return;
    const now = this.ctx.currentTime;
    const norm = Math.min(1, speedPxPerFrame / 65);
    const targetGain = norm > 0.08 ? norm * 0.035 : 0;
    const targetFreq = 600 + norm * 1800;
    this.noiseGain.gain.setTargetAtTime(targetGain, now, 0.03);
    this.noiseFilter.frequency.setTargetAtTime(targetFreq, now, 0.03);
  }
}
