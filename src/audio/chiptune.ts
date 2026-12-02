// Gentle 8-bit / 16-bit Chiptune Audio Synthesizer using Web Audio API

class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted() {
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    gainLevel = 0.06,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public jump() {
    this.playTone(320, 680, 0.14, 'square', 0.05);
  }

  public coin() {
    this.playTone(987.77, 987.77, 0.07, 'square', 0.05, 0);
    this.playTone(1318.51, 1318.51, 0.18, 'square', 0.05, 0.07);
  }

  public bump() {
    this.playTone(180, 110, 0.1, 'triangle', 0.08);
  }

  public stomp() {
    this.playTone(260, 520, 0.12, 'triangle', 0.07);
  }

  public interact() {
    this.playTone(523.25, 659.25, 0.1, 'sine', 0.07);
  }

  public correct() {
    this.playTone(523.25, 523.25, 0.08, 'triangle', 0.07, 0);
    this.playTone(659.25, 659.25, 0.08, 'triangle', 0.07, 0.08);
    this.playTone(783.99, 783.99, 0.16, 'triangle', 0.07, 0.16);
  }

  public wrong() {
    this.playTone(260, 180, 0.18, 'sawtooth', 0.05);
  }

  public stageClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === 3 ? 0.32 : 0.11, 'square', 0.05, idx * 0.11);
    });
  }
}

export const soundFX = new ChiptuneAudio();
