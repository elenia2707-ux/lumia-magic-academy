import type { BattleVfxStyle, ElementType } from '../types/game';

const SOUND_PREF_KEY = 'lumia_sound_prefs_v1';

export interface SoundPrefs {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
}

function loadPrefs(): SoundPrefs {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SoundPrefs>;
      return {
        bgmEnabled: parsed.bgmEnabled !== false,
        sfxEnabled: parsed.sfxEnabled !== false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { bgmEnabled: true, sfxEnabled: true };
}

function savePrefs(prefs: SoundPrefs): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

// MIDI note to Hz helper
function mtof(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Nostalgic 2005 Magic School Fantasy Waltz (G Major / E Minor Ellinia-inspired celesta + harp)
// 32 steps @ 330ms per eighth-note (~91 BPM)
const MELODY_NOTES: (number | null)[] = [
  74, null, 79, 81, 83, null, 79, null,
  76, null, 79, 78, 74, null, null, null,
  71, null, 74, 76, 79, null, 76, 74,
  76, null, 78, null, 74, null, null, null,
  79, null, 83, 86, 84, null, 83, 81,
  79, null, 76, 79, 78, null, null, null,
  76, null, 79, 81, 83, null, 81, 78,
  79, null, null, null, null, null, null, null,
];

// Gentle plucked harp arpeggio accompaniment (16-step chord progression repeated)
const HARP_ARPS: (number | null)[] = [
  55, 62, 67, 71, 55, 62, 67, 71, // Gmaj7
  52, 59, 64, 67, 52, 59, 64, 67, // Em7
  48, 55, 60, 64, 48, 55, 60, 64, // Cmaj7
  50, 57, 62, 66, 50, 57, 62, 66, // D
  55, 62, 67, 71, 52, 59, 64, 67, // G -> Em
  48, 55, 60, 64, 50, 57, 62, 66, // C -> D
  48, 55, 60, 64, 50, 57, 62, 66, // C -> D
  55, 62, 67, 71, 55, 62, 67, null, // G resolve
];

class LumiaSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private prefs: SoundPrefs = loadPrefs();
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private unlocked = false;
  private listeners = new Set<(prefs: SoundPrefs) => void>();

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopBgmLoop();
        } else if (this.unlocked && this.prefs.bgmEnabled) {
          this.startBgmLoop();
        }
      });
    }
  }

  getPrefs(): SoundPrefs {
    return { ...this.prefs };
  }

  subscribe(fn: (prefs: SoundPrefs) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = this.getPrefs();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 0.8);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  /** Call from first user gesture to unlock iOS Safari Web Audio cleanly */
  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    if (this.prefs.bgmEnabled && !document.hidden) {
      this.startBgmLoop();
    }
  }

  setBgmEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, bgmEnabled: enabled };
    savePrefs(this.prefs);
    if (enabled) {
      this.unlock();
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    this.emit();
  }

  setSfxEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, sfxEnabled: enabled };
    savePrefs(this.prefs);
    if (enabled) {
      this.unlock();
      this.playUiTap();
    }
    this.emit();
  }

  toggleAll(): void {
    const anyOn = this.prefs.bgmEnabled || this.prefs.sfxEnabled;
    const next = !anyOn;
    this.prefs = { bgmEnabled: next, sfxEnabled: next };
    savePrefs(this.prefs);
    if (next) {
      this.unlock();
      this.startBgmLoop();
      this.playUiTap();
    } else {
      this.stopBgmLoop();
    }
    this.emit();
  }

  private startBgmLoop(): void {
    if (this.bgmTimer !== null || !this.prefs.bgmEnabled) return;
    this.bgmTimer = window.setInterval(() => {
      if (!this.prefs.bgmEnabled || document.hidden) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.bgmStep % MELODY_NOTES.length;
      this.bgmStep += 1;
      const now = ctx.currentTime;

      // 1) Plucked warm harp accompaniment
      const harpMidi = HARP_ARPS[idx];
      if (harpMidi !== null) {
        this.playSoftTone(ctx, mtof(harpMidi), now, 0.55, 0.022, 'triangle', 1400);
      }

      // 2) Music-box celesta melody
      const melMidi = MELODY_NOTES[idx];
      if (melMidi !== null) {
        this.playSoftTone(ctx, mtof(melMidi), now, 0.68, 0.032, 'sine', 2800);
        // Subtle gentle overtone shimmer
        this.playSoftTone(ctx, mtof(melMidi + 12), now, 0.32, 0.008, 'sine', 3400);
      }
    }, 330);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playSoftTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    filterHz: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playFilteredNoise(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    peakGain: number,
    filterType: BiquadFilterType,
    startHz: number,
    endHz: number,
    q = 1.2
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(startHz, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  playUiTap(): void {
    if (!this.prefs.sfxEnabled || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.playSoftTone(ctx, 640, now, 0.055, 0.045, 'triangle', 1600);
  }

  playSpellSfx(element: ElementType, style: BattleVfxStyle, spellLevel = 1): void {
    if (!this.prefs.sfxEnabled || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const lvBoost = 1 + (Math.max(1, Math.min(3, spellLevel)) - 1) * 0.22;

    if (style === 'heal_aura' || style === 'shield_aura' || style === 'buff_aura') {
      const notes = style === 'shield_aura' ? [67, 71, 74, 79] : [64, 67, 71, 76];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.055, 0.34, 0.045 * lvBoost, 'sine', 2800);
      });
      return;
    }

    if (style === 'enemy_bolt') {
      // Gentle muted impact thump on hero
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.16);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }

    if (style === 'pet_orb') {
      // Cute cheerful pet chime + light sparkle
      this.playSoftTone(ctx, mtof(76), now, 0.14, 0.04, 'triangle', 2600);
      this.playSoftTone(ctx, mtof(83), now + 0.06, 0.2, 0.045, 'sine', 3200);
      return;
    }

    if (element === 'fire') {
      // Warm roaring whoosh + resonant ember boom
      this.playFilteredNoise(ctx, now, 0.34, 0.095 * lvBoost, 'bandpass', 950, 220, 1.1);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);
      g.gain.setValueAtTime(0.075 * lvBoost, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.03);
      osc.stop(now + 0.32);
      if (spellLevel >= 2) {
        this.playFilteredNoise(ctx, now + 0.08, 0.28, 0.055 * lvBoost, 'highpass', 1800, 600, 0.9);
      }
    } else if (element === 'ice') {
      // Sparkling glacial chime cascade + crisp frost shatter
      const notes = spellLevel >= 3 ? [79, 83, 86, 91, 95] : spellLevel === 2 ? [79, 83, 86, 91] : [79, 83, 86];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.04, 0.32, 0.045 * lvBoost, 'sine', 4200);
      });
      this.playFilteredNoise(ctx, now + 0.06, 0.22, 0.045 * lvBoost, 'highpass', 3200, 1400, 1.5);
    } else if (element === 'earth') {
      // Grounded stone rumble + warm emerald chime swell
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.26);
      g.gain.setValueAtTime(0.09 * lvBoost, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);

      const chord = spellLevel >= 2 ? [62, 66, 69, 74] : [62, 66, 69];
      chord.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + 0.03 + i * 0.04, 0.28, 0.038 * lvBoost, 'triangle', 2000);
      });
    } else {
      // Lightning: snappy electric crackle + bright zap arpeggio
      this.playFilteredNoise(ctx, now, 0.18, 0.085 * lvBoost, 'highpass', 2400, 900, 1.4);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2200, now);
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
      g.gain.setValueAtTime(0.045 * lvBoost, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);

      if (spellLevel >= 2) {
        this.playSoftTone(ctx, mtof(86), now + 0.05, 0.24, 0.04 * lvBoost, 'triangle', 3400);
      }
    }
  }

  playFanfare(kind: 'levelup' | 'lesson' | 'victory'): void {
    if (!this.prefs.sfxEnabled || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const seq =
      kind === 'victory'
        ? [67, 71, 74, 79, 83]
        : kind === 'levelup'
          ? [67, 71, 74, 79]
          : [64, 67, 71, 74];

    seq.forEach((midi, i) => {
      this.playSoftTone(ctx, mtof(midi), now + i * 0.08, 0.42, 0.055, 'triangle', 3000);
      this.playSoftTone(ctx, mtof(midi + 12), now + i * 0.08, 0.24, 0.018, 'sine', 3800);
    });
  }
}

export const soundEngine = new LumiaSoundEngine();
