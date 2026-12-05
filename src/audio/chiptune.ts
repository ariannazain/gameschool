// Gentle 8-bit / 16-bit Chiptune Audio & BGM Synthesizer using Web Audio API

export type BgmPresetId =
  | 'none'
  | 'ceria_sakura'
  | 'ekspedisi_rimba'
  | 'misteri_candi'
  | 'aksi_siber'
  | 'pertarungan_boss';

export interface BgmPresetDef {
  id: BgmPresetId;
  name: string;
  desc: string;
  tempoBpm: number;
  melody: number[];
  bass: number[];
  leadType: OscillatorType;
}

export const BGM_PRESETS: BgmPresetDef[] = [
  {
    id: 'none',
    name: 'Hening (Tanpa Musik)',
    desc: 'Hanya efek suara tanpa musik latar.',
    tempoBpm: 120,
    melody: [],
    bass: [],
    leadType: 'triangle',
  },
  {
    id: 'ceria_sakura',
    name: 'Ceria Sakura',
    desc: 'Melodi riang khas platformer pagi yang cerah.',
    tempoBpm: 132,
    melody: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 0, 587.33, 523.25],
    bass: [130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0, 130.81, 0, 164.81, 0, 146.83, 0, 196.0, 0],
    leadType: 'triangle',
  },
  {
    id: 'ekspedisi_rimba',
    name: 'Ekspedisi Rimba',
    desc: 'Irama petualangan hutan tropis & alam terbuka.',
    tempoBpm: 118,
    melody: [392.0, 440.0, 523.25, 440.0, 587.33, 523.25, 440.0, 392.0, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 0],
    bass: [196.0, 0, 146.83, 0, 174.61, 0, 196.0, 0, 164.81, 0, 146.83, 0, 130.81, 0, 196.0, 0],
    leadType: 'sine',
  },
  {
    id: 'misteri_candi',
    name: 'Misteri Candi',
    desc: 'Nuansa pentatonik hangat untuk teka-teki & pintu rahasia.',
    tempoBpm: 104,
    melody: [440.0, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 523.25, 0],
    bass: [110.0, 0, 164.81, 0, 146.83, 0, 164.81, 0, 110.0, 0, 130.81, 0, 146.83, 0, 164.81, 0],
    leadType: 'triangle',
  },
  {
    id: 'aksi_siber',
    name: 'Aksi Siber',
    desc: 'Tempo cepat bergaya arkade digital & speedrun.',
    tempoBpm: 146,
    melody: [587.33, 587.33, 698.46, 880.0, 783.99, 698.46, 659.25, 587.33, 523.25, 587.33, 698.46, 783.99, 880.0, 783.99, 698.46, 659.25],
    bass: [146.83, 146.83, 0, 146.83, 174.61, 174.61, 0, 174.61, 130.81, 130.81, 0, 130.81, 196.0, 196.0, 174.61, 146.83],
    leadType: 'square',
  },
  {
    id: 'pertarungan_boss',
    name: 'Pertarungan Boss',
    desc: 'Ketegangan dramatis untuk arena Boss & rintangan berat.',
    tempoBpm: 152,
    melody: [329.63, 349.23, 392.0, 329.63, 440.0, 392.0, 349.23, 329.63, 293.66, 329.63, 349.23, 392.0, 493.88, 440.0, 392.0, 349.23],
    bass: [82.41, 82.41, 123.47, 82.41, 110.0, 110.0, 98.0, 82.41, 73.42, 73.42, 110.0, 73.42, 123.47, 110.0, 98.0, 82.41],
    leadType: 'sawtooth',
  },
];

class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmMuted = false;
  private activeBgm: BgmPresetId = 'none';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private previewTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    if (muted) {
      this.clearBgmTimer();
    } else if (!this.bgmMuted && this.activeBgm !== 'none') {
      this.startBgm(this.activeBgm);
    }
  }

  public isMuted() {
    return this.muted;
  }

  public setBgmMuted(muted: boolean) {
    this.bgmMuted = muted;
    if (muted) {
      this.clearBgmTimer();
    } else if (!this.muted && this.activeBgm !== 'none') {
      this.startBgm(this.activeBgm);
    }
  }

  public isBgmMuted() {
    return this.bgmMuted;
  }

  public getActiveBgm(): BgmPresetId {
    return this.activeBgm;
  }

  private clearBgmTimer() {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.previewTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
  }

  public startBgm(presetId: BgmPresetId) {
    this.activeBgm = presetId;
    this.clearBgmTimer();
    if (presetId === 'none' || this.muted || this.bgmMuted || typeof window === 'undefined') {
      return;
    }
    const preset = BGM_PRESETS.find((p) => p.id === presetId);
    if (!preset || preset.melody.length === 0) return;

    this.bgmStep = 0;
    const stepMs = Math.max(115, Math.round((60 / preset.tempoBpm / 2) * 1000));
    const stepSec = Math.max(0.08, stepMs / 1000 - 0.02);

    const tick = () => {
      if (this.muted || this.bgmMuted || this.activeBgm !== presetId) return;
      const melFreq = preset.melody[this.bgmStep % preset.melody.length];
      const bassFreq = preset.bass[this.bgmStep % preset.bass.length];
      if (melFreq > 0) {
        const gain = preset.leadType === 'square' || preset.leadType === 'sawtooth' ? 0.018 : 0.028;
        this.playTone(melFreq, melFreq, stepSec, preset.leadType, gain, 0, true);
      }
      if (bassFreq > 0) {
        this.playTone(bassFreq, bassFreq, stepSec * 0.9, 'triangle', 0.024, 0, true);
      }
      this.bgmStep = (this.bgmStep + 1) % preset.melody.length;
    };

    tick();
    this.bgmTimer = window.setInterval(tick, stepMs);
  }

  public stopBgm() {
    this.activeBgm = 'none';
    this.clearBgmTimer();
  }

  public previewBgm(presetId: BgmPresetId) {
    this.clearBgmTimer();
    if (presetId === 'none' || this.muted || typeof window === 'undefined') return;
    const prevMuted = this.bgmMuted;
    this.bgmMuted = false;
    this.startBgm(presetId);
    this.previewTimer = window.setTimeout(() => {
      this.stopBgm();
      this.bgmMuted = prevMuted;
    }, 2600);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    gainLevel = 0.06,
    delay = 0,
    isBgm = false
  ) {
    if (this.muted) return;
    if (isBgm && this.bgmMuted) return;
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

  public switchToggle() {
    this.playTone(440, 660, 0.07, 'square', 0.05, 0);
    this.playTone(660, 880, 0.09, 'triangle', 0.06, 0.06);
  }

  public doorUnlock() {
    this.playTone(523.25, 523.25, 0.07, 'triangle', 0.06, 0);
    this.playTone(659.25, 659.25, 0.07, 'triangle', 0.06, 0.07);
    this.playTone(1046.5, 1046.5, 0.18, 'triangle', 0.07, 0.14);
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
