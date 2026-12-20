import type { BattleVfxStyle, ElementType } from '../types/game';

const SOUND_PREF_KEY = 'lumia_sound_prefs_v1';

export type BgmTheme = 'campus' | 'dungeon' | 'boss' | 'astra';
export type BgmTrackMode = 'auto' | BgmTheme;

export interface SoundPrefs {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  bgmTrackMode: BgmTrackMode;
}

const VALID_TRACK_MODES = new Set<BgmTrackMode>(['auto', 'campus', 'dungeon', 'boss', 'astra']);

function clampVol(v: unknown, fallback = 0.85): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(1, v));
}

function loadPrefs(): SoundPrefs {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SoundPrefs>;
      return {
        bgmEnabled: parsed.bgmEnabled !== false,
        sfxEnabled: parsed.sfxEnabled !== false,
        bgmVolume: clampVol(parsed.bgmVolume, 0.85),
        sfxVolume: clampVol(parsed.sfxVolume, 0.85),
        bgmTrackMode:
          typeof parsed.bgmTrackMode === 'string' &&
          VALID_TRACK_MODES.has(parsed.bgmTrackMode as BgmTrackMode)
            ? (parsed.bgmTrackMode as BgmTrackMode)
            : 'auto',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.85,
    sfxVolume: 0.85,
    bgmTrackMode: 'auto',
  };
}

function savePrefs(prefs: SoundPrefs): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

function mtof(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Track 1: Grade 1 Nostalgic Campus Waltz (G Major / E Minor, bright celesta + warm harp)
const CAMPUS_MELODY: (number | null)[] = [
  74, null, 79, 81, 83, null, 79, null,
  76, null, 79, 78, 74, null, null, null,
  71, null, 74, 76, 79, null, 76, 74,
  76, null, 78, null, 74, null, null, null,
  79, null, 83, 86, 84, null, 83, 81,
  79, null, 76, 79, 78, null, null, null,
  76, null, 79, 81, 83, null, 81, 78,
  79, null, null, null, null, null, null, null,
];

const CAMPUS_HARP: (number | null)[] = [
  55, 62, 67, 71, 55, 62, 67, 71,
  52, 59, 64, 67, 52, 59, 64, 67,
  48, 55, 60, 64, 48, 55, 60, 64,
  50, 57, 62, 66, 50, 57, 62, 66,
  55, 62, 67, 71, 52, 59, 64, 67,
  48, 55, 60, 64, 50, 57, 62, 66,
  48, 55, 60, 64, 50, 57, 62, 66,
  55, 62, 67, 71, 55, 62, 67, null,
];

// Track 2: Grade 2 Dungeon Chamber Waltz (E Minor / B Minor, mysterious arcane strings & celesta)
const DUNGEON_MELODY: (number | null)[] = [
  71, null, 74, 76, 79, null, 78, null,
  76, null, 74, 71, 67, null, null, null,
  69, null, 72, 76, 74, null, 71, 69,
  71, null, 75, null, 71, null, null, null,
  76, null, 79, 83, 81, null, 79, 78,
  76, null, 74, 71, 75, null, null, null,
  72, null, 76, 79, 78, null, 75, 71,
  76, null, null, null, null, null, null, null,
];

const DUNGEON_HARP: (number | null)[] = [
  52, 59, 64, 67, 52, 59, 64, 67,
  48, 55, 60, 64, 48, 55, 60, 64,
  45, 52, 57, 60, 45, 52, 57, 60,
  47, 54, 59, 63, 47, 54, 59, 63,
  52, 59, 64, 67, 45, 52, 57, 60,
  48, 55, 60, 64, 47, 54, 59, 63,
  48, 55, 60, 64, 47, 54, 59, 63,
  52, 59, 64, 67, 52, 59, 64, null,
];

// Track 3: Boss / Raven Duel Chamber Theme (A Minor, crisp dramatic arpeggio)
const BOSS_MELODY: (number | null)[] = [
  69, null, 72, 76, 77, null, 76, 72,
  74, null, 72, 71, 69, null, 64, null,
  69, 72, 76, 79, 81, null, 79, 76,
  77, null, 76, 74, 76, null, null, null,
  81, null, 79, 77, 76, null, 74, 72,
  74, null, 71, 68, 71, null, null, null,
  72, null, 74, 76, 79, null, 76, 74,
  69, null, 72, null, 69, null, null, null,
];

const BOSS_HARP: (number | null)[] = [
  45, 52, 57, 60, 45, 52, 57, 60,
  50, 57, 62, 65, 47, 52, 56, 59,
  45, 52, 57, 60, 48, 55, 60, 64,
  41, 48, 53, 57, 44, 52, 56, 59,
  45, 52, 57, 60, 50, 57, 62, 65,
  47, 53, 59, 62, 44, 52, 56, 59,
  41, 48, 53, 57, 44, 52, 56, 59,
  45, 52, 57, 60, 45, 52, 57, null,
];

// Track 4: Grade 3 Starlight Observatory / Astra Finale Waltz (D Minor / F Major celestial harp & chime)
const ASTRA_MELODY: (number | null)[] = [
  74, null, 77, 81, 86, null, 84, 81,
  82, null, 81, 79, 77, null, 74, null,
  76, null, 79, 81, 84, null, 81, 79,
  77, null, 76, 74, 73, null, null, null,
  74, null, 81, 84, 86, null, 88, 86,
  84, null, 81, 77, 79, null, null, null,
  77, null, 81, 82, 84, null, 81, 76,
  74, null, 77, null, 86, null, null, null,
];

const ASTRA_HARP: (number | null)[] = [
  50, 57, 62, 65, 50, 57, 62, 65,
  46, 53, 58, 62, 46, 53, 58, 62,
  48, 55, 60, 64, 48, 55, 60, 64,
  45, 52, 57, 61, 45, 52, 57, 61,
  50, 57, 62, 65, 53, 60, 65, 69,
  48, 55, 60, 64, 43, 50, 55, 58,
  46, 53, 58, 62, 45, 52, 57, 61,
  50, 57, 62, 65, 50, 57, 62, null,
];

class LumiaSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private prefs: SoundPrefs = loadPrefs();
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private nextNoteTime = 0;
  private theme: BgmTheme = 'campus';
  private unlocked = false;
  private listeners = new Set<(prefs: SoundPrefs) => void>();

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopBgmLoop();
        } else if (this.unlocked) {
          this.ensureContext();
          if (this.prefs.bgmEnabled) {
            this.startBgmLoop();
          }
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
    if ((this.ctx.state as string) !== 'running') {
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

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    if (this.prefs.bgmEnabled && !document.hidden) {
      this.startBgmLoop();
    }
  }

  private getEffectiveTheme(): BgmTheme {
    return this.prefs.bgmTrackMode === 'auto' ? this.theme : this.prefs.bgmTrackMode;
  }

  setTheme(nextTheme: BgmTheme): void {
    if (this.theme === nextTheme) return;
    this.theme = nextTheme;
    if (this.prefs.bgmTrackMode !== 'auto') return;
    this.bgmStep = 0;
    if (this.bgmTimer !== null) {
      this.stopBgmLoop();
      if (this.prefs.bgmEnabled && !document.hidden) {
        this.startBgmLoop();
      }
    }
  }

  setBgmTrackMode(mode: BgmTrackMode): void {
    this.prefs = { ...this.prefs, bgmTrackMode: mode };
    savePrefs(this.prefs);
    this.bgmStep = 0;
    if (this.bgmTimer !== null) {
      this.stopBgmLoop();
      if (this.prefs.bgmEnabled && !document.hidden) {
        this.startBgmLoop();
      }
    }
    this.emit();
  }

  setBgmVolume(vol: number): void {
    this.prefs = { ...this.prefs, bgmVolume: clampVol(vol, 0.85) };
    savePrefs(this.prefs);
    this.emit();
  }

  setSfxVolume(vol: number): void {
    this.prefs = { ...this.prefs, sfxVolume: clampVol(vol, 0.85) };
    savePrefs(this.prefs);
    this.emit();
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
    this.prefs = { ...this.prefs, bgmEnabled: next, sfxEnabled: next };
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

  private getStepSec(theme: BgmTheme): number {
    if (theme === 'boss') return 0.275;
    if (theme === 'astra') return 0.3;
    if (theme === 'dungeon') return 0.34;
    return 0.33;
  }

  private scheduleBgmStep(ctx: AudioContext, playAt: number, eff: BgmTheme): void {
    const vol = this.prefs.bgmVolume;
    const melody =
      eff === 'astra'
        ? ASTRA_MELODY
        : eff === 'boss'
          ? BOSS_MELODY
          : eff === 'dungeon'
            ? DUNGEON_MELODY
            : CAMPUS_MELODY;
    const harp =
      eff === 'astra'
        ? ASTRA_HARP
        : eff === 'boss'
          ? BOSS_HARP
          : eff === 'dungeon'
            ? DUNGEON_HARP
            : CAMPUS_HARP;

    const idx = this.bgmStep % melody.length;
    this.bgmStep += 1;

    const harpMidi = harp[idx];
    if (harpMidi !== null) {
      const harpGain = (eff === 'boss' ? 0.028 : eff === 'astra' ? 0.025 : 0.022) * vol;
      const harpFilter = eff === 'dungeon' ? 1150 : eff === 'astra' ? 1750 : 1450;
      this.playSoftTone(ctx, mtof(harpMidi), playAt, 0.54, harpGain, 'triangle', harpFilter);
    }

    const melMidi = melody[idx];
    if (melMidi !== null) {
      const oscType: OscillatorType = eff === 'boss' ? 'triangle' : 'sine';
      const melFilter = eff === 'dungeon' ? 2300 : eff === 'astra' ? 3200 : 2800;
      this.playSoftTone(ctx, mtof(melMidi), playAt, 0.68, 0.032 * vol, oscType, melFilter);
      this.playSoftTone(
        ctx,
        mtof(melMidi + 12),
        playAt,
        eff === 'astra' ? 0.42 : 0.3,
        (eff === 'astra' ? 0.011 : 0.008) * vol,
        'sine',
        3800
      );
    }
  }

  private startBgmLoop(): void {
    if (this.bgmTimer !== null || !this.prefs.bgmEnabled) return;
    const initialCtx = this.ensureContext();
    this.nextNoteTime = initialCtx ? initialCtx.currentTime + 0.04 : 0;

    const LOOKAHEAD_SEC = 0.12;
    this.bgmTimer = window.setInterval(() => {
      if (!this.prefs.bgmEnabled || document.hidden || this.prefs.bgmVolume <= 0.01) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const eff = this.getEffectiveTheme();
      const stepSec = this.getStepSec(eff);

      if (this.nextNoteTime < ctx.currentTime - 0.1) {
        this.nextNoteTime = ctx.currentTime + 0.03;
      }

      let guard = 0;
      while (this.nextNoteTime < ctx.currentTime + LOOKAHEAD_SEC && guard < 4) {
        this.scheduleBgmStep(ctx, this.nextNoteTime, eff);
        this.nextNoteTime += stepSec;
        guard += 1;
      }
    }, 60);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.nextNoteTime = 0;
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
    if (peakGain <= 0.0001) return;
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
    if (!this.noiseBuffer || peakGain <= 0.0001) return;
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
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.playSoftTone(ctx, 640, now, 0.055, 0.045 * this.prefs.sfxVolume, 'triangle', 1600);
  }

  playSpellSfx(
    element: ElementType,
    style: BattleVfxStyle,
    spellLevel = 1,
    spellTier = 1
  ): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const sfxVol = this.prefs.sfxVolume;
    const impactLv = spellLevel >= 20 ? 3 : spellLevel >= 10 ? 2 : 1;
    const lvBoost =
      (1 + (impactLv - 1) * 0.22) *
      (spellTier >= 5
        ? 1.42
        : spellTier >= 4
          ? 1.34
          : spellTier >= 3
            ? 1.28
            : spellTier >= 2
              ? 1.18
              : 1.0) *
      sfxVol;

    // Tier-2..5 Arcane sub-bass resonance layer (deep cinematic weight without loudness clipping)
    if (spellTier >= 2 && style !== 'enemy_bolt') {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      const subDur = spellTier >= 5 ? 0.78 : spellTier >= 3 ? 0.56 : 0.42;
      sub.frequency.setValueAtTime(spellTier >= 5 ? 118 : spellTier >= 3 ? 105 : 92, now);
      sub.frequency.exponentialRampToValueAtTime(spellTier >= 5 ? 28 : spellTier >= 3 ? 32 : 36, now + subDur);
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime((spellTier >= 5 ? 0.16 : spellTier >= 3 ? 0.13 : 0.11) * sfxVol, now + 0.03);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + subDur + 0.02);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + subDur + 0.05);
    }

    // Tier-3..5 Celestial Starlight Chime Shimmer (6th-Job Origin adds grand octave chord!)
    if (spellTier >= 3 && style !== 'enemy_bolt') {
      const notes = spellTier >= 5 ? [74, 79, 83, 86, 91, 95, 98, 103] : [81, 86, 90, 93, 98];
      notes.forEach((midi, i) => {
        this.playSoftTone(
          ctx,
          mtof(midi),
          now + 0.03 + i * (spellTier >= 5 ? 0.036 : 0.032),
          spellTier >= 5 ? 0.62 : 0.45,
          (spellTier >= 5 ? 0.04 : 0.032) * sfxVol,
          'sine',
          5200
        );
      });
    }

    if (style === 'heal_aura' || style === 'shield_aura' || style === 'buff_aura') {
      const notes = style === 'shield_aura' ? [67, 71, 74, 79] : [64, 67, 71, 76];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.055, 0.34, 0.045 * lvBoost, 'sine', 2800);
      });
      return;
    }

    if (style === 'enemy_bolt') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(spellTier >= 2 ? 210 : 160, now);
      osc.frequency.exponentialRampToValueAtTime(spellTier >= 2 ? 45 : 62, now + 0.2);
      g.gain.setValueAtTime((spellTier >= 2 ? 0.095 : 0.06) * sfxVol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (style === 'pet_orb') {
      this.playSoftTone(ctx, mtof(76), now, 0.14, 0.04 * sfxVol, 'triangle', 2600);
      this.playSoftTone(ctx, mtof(83), now + 0.06, 0.2, 0.045 * sfxVol, 'sine', 3200);
      return;
    }

    if (element === 'fire') {
      this.playFilteredNoise(ctx, now, 0.36, 0.095 * lvBoost, 'bandpass', 950, 200, 1.1);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.3);
      g.gain.setValueAtTime(0.075 * lvBoost, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + 0.03);
      osc.stop(now + 0.34);
      if (impactLv >= 2 || spellTier >= 2) {
        this.playFilteredNoise(ctx, now + 0.08, 0.3, 0.055 * lvBoost, 'highpass', 1800, 560, 0.9);
      }
    } else if (element === 'ice') {
      const notes =
        spellTier >= 2
          ? [76, 79, 83, 86, 91, 95]
          : impactLv >= 3
            ? [79, 83, 86, 91, 95]
            : impactLv === 2
              ? [79, 83, 86, 91]
              : [79, 83, 86];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.038, 0.34, 0.044 * lvBoost, 'sine', 4200);
      });
      this.playFilteredNoise(ctx, now + 0.06, 0.24, 0.045 * lvBoost, 'highpass', 3200, 1400, 1.5);
    } else if (element === 'earth') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.3);
      g.gain.setValueAtTime(0.09 * lvBoost, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);

      const chord = spellTier >= 2 ? [57, 62, 66, 69, 74] : impactLv >= 2 ? [62, 66, 69, 74] : [62, 66, 69];
      chord.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + 0.03 + i * 0.038, 0.3, 0.038 * lvBoost, 'triangle', 2000);
      });
    } else {
      this.playFilteredNoise(ctx, now, 0.2, 0.085 * lvBoost, 'highpass', 2400, 900, 1.4);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2200, now);
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.18);
      g.gain.setValueAtTime(0.045 * lvBoost, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);

      if (impactLv >= 2 || spellTier >= 2) {
        this.playSoftTone(ctx, mtof(86), now + 0.05, 0.26, 0.042 * lvBoost, 'triangle', 3400);
      }
      if (spellTier >= 2) {
        this.playSoftTone(ctx, mtof(91), now + 0.11, 0.24, 0.038 * lvBoost, 'sine', 3800);
      }
    }
  }

  playOriginHitSfx(
    element: ElementType,
    hitIndex: number,
    totalHits: number,
    isFinisher: boolean
  ): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const sfxVol = this.prefs.sfxVolume;

    const baseScale: Record<ElementType, number[]> = {
      fire: [62, 66, 69, 74, 78, 86],
      ice: [67, 71, 74, 79, 83, 91],
      earth: [60, 64, 67, 72, 76, 84],
      lightning: [64, 68, 71, 76, 80, 88],
    };
    const notes = baseScale[element];
    const idx = Math.max(0, Math.min(notes.length - 1, hitIndex - 1));
    const midi = notes[idx];

    if (isFinisher) {
      // Grand climax sub-drop + golden constellation chord!
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(132, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.65);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.18 * sfxVol, now + 0.025);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      sub.connect(subG);
      subG.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.72);

      this.playFilteredNoise(ctx, now, 0.42, 0.12 * sfxVol, 'bandpass', 1650, 320, 1.0);
      [midi - 12, midi, midi + 4, midi + 7, midi + 12].forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.024, 0.56, 0.055 * sfxVol, 'triangle', 4800);
      });
      return;
    }

    // Crisp rhythmic ascending multi-hit strike (타-다-다-다-당!)
    const progress = hitIndex / Math.max(1, totalHits);
    const punch = ctx.createOscillator();
    const punchG = ctx.createGain();
    punch.type = element === 'lightning' ? 'sawtooth' : 'triangle';
    punch.frequency.setValueAtTime(210 + hitIndex * 34, now);
    punch.frequency.exponentialRampToValueAtTime(56, now + 0.16);
    punchG.gain.setValueAtTime((0.08 + progress * 0.03) * sfxVol, now);
    punchG.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    punch.connect(punchG);
    punchG.connect(ctx.destination);
    punch.start(now);
    punch.stop(now + 0.2);

    this.playFilteredNoise(
      ctx,
      now,
      0.16,
      0.075 * sfxVol,
      element === 'ice' || element === 'lightning' ? 'highpass' : 'bandpass',
      element === 'fire' ? 1150 : 2400,
      580,
      1.2
    );
    this.playSoftTone(ctx, mtof(midi), now + 0.01, 0.26, 0.05 * sfxVol, 'sine', 4200);
    this.playSoftTone(ctx, mtof(midi + 12), now + 0.028, 0.22, 0.03 * sfxVol, 'triangle', 5000);
  }

  playFanfare(kind: 'levelup' | 'lesson' | 'victory' | 'origin'): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const sfxVol = this.prefs.sfxVolume;

    const seq =
      kind === 'origin'
        ? [62, 69, 74, 78, 81, 86, 90]
        : kind === 'victory'
          ? [67, 71, 74, 79, 83]
          : kind === 'levelup'
            ? [67, 71, 74, 79]
            : [64, 67, 71, 74];

    const step = kind === 'origin' ? 0.055 : 0.08;
    seq.forEach((midi, i) => {
      this.playSoftTone(ctx, mtof(midi), now + i * step, 0.48, 0.058 * sfxVol, 'triangle', 3400);
      this.playSoftTone(ctx, mtof(midi + 12), now + i * step, 0.3, 0.022 * sfxVol, 'sine', 4400);
    });
  }
}

export const soundEngine = new LumiaSoundEngine();
