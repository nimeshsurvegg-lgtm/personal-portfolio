class WorldAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private waterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noteStep = 0;

  public sfxEnabled = true;
  public musicEnabled = true;
  public sfxVolume = 0.7;
  public musicVolume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartAmbience() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.startWaterNoise(ctx);
    this.startAmbientMusic();
  }

  private startWaterNoise(ctx: AudioContext) {
    if (this.waterGain) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.waterGain = gain;
  }

  public updateWaterProximity(distanceToWaterfall: number) {
    if (!this.ctx || !this.waterGain) return;
    const level =
      this.sfxEnabled && distanceToWaterfall < 26
        ? Math.max(0, 1 - distanceToWaterfall / 26) * 0.08 * this.sfxVolume
        : 0;
    this.waterGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.15);
  }

  public startAmbientMusic() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

    const playPadNote = () => {
      if (!this.musicEnabled || !this.ctx) return;
      if (!this.musicGain) {
        this.musicGain = this.ctx.createGain();
        this.musicGain.connect(this.ctx.destination);
      }
      this.musicGain.gain.value = this.musicVolume * 0.11;

      const osc = this.ctx.createOscillator();
      const noteEnv = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 820;

      osc.type = 'triangle';
      const freq = scale[(this.noteStep * 2 + (this.noteStep % 3)) % scale.length];
      this.noteStep++;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      noteEnv.gain.setValueAtTime(0.0001, now);
      noteEnv.gain.linearRampToValueAtTime(0.45, now + 0.65);
      noteEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(filter);
      filter.connect(noteEnv);
      noteEnv.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 2.9);
    };

    playPadNote();
    this.musicTimer = window.setInterval(playPadNote, 2400);
  }

  public stopAll() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.waterGain && this.ctx) {
      this.waterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType,
    vol = 0.06,
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    }
    gain.gain.setValueAtTime(vol * this.sfxVolume, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playStep(sprinting = false) {
    this.playTone(sprinting ? 140 + Math.random() * 25 : 105 + Math.random() * 20, 80, 0.06, 'triangle', 0.045);
  }

  playJump() {
    this.playTone(190, 380, 0.15, 'sine', 0.07);
  }

  playToken() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.playTone(f, f, 0.18, 'sine', 0.08, i * 0.06));
  }

  playInteract() {
    this.playTone(440, 660, 0.11, 'triangle', 0.07);
  }

  playPortalDoor() {
    this.playTone(240, 520, 0.22, 'sine', 0.06);
  }

  playNpc() {
    this.playTone(360, 480, 0.09, 'sine', 0.06);
  }

  playCheckpoint() {
    [440, 554.37, 659.25].forEach((f, i) => this.playTone(f, f, 0.2, 'triangle', 0.07, i * 0.07));
  }

  playAchievement() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.playTone(f, f, 0.26, 'triangle', 0.08, i * 0.08)
    );
  }
}

export const worldSound = new WorldAudioEngine();
