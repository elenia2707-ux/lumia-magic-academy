import type { BattleVfxStyle, BossSkillRank, ElementType } from '../types/game';

const SOUND_PREF_KEY = 'lumia_sound_prefs_v1';

export type BgmTheme =
  | 'campus'
  | 'dungeon'
  | 'boss'
  | 'astra'
  | 'abyss'
  | 'genesis'
  | 'tower_trial'
  | 'fairy_garden'
  | 'demon_realm'
  | 'malleus_finale'
  | 'aetheria_sky'
  | 'empyrean_seraph'
  | 'starsea_voyage'
  | 'eternal_dawn_finale'
  | 'tirnanog_fae_waltz'
  | 'four_seasons_crown';
export type BgmTrackMode = 'auto' | BgmTheme;

export const BGM_THEMES: readonly BgmTheme[] = [
  'campus',
  'dungeon',
  'boss',
  'astra',
  'abyss',
  'genesis',
  'tower_trial',
  'fairy_garden',
  'demon_realm',
  'malleus_finale',
  'aetheria_sky',
  'empyrean_seraph',
  'starsea_voyage',
  'eternal_dawn_finale',
  'tirnanog_fae_waltz',
  'four_seasons_crown',
] as const;

export const BGM_THEME_LABELS: Record<BgmTheme, string> = {
  campus: '🏫 1학년 캠퍼스',
  dungeon: '🌙 2학년 던전',
  boss: '⚔️ 보스 결투',
  astra: '🌟 3학년 아스트라',
  abyss: '🌌 심연의 시간회랑',
  genesis: '✨ 창세의 성좌제단',
  tower_trial: '⏳ 시계탑 성좌시련',
  fairy_garden: '🌿 요정 연못과 부유정원',
  demon_realm: '🌑 마계 전선 진군가',
  malleus_finale: '👑 칠흑 마왕성 대성당',
  aetheria_sky: '☁️ 천공 부유대륙 에테리아',
  empyrean_seraph: '🕊️ 에테리아 천상 왕좌',
  starsea_voyage: '🌌 별바다 성좌 항해',
  eternal_dawn_finale: '🌅 영원한 새벽 창세신',
  tirnanog_fae_waltz: '🧚 티르 나 노그 요정 원무곡',
  four_seasons_crown: '🌸 태초 사계절의 화관 왕좌',
};

export interface SoundPrefs {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  bgmTrackMode: BgmTrackMode;
}

const VALID_TRACK_MODES = new Set<BgmTrackMode>(['auto', ...BGM_THEMES]);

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

// Track 1: Grade 1 Nostalgic Campus Waltz (G Major / E Minor, bright celesta + flute counter + warm harp + pizzicato bass)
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

const CAMPUS_COUNTER: (number | null)[] = [
  67, null, 71, null, 67, null, 62, 66,
  59, null, 64, 62, 59, null, 64, 67,
  64, null, 67, 64, 60, null, 64, 62,
  66, null, 69, null, 66, null, 62, 66,
  71, null, 67, null, 67, null, 64, 66,
  64, null, 60, 64, 62, null, 66, 69,
  60, null, 64, 67, 69, null, 66, 62,
  67, null, 71, null, 74, null, 71, null,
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

const CAMPUS_BASS: (number | null)[] = [
  43, null, null, null, 47, null, null, null,
  40, null, null, null, 47, null, null, null,
  48, null, null, null, 43, null, null, null,
  38, null, null, null, 45, null, null, null,
  43, null, null, null, 40, null, null, null,
  48, null, null, null, 38, null, null, null,
  48, null, null, null, 38, null, null, null,
  43, null, null, null, 38, null, 43, null,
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

const DUNGEON_COUNTER: (number | null)[] = [
  64, null, null, null, 67, null, 66, 64,
  60, null, 64, null, 60, null, 55, 59,
  60, null, 64, null, 62, null, 57, 60,
  59, null, 63, null, 66, null, 63, null,
  67, null, 64, null, 64, null, 60, 64,
  60, null, 64, null, 63, null, 59, 63,
  64, null, 60, null, 63, null, 59, 63,
  64, null, 67, null, 71, null, 67, null,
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

const DUNGEON_BASS: (number | null)[] = [
  40, null, null, null, 47, null, null, null,
  36, null, null, null, 43, null, null, null,
  45, null, null, null, 40, null, null, null,
  47, null, null, null, 42, null, null, null,
  40, null, null, null, 45, null, null, null,
  36, null, null, null, 47, null, null, null,
  36, null, null, null, 47, null, null, null,
  40, null, null, null, 47, null, 40, null,
];

// Track 3: Boss / Raven Duel Chamber Theme (A Minor, crisp dramatic harpsichord arpeggio & timpani pulse)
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

const BOSS_COUNTER: (number | null)[] = [
  60, null, 64, null, 64, null, 60, 57,
  65, null, 62, null, 64, null, 59, 56,
  64, null, 69, null, 67, null, 64, 60,
  65, null, 60, null, 64, null, 68, 64,
  69, null, 64, null, 65, null, 62, 57,
  62, null, 65, null, 64, null, 68, 71,
  60, null, 65, null, 68, null, 64, 59,
  64, null, 60, null, 57, null, 64, null,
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

const BOSS_BASS: (number | null)[] = [
  45, null, 45, null, 45, null, 40, null,
  38, null, 45, null, 40, null, 44, null,
  45, null, 45, null, 48, null, 43, null,
  41, null, 41, null, 40, null, 44, null,
  45, null, 45, null, 38, null, 41, null,
  47, null, 41, null, 40, null, 44, null,
  41, null, 45, null, 40, null, 44, null,
  45, null, 40, null, 45, null, null, null,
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

const ASTRA_COUNTER: (number | null)[] = [
  65, null, 69, null, 74, null, 69, 65,
  62, null, 65, null, 70, null, 65, 62,
  64, null, 67, null, 72, null, 67, 64,
  64, null, 69, null, 61, null, 64, 69,
  69, null, 65, null, 72, null, 69, 65,
  67, null, 64, null, 62, null, 67, 70,
  62, null, 65, null, 64, null, 61, 64,
  65, null, 69, null, 62, null, 69, null,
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

const ASTRA_BASS: (number | null)[] = [
  38, null, null, null, 45, null, null, null,
  46, null, null, null, 41, null, null, null,
  48, null, null, null, 43, null, null, null,
  45, null, null, null, 40, null, null, null,
  38, null, null, null, 41, null, null, null,
  48, null, null, null, 43, null, null, null,
  46, null, null, null, 45, null, null, null,
  38, null, null, null, 45, null, 38, null,
];

// Track 5: Post-Grad 4-1 & 4-2 Abyss Archive & Temporal Rift Nocturne
// C# Minor / E Major crystalline music-box & frozen-pendulum nocturne (2005 Temple of Time nostalgia)
const ABYSS_MELODY: (number | null)[] = [
  73, null, 76, 80, 83, null, 80, 78,
  76, null, 75, 73, 68, null, null, null,
  69, null, 73, 76, 80, null, 78, 76,
  75, null, 76, 78, 75, null, null, null,
  76, null, 80, 83, 85, null, 83, 80,
  81, null, 80, 76, 78, null, 75, null,
  73, null, 76, 78, 80, null, 75, 76,
  73, null, 68, null, 73, null, null, null,
];

const ABYSS_COUNTER: (number | null)[] = [
  64, null, 68, null, 64, null, 61, 64,
  60, null, 63, null, 63, null, 60, 56,
  61, null, 64, null, 64, null, 68, 64,
  63, null, 66, null, 68, null, 63, 60,
  68, null, 64, null, 68, null, 64, 61,
  64, null, 61, null, 63, null, 66, 63,
  61, null, 64, null, 63, null, 60, 63,
  64, null, 68, null, 61, null, 64, null,
];

const ABYSS_HARP: (number | null)[] = [
  49, 56, 61, 64, 49, 56, 61, 64,
  44, 51, 56, 60, 44, 51, 56, 60,
  45, 52, 57, 61, 52, 59, 64, 68,
  47, 54, 59, 63, 44, 51, 56, 60,
  52, 59, 64, 68, 49, 56, 61, 64,
  45, 52, 57, 61, 47, 54, 59, 63,
  49, 56, 61, 64, 44, 51, 56, 60,
  49, 56, 61, 64, 49, 56, 61, null,
];

const ABYSS_BASS: (number | null)[] = [
  37, null, null, null, 49, null, null, null,
  44, null, null, null, 39, null, null, null,
  45, null, null, null, 40, null, null, null,
  47, null, null, null, 44, null, null, null,
  40, null, null, null, 49, null, null, null,
  45, null, null, null, 47, null, null, null,
  37, null, null, null, 44, null, null, null,
  37, null, null, null, null, null, null, null,
];

// Track 6: Zone 4-3 Genesis Constellation Altar & Grand Trial Boss Hymn
// F# Minor -> D Major / A Major soaring celestial cathedral hymn
const GENESIS_MELODY: (number | null)[] = [
  78, null, 81, 85, 86, null, 85, 81,
  80, null, 81, 83, 78, null, 73, null,
  74, null, 78, 81, 85, null, 83, 80,
  81, null, 78, 76, 77, null, null, null,
  78, 81, 85, 88, 90, null, 88, 85,
  86, null, 85, 81, 83, null, 80, null,
  78, null, 81, 83, 85, null, 80, 81,
  78, null, 73, null, 78, null, null, null,
];

const GENESIS_COUNTER: (number | null)[] = [
  66, null, 69, null, 66, null, 62, 66,
  64, null, 68, null, 66, null, 61, 66,
  62, null, 66, null, 68, null, 64, 68,
  69, null, 64, null, 65, null, 68, 61,
  69, null, 66, null, 73, null, 69, 64,
  66, null, 62, null, 68, null, 64, 68,
  66, null, 61, null, 65, null, 68, 65,
  66, null, 69, null, 73, null, 69, null,
];

const GENESIS_HARP: (number | null)[] = [
  42, 49, 54, 57, 50, 57, 62, 66,
  40, 47, 52, 56, 42, 49, 54, 57,
  50, 57, 62, 66, 40, 47, 52, 56,
  45, 52, 57, 61, 49, 56, 61, 65,
  42, 49, 54, 57, 45, 52, 57, 61,
  50, 57, 62, 66, 40, 47, 52, 56,
  42, 49, 54, 57, 49, 56, 61, 65,
  42, 49, 54, 57, 42, 49, 54, null,
];

const GENESIS_BASS: (number | null)[] = [
  42, null, null, null, 38, null, null, null,
  40, null, null, null, 42, null, null, null,
  38, null, null, null, 40, null, null, null,
  45, null, null, null, 37, null, null, null,
  42, null, null, null, 45, null, null, null,
  38, null, null, null, 40, null, null, null,
  42, null, null, null, 37, null, null, null,
  42, null, null, null, null, null, null, null,
];

// Track 7: Infinite Clocktower Trial Ascent Waltz
// G Minor / Bb Major brisk clockwork-gear chrono-waltz (2005 Ludibrium Clocktower energy)
const TOWER_TRIAL_MELODY: (number | null)[] = [
  74, 79, 82, null, 81, 79, 77, null,
  75, null, 79, 77, 74, null, 70, null,
  72, 75, 79, null, 77, 75, 74, 72,
  74, null, 78, null, 74, null, null, null,
  79, 82, 86, null, 84, 82, 81, 79,
  77, null, 82, 79, 75, null, 74, null,
  72, 75, 79, 81, 82, null, 78, 81,
  79, null, 74, null, 79, null, null, null,
];

const TOWER_TRIAL_COUNTER: (number | null)[] = [
  67, null, 62, null, 65, null, 60, 65,
  63, null, 67, null, 62, null, 58, 62,
  63, null, 60, null, 65, null, 60, 57,
  62, null, 66, null, 69, null, 66, 62,
  67, null, 62, null, 70, null, 65, 62,
  65, null, 60, null, 63, null, 67, 63,
  60, null, 63, null, 66, null, 62, 66,
  67, null, 62, null, 58, null, 62, null,
];

const TOWER_TRIAL_HARP: (number | null)[] = [
  43, 50, 55, 58, 41, 48, 53, 57,
  39, 46, 51, 55, 43, 50, 55, 58,
  48, 55, 60, 63, 41, 48, 53, 57,
  38, 45, 50, 54, 38, 45, 50, 54,
  43, 50, 55, 58, 46, 53, 58, 62,
  41, 48, 53, 57, 39, 46, 51, 55,
  48, 55, 60, 63, 38, 45, 50, 54,
  43, 50, 55, 58, 43, 50, 55, null,
];

const TOWER_TRIAL_BASS: (number | null)[] = [
  43, null, null, null, 41, null, null, null,
  39, null, null, null, 43, null, null, null,
  48, null, null, null, 41, null, null, null,
  38, null, null, null, 42, null, null, null,
  43, null, null, null, 46, null, null, null,
  41, null, null, null, 39, null, null, null,
  36, null, null, null, 38, null, null, null,
  43, null, null, null, null, null, null, null,
];

// Track 8 (v7.0 NEW): Fairy Pond & Floating Garden Waltz
// F Major / D Minor lyrical celesta music-box, warm flute counter & acoustic lute waltz
const FAIRY_GARDEN_MELODY: (number | null)[] = [
  77, null, 81, 84, 81, null, 79, 76,
  77, null, 74, 72, 72, null, 69, null,
  74, null, 77, 79, 81, null, 77, 72,
  74, null, 79, 77, 76, null, null, null,
  81, null, 82, 84, 86, null, 84, 79,
  84, null, 81, 79, 77, null, 74, null,
  74, null, 77, 81, 79, null, 76, 74,
  77, null, null, null, 81, null, null, null,
];

const FAIRY_GARDEN_COUNTER: (number | null)[] = [
  69, null, 72, null, 67, null, 64, 67,
  65, null, 62, null, 60, null, 64, 67,
  62, null, 65, null, 65, null, 60, 64,
  62, null, 58, null, 60, null, 64, 67,
  65, null, 69, null, 67, null, 72, 67,
  67, null, 64, null, 62, null, 65, 69,
  58, null, 62, null, 62, null, 64, 60,
  69, null, 65, null, 64, null, 69, null,
];

const FAIRY_GARDEN_HARP: (number | null)[] = [
  53, 60, 64, 69, 52, 55, 60, 64,
  50, 57, 60, 65, 45, 52, 55, 60,
  46, 53, 57, 62, 45, 53, 57, 60,
  43, 50, 53, 58, 48, 55, 58, 64,
  46, 53, 57, 62, 48, 55, 60, 64,
  45, 52, 55, 60, 50, 57, 60, 65,
  43, 50, 53, 58, 48, 55, 58, 62,
  53, 60, 65, 69, 53, 60, 64, null,
];

const FAIRY_GARDEN_BASS: (number | null)[] = [
  41, null, null, null, 40, null, null, null,
  38, null, null, null, 45, null, null, null,
  46, null, null, null, 45, null, null, null,
  43, null, null, null, 48, null, null, null,
  46, null, null, null, 48, null, null, null,
  45, null, null, null, 38, null, null, null,
  43, null, null, null, 36, null, null, null,
  41, null, null, null, 41, null, null, null,
];

// Track 9 (v7.0 NEW): Demon Realm Frontline March
// D Harmonic Minor dark gothic harpsichord, string ostinato & thunderous timpani march
const DEMON_REALM_MELODY: (number | null)[] = [
  74, 74, 77, 76, 74, null, 69, null,
  70, null, 74, 73, 69, null, 64, null,
  79, 77, 74, 70, 74, null, 77, null,
  76, null, 70, 76, 73, null, 69, null,
  81, 81, 82, 81, 79, null, 76, 79,
  82, null, 81, 79, 81, null, 73, null,
  79, 77, 74, 70, 73, null, 76, 79,
  74, null, 69, null, 74, null, null, null,
];

const DEMON_REALM_COUNTER: (number | null)[] = [
  62, null, 65, null, 62, null, 57, 61,
  58, null, 62, null, 61, null, 55, 61,
  62, null, 58, null, 62, null, 65, 62,
  55, null, 64, null, 61, null, 55, 57,
  65, null, 69, null, 64, null, 60, 64,
  62, null, 65, null, 64, null, 61, 57,
  58, null, 62, null, 61, null, 64, 67,
  62, null, 57, null, 62, null, 65, null,
];

const DEMON_REALM_HARP: (number | null)[] = [
  50, 57, 62, 65, 50, 57, 62, 65,
  46, 53, 58, 62, 45, 52, 55, 61,
  43, 50, 55, 58, 50, 57, 62, 65,
  40, 46, 52, 55, 45, 52, 55, 61,
  50, 57, 62, 65, 48, 55, 60, 64,
  46, 53, 58, 62, 45, 52, 57, 61,
  43, 50, 55, 58, 45, 52, 55, 61,
  50, 57, 62, 65, 50, 57, 62, null,
];

const DEMON_REALM_BASS: (number | null)[] = [
  38, null, 38, null, 45, null, 38, null,
  46, null, 46, null, 45, null, 33, null,
  43, null, 43, null, 38, null, 45, null,
  40, null, 40, null, 33, null, 45, null,
  38, null, 45, null, 48, null, 43, null,
  46, null, 41, null, 45, null, 33, null,
  43, null, 43, null, 33, null, 45, null,
  38, null, 45, null, 38, null, null, null,
];

// Track 10 (v7.0 NEW): Obsidian Demon Castle Cathedral (Malleus Finale)
// C Harmonic Minor grand cathedral pipe-organ, celestial choir pad & monumental pedal timpani
const MALLEUS_FINALE_MELODY: (number | null)[] = [
  72, null, 75, 79, 83, null, 79, 74,
  80, null, 79, 75, 79, null, 74, null,
  80, 84, 80, 77, 79, null, 75, null,
  74, null, 77, 80, 83, null, 79, null,
  87, null, 86, 82, 86, null, 82, 77,
  84, null, 80, 75, 83, null, 79, 74,
  80, 77, 72, 77, 79, null, 83, 86,
  84, null, 79, null, 72, null, null, null,
];

const MALLEUS_FINALE_COUNTER: (number | null)[] = [
  63, null, 67, null, 67, null, 62, 59,
  68, null, 63, null, 62, null, 59, 62,
  65, null, 68, null, 67, null, 63, 60,
  62, null, 65, null, 67, null, 62, 59,
  67, null, 70, null, 65, null, 62, 65,
  68, null, 63, null, 67, null, 62, 59,
  65, null, 68, null, 67, null, 71, 67,
  67, null, 63, null, 60, null, 63, null,
];

const MALLEUS_FINALE_HARP: (number | null)[] = [
  48, 55, 60, 63, 47, 55, 59, 62,
  44, 51, 56, 60, 43, 50, 55, 59,
  41, 48, 53, 56, 48, 55, 60, 63,
  50, 56, 60, 62, 43, 50, 55, 59,
  51, 58, 63, 67, 46, 53, 58, 62,
  44, 51, 56, 60, 43, 50, 55, 59,
  41, 48, 53, 56, 43, 50, 55, 59,
  48, 55, 60, 63, 48, 55, 60, null,
];

const MALLEUS_FINALE_BASS: (number | null)[] = [
  36, null, 36, null, 35, null, 43, null,
  32, null, 44, null, 31, null, 43, null,
  41, null, 41, null, 36, null, 43, null,
  38, null, 44, null, 31, null, 43, null,
  39, null, 46, null, 34, null, 41, null,
  32, null, 44, null, 31, null, 43, null,
  41, null, 44, null, 31, null, 43, null,
  36, null, 43, null, 36, null, null, null,
];

// Track 11 (v11.0 NEW): Sky-Continent Aetheria Cloud Harbor Waltz
// C Major / A Minor soaring celesta, flute counter, crystalline harp & warm airy bass
const AETHERIA_SKY_MELODY: (number | null)[] = [
  79, null, 84, 88, 86, null, 84, 81,
  79, null, 76, 79, 81, null, 74, null,
  76, null, 79, 84, 88, null, 86, 84,
  83, null, 84, 86, 79, null, null, null,
  84, null, 88, 91, 89, null, 88, 84,
  86, null, 84, 81, 79, null, 76, null,
  77, null, 81, 84, 83, null, 79, 76,
  84, null, 79, null, 84, null, null, null,
];

const AETHERIA_SKY_COUNTER: (number | null)[] = [
  72, null, 76, null, 71, null, 67, 71,
  69, null, 72, null, 67, null, 62, 67,
  69, null, 72, null, 72, null, 67, 72,
  67, null, 71, null, 74, null, 71, 67,
  72, null, 76, null, 72, null, 69, 72,
  71, null, 67, null, 69, null, 64, 67,
  65, null, 69, null, 67, null, 71, 67,
  72, null, 76, null, 72, null, 67, null,
];

const AETHERIA_SKY_HARP: (number | null)[] = [
  48, 55, 60, 64, 55, 62, 67, 71,
  45, 52, 57, 60, 52, 59, 64, 67,
  41, 48, 53, 57, 48, 55, 60, 64,
  43, 50, 55, 59, 43, 50, 55, 59,
  48, 55, 60, 64, 41, 48, 53, 57,
  43, 50, 55, 59, 45, 52, 57, 60,
  41, 48, 53, 57, 43, 50, 55, 59,
  48, 55, 60, 64, 48, 55, 60, null,
];

const AETHERIA_SKY_BASS: (number | null)[] = [
  36, null, null, null, 43, null, null, null,
  45, null, null, null, 40, null, null, null,
  41, null, null, null, 36, null, null, null,
  43, null, null, null, 38, null, null, null,
  36, null, null, null, 41, null, null, null,
  43, null, null, null, 45, null, null, null,
  41, null, null, null, 43, null, null, null,
  36, null, null, null, 43, null, 36, null,
];

// Track 12 (v11.0 NEW): Empyrean Crown Sanctum — Seraph Prime Luminas Finale
// E Major / C# Minor radiant cathedral pipe-organ, celestial choir pad & ceremonial timpani
const EMPYREAN_SERAPH_MELODY: (number | null)[] = [
  76, null, 80, 83, 88, null, 87, 83,
  85, null, 83, 80, 83, null, 78, null,
  80, 83, 85, 88, 92, null, 90, 88,
  87, null, 85, 83, 87, null, null, null,
  88, null, 90, 92, 95, null, 92, 88,
  90, null, 87, 83, 85, null, 80, null,
  81, null, 85, 88, 87, null, 83, 80,
  88, null, 83, null, 76, null, null, null,
];

const EMPYREAN_SERAPH_COUNTER: (number | null)[] = [
  68, null, 71, null, 68, null, 63, 68,
  69, null, 64, null, 66, null, 63, 66,
  64, null, 68, null, 69, null, 64, 69,
  66, null, 71, null, 71, null, 66, 63,
  68, null, 71, null, 73, null, 68, 64,
  66, null, 71, null, 69, null, 64, 68,
  69, null, 64, null, 66, null, 71, 68,
  68, null, 71, null, 64, null, 68, null,
];

const EMPYREAN_SERAPH_HARP: (number | null)[] = [
  52, 59, 64, 68, 47, 54, 59, 63,
  45, 52, 57, 61, 47, 54, 59, 63,
  49, 56, 61, 64, 45, 52, 57, 61,
  47, 54, 59, 63, 47, 54, 59, 63,
  52, 59, 64, 68, 49, 56, 61, 64,
  47, 54, 59, 63, 45, 52, 57, 61,
  45, 52, 57, 61, 47, 54, 59, 63,
  52, 59, 64, 68, 52, 59, 64, null,
];

const EMPYREAN_SERAPH_BASS: (number | null)[] = [
  40, null, 40, null, 35, null, 47, null,
  33, null, 45, null, 35, null, 47, null,
  37, null, 49, null, 33, null, 45, null,
  35, null, 47, null, 35, null, 42, null,
  40, null, 47, null, 37, null, 44, null,
  35, null, 47, null, 33, null, 45, null,
  33, null, 45, null, 35, null, 47, null,
  40, null, 47, null, 40, null, null, null,
];

// Track 13 (v13.0 NEW): Star-Sea Sanctum Voyage — Lighthouse Pier & Nebula Mirror Hall
// D Major / B Minor shimmering celesta barcarolle, sweeping strings, tidal harp & warm bass
const STARSEA_VOYAGE_MELODY: (number | null)[] = [
  78, null, 81, 86, 85, null, 81, 78,
  74, null, 78, 81, 79, null, 76, null,
  78, null, 81, 86, 88, null, 86, 83,
  81, null, 78, 76, 74, null, null, null,
  86, null, 88, 90, 88, null, 86, 81,
  83, null, 86, 81, 79, null, 76, null,
  78, null, 83, 86, 85, null, 81, 78,
  86, null, 81, null, 74, null, null, null,
];

const STARSEA_VOYAGE_COUNTER: (number | null)[] = [
  69, null, 74, null, 73, null, 69, 73,
  66, null, 71, null, 67, null, 64, 67,
  69, null, 74, null, 71, null, 67, 71,
  69, null, 73, null, 66, null, 69, 62,
  74, null, 78, null, 73, null, 69, 73,
  71, null, 74, null, 67, null, 64, 67,
  66, null, 71, null, 69, null, 73, 69,
  74, null, 78, null, 69, null, 74, null,
];

const STARSEA_VOYAGE_HARP: (number | null)[] = [
  50, 57, 62, 66, 49, 57, 61, 64,
  47, 54, 59, 62, 43, 50, 55, 59,
  50, 57, 62, 66, 43, 50, 55, 59,
  45, 52, 57, 61, 50, 57, 62, 66,
  50, 57, 62, 66, 45, 52, 57, 61,
  47, 54, 59, 62, 43, 50, 55, 59,
  47, 54, 59, 62, 45, 52, 57, 61,
  50, 57, 62, 66, 50, 57, 62, null,
];

const STARSEA_VOYAGE_BASS: (number | null)[] = [
  38, null, null, null, 37, null, null, null,
  35, null, null, null, 43, null, null, null,
  38, null, null, null, 43, null, null, null,
  45, null, null, null, 38, null, null, null,
  38, null, null, null, 45, null, null, null,
  35, null, null, null, 43, null, null, null,
  35, null, null, null, 45, null, null, null,
  38, null, null, null, 45, null, 38, null,
];

// Track 14 (v13.0 NEW): Eternal Dawn Throne — Creator Lumiere Grand Finale
// G Major / E Minor radiant sunrise cathedral organ, soaring brass-strings, celestial harp & timpani
const ETERNAL_DAWN_FINALE_MELODY: (number | null)[] = [
  79, null, 83, 86, 91, null, 90, 86,
  88, null, 86, 83, 86, null, 81, null,
  83, 86, 88, 91, 95, null, 93, 91,
  90, null, 88, 86, 90, null, null, null,
  91, null, 93, 95, 98, null, 95, 91,
  93, null, 90, 86, 88, null, 83, null,
  84, null, 88, 91, 90, null, 86, 83,
  91, null, 86, null, 79, null, null, null,
];

const ETERNAL_DAWN_FINALE_COUNTER: (number | null)[] = [
  71, null, 74, null, 71, null, 66, 71,
  72, null, 67, null, 69, null, 66, 69,
  67, null, 71, null, 72, null, 67, 72,
  69, null, 74, null, 74, null, 69, 66,
  71, null, 74, null, 76, null, 71, 67,
  69, null, 74, null, 72, null, 67, 71,
  72, null, 67, null, 69, null, 74, 71,
  71, null, 74, null, 67, null, 71, null,
];

const ETERNAL_DAWN_FINALE_HARP: (number | null)[] = [
  55, 62, 67, 71, 50, 57, 62, 66,
  48, 55, 60, 64, 50, 57, 62, 66,
  52, 59, 64, 67, 48, 55, 60, 64,
  50, 57, 62, 66, 50, 57, 62, 66,
  55, 62, 67, 71, 52, 59, 64, 67,
  50, 57, 62, 66, 48, 55, 60, 64,
  48, 55, 60, 64, 50, 57, 62, 66,
  55, 62, 67, 71, 55, 62, 67, null,
];

const ETERNAL_DAWN_FINALE_BASS: (number | null)[] = [
  43, null, 43, null, 38, null, 50, null,
  36, null, 48, null, 38, null, 50, null,
  40, null, 52, null, 36, null, 48, null,
  38, null, 50, null, 38, null, 45, null,
  43, null, 50, null, 40, null, 47, null,
  38, null, 50, null, 36, null, 48, null,
  36, null, 48, null, 38, null, 50, null,
  43, null, 50, null, 43, null, null, null,
];

// Track 15 (v14.0 NEW): Tir Na Nog Fae Waltz — Silver Ferry, Mushroom Wood & Autumn Archive
// Eb Major / C Minor lyrical Celtic celesta-lute waltz, woodland flute counter & shimmering fairy harp
const TIRNANOG_FAE_WALTZ_MELODY: (number | null)[] = [
  75, null, 79, 82, 87, null, 86, 82,
  84, null, 82, 79, 77, null, 75, null,
  72, null, 75, 79, 82, null, 80, 77,
  79, null, 82, 84, 79, null, null, null,
  87, null, 86, 84, 82, null, 79, 75,
  80, null, 84, 82, 79, null, 77, null,
  75, null, 79, 80, 82, null, 86, 82,
  87, null, 82, null, 75, null, null, null,
];

const TIRNANOG_FAE_WALTZ_COUNTER: (number | null)[] = [
  67, null, 70, null, 67, null, 63, 67,
  68, null, 63, null, 65, null, 62, 65,
  63, null, 67, null, 65, null, 62, 65,
  67, null, 70, null, 72, null, 67, 63,
  70, null, 67, null, 68, null, 63, 67,
  65, null, 68, null, 67, null, 62, 65,
  63, null, 67, null, 65, null, 68, 65,
  67, null, 70, null, 63, null, 67, null,
];

const TIRNANOG_FAE_WALTZ_HARP: (number | null)[] = [
  51, 58, 63, 67, 50, 58, 62, 65,
  48, 55, 60, 63, 46, 53, 58, 62,
  44, 51, 56, 60, 46, 53, 58, 62,
  51, 58, 63, 67, 51, 58, 63, 67,
  48, 55, 60, 63, 44, 51, 56, 60,
  46, 53, 58, 62, 48, 55, 60, 63,
  44, 51, 56, 60, 46, 53, 58, 62,
  51, 58, 63, 67, 51, 58, 63, null,
];

const TIRNANOG_FAE_WALTZ_BASS: (number | null)[] = [
  39, null, null, null, 46, null, null, null,
  36, null, null, null, 43, null, null, null,
  44, null, null, null, 46, null, null, null,
  39, null, null, null, 46, null, null, null,
  36, null, null, null, 44, null, null, null,
  46, null, null, null, 36, null, null, null,
  44, null, null, null, 46, null, null, null,
  39, null, null, null, 46, null, 39, null,
];

// Track 16 (v14.0 NEW): Four Seasons Crown Throne — Queen Titania Mythic Finale
// A Major / F# Minor grand mythic seasonal cathedral organ, soaring brass-strings, royal harp & timpani
const FOUR_SEASONS_CROWN_MELODY: (number | null)[] = [
  81, null, 85, 88, 93, null, 92, 88,
  90, null, 88, 85, 88, null, 83, null,
  85, 88, 90, 93, 97, null, 95, 93,
  92, null, 90, 88, 92, null, null, null,
  93, null, 95, 97, 100, null, 97, 93,
  95, null, 92, 88, 90, null, 85, null,
  86, null, 90, 93, 92, null, 88, 85,
  93, null, 88, null, 81, null, null, null,
];

const FOUR_SEASONS_CROWN_COUNTER: (number | null)[] = [
  73, null, 76, null, 73, null, 68, 73,
  74, null, 69, null, 71, null, 68, 71,
  69, null, 73, null, 74, null, 69, 74,
  71, null, 76, null, 76, null, 71, 68,
  73, null, 76, null, 78, null, 73, 69,
  71, null, 76, null, 74, null, 69, 73,
  74, null, 69, null, 71, null, 76, 73,
  73, null, 76, null, 69, null, 73, null,
];

const FOUR_SEASONS_CROWN_HARP: (number | null)[] = [
  57, 64, 69, 73, 52, 59, 64, 68,
  50, 57, 62, 66, 52, 59, 64, 68,
  54, 61, 66, 69, 50, 57, 62, 66,
  52, 59, 64, 68, 52, 59, 64, 68,
  57, 64, 69, 73, 54, 61, 66, 69,
  52, 59, 64, 68, 50, 57, 62, 66,
  50, 57, 62, 66, 52, 59, 64, 68,
  57, 64, 69, 73, 57, 64, 69, null,
];

const FOUR_SEASONS_CROWN_BASS: (number | null)[] = [
  45, null, 45, null, 40, null, 52, null,
  38, null, 50, null, 40, null, 52, null,
  42, null, 54, null, 38, null, 50, null,
  40, null, 52, null, 40, null, 47, null,
  45, null, 52, null, 42, null, 49, null,
  40, null, 52, null, 38, null, 50, null,
  38, null, 50, null, 40, null, 52, null,
  45, null, 52, null, 45, null, null, null,
];

export const BGM_SCORE_BANK: Record<
  BgmTheme,
  {
    melody: (number | null)[];
    counter: (number | null)[];
    harp: (number | null)[];
    bass: (number | null)[];
  }
> = {
  campus: { melody: CAMPUS_MELODY, counter: CAMPUS_COUNTER, harp: CAMPUS_HARP, bass: CAMPUS_BASS },
  dungeon: { melody: DUNGEON_MELODY, counter: DUNGEON_COUNTER, harp: DUNGEON_HARP, bass: DUNGEON_BASS },
  boss: { melody: BOSS_MELODY, counter: BOSS_COUNTER, harp: BOSS_HARP, bass: BOSS_BASS },
  astra: { melody: ASTRA_MELODY, counter: ASTRA_COUNTER, harp: ASTRA_HARP, bass: ASTRA_BASS },
  abyss: { melody: ABYSS_MELODY, counter: ABYSS_COUNTER, harp: ABYSS_HARP, bass: ABYSS_BASS },
  genesis: { melody: GENESIS_MELODY, counter: GENESIS_COUNTER, harp: GENESIS_HARP, bass: GENESIS_BASS },
  tower_trial: {
    melody: TOWER_TRIAL_MELODY,
    counter: TOWER_TRIAL_COUNTER,
    harp: TOWER_TRIAL_HARP,
    bass: TOWER_TRIAL_BASS,
  },
  fairy_garden: {
    melody: FAIRY_GARDEN_MELODY,
    counter: FAIRY_GARDEN_COUNTER,
    harp: FAIRY_GARDEN_HARP,
    bass: FAIRY_GARDEN_BASS,
  },
  demon_realm: {
    melody: DEMON_REALM_MELODY,
    counter: DEMON_REALM_COUNTER,
    harp: DEMON_REALM_HARP,
    bass: DEMON_REALM_BASS,
  },
  malleus_finale: {
    melody: MALLEUS_FINALE_MELODY,
    counter: MALLEUS_FINALE_COUNTER,
    harp: MALLEUS_FINALE_HARP,
    bass: MALLEUS_FINALE_BASS,
  },
  aetheria_sky: {
    melody: AETHERIA_SKY_MELODY,
    counter: AETHERIA_SKY_COUNTER,
    harp: AETHERIA_SKY_HARP,
    bass: AETHERIA_SKY_BASS,
  },
  empyrean_seraph: {
    melody: EMPYREAN_SERAPH_MELODY,
    counter: EMPYREAN_SERAPH_COUNTER,
    harp: EMPYREAN_SERAPH_HARP,
    bass: EMPYREAN_SERAPH_BASS,
  },
  starsea_voyage: {
    melody: STARSEA_VOYAGE_MELODY,
    counter: STARSEA_VOYAGE_COUNTER,
    harp: STARSEA_VOYAGE_HARP,
    bass: STARSEA_VOYAGE_BASS,
  },
  eternal_dawn_finale: {
    melody: ETERNAL_DAWN_FINALE_MELODY,
    counter: ETERNAL_DAWN_FINALE_COUNTER,
    harp: ETERNAL_DAWN_FINALE_HARP,
    bass: ETERNAL_DAWN_FINALE_BASS,
  },
  tirnanog_fae_waltz: {
    melody: TIRNANOG_FAE_WALTZ_MELODY,
    counter: TIRNANOG_FAE_WALTZ_COUNTER,
    harp: TIRNANOG_FAE_WALTZ_HARP,
    bass: TIRNANOG_FAE_WALTZ_BASS,
  },
  four_seasons_crown: {
    melody: FOUR_SEASONS_CROWN_MELODY,
    counter: FOUR_SEASONS_CROWN_COUNTER,
    harp: FOUR_SEASONS_CROWN_HARP,
    bass: FOUR_SEASONS_CROWN_BASS,
  },
};

class LumiaSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private prefs: SoundPrefs = loadPrefs();
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private nextNoteTime = 0;
  private theme: BgmTheme = 'campus';
  private unlocked = false;
  private wasInterrupted = false;
  private listeners = new Set<(prefs: SoundPrefs) => void>();
  private readonly MAX_CONCURRENT_SFX = 16;
  private sfxWindowTimestamps: number[] = [];
  private lastSfxByKey = new Map<string, number>();

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopBgmLoop();
        } else {
          this.resumeIfActive();
        }
      });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const onForeground = () => this.resumeIfActive();
      window.addEventListener('focus', onForeground);
      window.addEventListener('pageshow', onForeground);
    }
  }

  private applyAmbientAudioSession(): void {
    if (typeof navigator === 'undefined') return;
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== 'ambient') {
        nav.audioSession.type = 'ambient';
      }
    } catch {
      // Unsupported browser or restricted audioSession
    }
  }

  isEffectivelyMuted(): boolean {
    const bgmActive = this.prefs.bgmEnabled && this.prefs.bgmVolume > 0.01;
    const sfxActive = this.prefs.sfxEnabled && this.prefs.sfxVolume > 0.01;
    return !bgmActive && !sfxActive;
  }

  private syncMutePolicy(): void {
    if (this.isEffectivelyMuted()) {
      this.stopBgmLoop();
      if (this.ctx) {
        if (this.masterGain) {
          this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.015);
        }
        if ((this.ctx.state as string) === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }
      return;
    }

    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.02);
    }
  }

  resumeIfActive(): void {
    if (typeof window === 'undefined') return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!this.unlocked || this.isEffectivelyMuted()) return;
    if (!this.ctx) return;

    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted' || this.wasInterrupted) {
      this.applyAmbientAudioSession();
      this.ctx.resume().catch(() => {});
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.02);
      }
      this.wasInterrupted = false;
    }
    if (this.prefs.bgmEnabled && this.prefs.bgmVolume > 0.01) {
      this.startBgmLoop();
    }
  }

  private canPlaySfx(key: string, minGapMs = 36, windowMs = 220): boolean {
    const now =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();
    const cutoff = now - windowMs;

    // Prune expired timestamps in-place without allocating a new array
    let writeIdx = 0;
    const timestamps = this.sfxWindowTimestamps;
    for (let i = 0; i < timestamps.length; i += 1) {
      const ts = timestamps[i];
      if (ts >= cutoff) {
        timestamps[writeIdx] = ts;
        writeIdx += 1;
      }
    }
    timestamps.length = writeIdx;

    if (this.lastSfxByKey.size > 64) {
      for (const [k, ts] of this.lastSfxByKey) {
        if (ts < now - 2000) {
          this.lastSfxByKey.delete(k);
        }
      }
    }

    const last = this.lastSfxByKey.get(key);
    if (last !== undefined && now - last < minGapMs) {
      return false;
    }

    if (timestamps.length >= this.MAX_CONCURRENT_SFX) {
      return false;
    }

    timestamps.push(now);
    this.lastSfxByKey.set(key, now);
    return true;
  }

  getPrefs(): SoundPrefs {
    return { ...this.prefs };
  }

  getActiveTheme(): BgmTheme {
    return this.getEffectiveTheme();
  }

  getSystemTheme(): BgmTheme {
    return this.theme;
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

  private initBgmBus(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(this.isEffectivelyMuted() ? 0.0001 : 1.0, now);
    master.connect(ctx.destination);
    this.masterGain = master;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1.0, now);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(0.88, now);
    bus.connect(dryGain);
    dryGain.connect(master);

    // Persistent warm hall ambience stereo echo (created once per AudioContext so zero nodes leak)
    const addEchoChannel = (delaySec: number, pan: number) => {
      const delay = ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(delaySec, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1550, now);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.2, now);

      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.22, now);

      bus.connect(delay);
      delay.connect(lp);
      lp.connect(feedback);
      feedback.connect(delay);
      lp.connect(wet);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, now);
        wet.connect(panner);
        panner.connect(master);
      } else {
        wet.connect(master);
      }
    };

    addEchoChannel(0.18, -0.55);
    addEchoChannel(0.26, 0.55);

    this.bgmBus = bus;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.isEffectivelyMuted()) return null;
    this.applyAmbientAudioSession();
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      this.ctx = ctx;
      if (typeof ctx.addEventListener === 'function') {
        ctx.addEventListener('statechange', () => {
          const nextState = ctx.state as string;
          if (
            nextState === 'interrupted' ||
            (nextState === 'suspended' && !this.isEffectivelyMuted())
          ) {
            this.wasInterrupted = true;
          } else if (nextState === 'running') {
            this.wasInterrupted = false;
            if (this.masterGain && !this.isEffectivelyMuted()) {
              this.masterGain.gain.setTargetAtTime(1.0, ctx.currentTime, 0.02);
            }
            if (
              this.unlocked &&
              this.prefs.bgmEnabled &&
              this.prefs.bgmVolume > 0.01 &&
              (typeof document === 'undefined' || !document.hidden)
            ) {
              this.startBgmLoop();
            }
          }
        });
      }
      this.noiseBuffer = this.createNoiseBuffer(ctx);
      this.initBgmBus(ctx);
    }
    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      this.ctx.resume().catch(() => {});
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.02);
      }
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
    if (this.isEffectivelyMuted()) return;
    if (
      this.unlocked &&
      this.ctx &&
      (this.ctx.state as string) === 'running' &&
      !this.wasInterrupted &&
      (!this.prefs.bgmEnabled ||
        this.prefs.bgmVolume <= 0.01 ||
        this.bgmTimer !== null ||
        (typeof document !== 'undefined' && document.hidden))
    ) {
      return;
    }
    this.applyAmbientAudioSession();
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    if (
      this.prefs.bgmEnabled &&
      this.prefs.bgmVolume > 0.01 &&
      (typeof document === 'undefined' || !document.hidden)
    ) {
      this.startBgmLoop();
    }
  }

  private getEffectiveTheme(): BgmTheme {
    return this.prefs.bgmTrackMode === 'auto' ? this.theme : this.prefs.bgmTrackMode;
  }

  setTheme(nextTheme: BgmTheme): void {
    if (this.theme === nextTheme) return;
    this.theme = nextTheme;
    if (this.prefs.bgmTrackMode !== 'auto') {
      this.emit();
      return;
    }
    this.bgmStep = 0;
    if (this.bgmTimer !== null) {
      this.stopBgmLoop();
      if (
        this.prefs.bgmEnabled &&
        this.prefs.bgmVolume > 0.01 &&
        !this.isEffectivelyMuted() &&
        (typeof document === 'undefined' || !document.hidden)
      ) {
        this.startBgmLoop();
      }
    }
    this.emit();
  }

  setBgmTrackMode(mode: BgmTrackMode): void {
    if (!VALID_TRACK_MODES.has(mode)) return;
    this.prefs = { ...this.prefs, bgmTrackMode: mode };
    savePrefs(this.prefs);
    this.bgmStep = 0;
    if (this.bgmTimer !== null) {
      this.stopBgmLoop();
      if (
        this.prefs.bgmEnabled &&
        this.prefs.bgmVolume > 0.01 &&
        !this.isEffectivelyMuted() &&
        (typeof document === 'undefined' || !document.hidden)
      ) {
        this.startBgmLoop();
      }
    }
    this.emit();
  }

  setBgmVolume(vol: number): void {
    const wasMuted = this.isEffectivelyMuted();
    this.prefs = { ...this.prefs, bgmVolume: clampVol(vol, 0.85) };
    savePrefs(this.prefs);
    this.syncMutePolicy();
    if (!this.isEffectivelyMuted()) {
      if (this.prefs.bgmEnabled && this.prefs.bgmVolume > 0.01) {
        if (wasMuted || this.unlocked) {
          this.unlock();
        }
      } else {
        this.stopBgmLoop();
      }
    }
    this.emit();
  }

  setSfxVolume(vol: number): void {
    const wasMuted = this.isEffectivelyMuted();
    this.prefs = { ...this.prefs, sfxVolume: clampVol(vol, 0.85) };
    savePrefs(this.prefs);
    this.syncMutePolicy();
    if (!this.isEffectivelyMuted() && wasMuted) {
      this.unlock();
    }
    this.emit();
  }

  setBgmEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, bgmEnabled: enabled };
    savePrefs(this.prefs);
    this.syncMutePolicy();
    if (enabled) {
      this.unlock();
      if (
        !this.isEffectivelyMuted() &&
        this.prefs.bgmVolume > 0.01 &&
        (typeof document === 'undefined' || !document.hidden)
      ) {
        this.startBgmLoop();
      }
    } else {
      this.stopBgmLoop();
    }
    this.emit();
  }

  setSfxEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, sfxEnabled: enabled };
    savePrefs(this.prefs);
    this.syncMutePolicy();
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
    this.syncMutePolicy();
    if (next) {
      this.unlock();
      this.playUiTap();
    } else {
      this.stopBgmLoop();
    }
    this.emit();
  }

  private getStepSec(theme: BgmTheme): number {
    if (theme === 'four_seasons_crown') return 0.242;
    if (theme === 'eternal_dawn_finale') return 0.246;
    if (theme === 'empyrean_seraph') return 0.252;
    if (theme === 'malleus_finale') return 0.258;
    if (theme === 'tower_trial') return 0.26;
    if (theme === 'demon_realm') return 0.268;
    if (theme === 'boss') return 0.275;
    if (theme === 'genesis') return 0.285;
    if (theme === 'tirnanog_fae_waltz') return 0.288;
    if (theme === 'starsea_voyage') return 0.29;
    if (theme === 'aetheria_sky') return 0.295;
    if (theme === 'astra') return 0.3;
    if (theme === 'fairy_garden') return 0.315;
    if (theme === 'abyss') return 0.32;
    if (theme === 'dungeon') return 0.34;
    return 0.33;
  }

  private scheduleBgmStep(ctx: AudioContext, playAt: number, eff: BgmTheme): void {
    const vol = this.prefs.bgmVolume;
    const score = BGM_SCORE_BANK[eff] ?? BGM_SCORE_BANK.campus;
    const { melody, counter, harp, bass } = score;
    const bgmDest: AudioNode = this.bgmBus ?? this.masterGain ?? ctx.destination;

    const idx = this.bgmStep % melody.length;
    this.bgmStep += 1;

    // Voice 4: Warm Contrabass Pizzicato + Boss/Cathedral/Clocktower Timpani Pulse
    const bassMidi = bass[idx];
    if (bassMidi !== null && bassMidi !== undefined) {
      const isGrandBass =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown' ||
        eff === 'demon_realm' ||
        eff === 'boss' ||
        eff === 'genesis';
      const bassDur =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.96
          : eff === 'demon_realm' || eff === 'boss'
            ? 0.62
            : eff === 'tower_trial'
              ? 0.72
              : 1.15;
      const bassGain =
        (eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.032
          : eff === 'demon_realm' || eff === 'genesis'
            ? 0.028
            : eff === 'boss' || eff === 'tower_trial'
              ? 0.025
              : 0.022) * vol;
      this.playSoftTone(
        ctx,
        mtof(bassMidi),
        playAt,
        bassDur,
        bassGain,
        isGrandBass ? 'triangle' : 'sine',
        eff === 'malleus_finale' ||
          eff === 'empyrean_seraph' ||
          eff === 'eternal_dawn_finale' ||
          eff === 'four_seasons_crown'
          ? 480
          : eff === 'demon_realm'
            ? 510
            : eff === 'genesis' ||
                eff === 'aetheria_sky' ||
                eff === 'starsea_voyage' ||
                eff === 'tirnanog_fae_waltz'
              ? 460
              : 380,
        bgmDest
      );
    }

    const hasTimpani =
      eff === 'boss' ||
      eff === 'demon_realm' ||
      eff === 'malleus_finale' ||
      eff === 'empyrean_seraph' ||
      eff === 'eternal_dawn_finale' ||
      eff === 'four_seasons_crown' ||
      eff === 'tower_trial';
    if (hasTimpani) {
      const isDownbeat = idx % 8 === 0;
      const isMidAccent =
        idx % 8 === 4 &&
        (eff === 'boss' ||
          eff === 'demon_realm' ||
          eff === 'malleus_finale' ||
          eff === 'empyrean_seraph' ||
          eff === 'eternal_dawn_finale' ||
          eff === 'four_seasons_crown');
      if (isDownbeat || isMidAccent) {
        const timpMidi = bassMidi !== null && bassMidi !== undefined ? bassMidi : 38;
        const timpGain =
          (isDownbeat
            ? eff === 'malleus_finale' ||
              eff === 'empyrean_seraph' ||
              eff === 'eternal_dawn_finale' ||
              eff === 'four_seasons_crown'
              ? 0.054
              : eff === 'demon_realm'
                ? 0.05
                : eff === 'boss'
                  ? 0.044
                  : 0.034
            : eff === 'demon_realm'
              ? 0.032
              : 0.026) * vol;
        this.playTimpaniThump(ctx, bgmDest, playAt, timpMidi, timpGain);
      }
    }

    // Voice 3: Crisp Harp / Acoustic Lute / Gothic Harpsichord Broken Chords
    const harpMidi = harp[idx];
    if (harpMidi !== null) {
      const isHarpsichord = eff === 'demon_realm' || eff === 'boss';
      const isLute = eff === 'fairy_garden' || eff === 'campus' || eff === 'tirnanog_fae_waltz';
      const harpGain =
        (eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.026
          : eff === 'demon_realm'
            ? 0.024
            : eff === 'boss' ||
                eff === 'genesis' ||
                eff === 'aetheria_sky' ||
                eff === 'starsea_voyage' ||
                eff === 'tirnanog_fae_waltz'
              ? 0.027
              : eff === 'tower_trial'
                ? 0.025
                : eff === 'fairy_garden' || eff === 'astra' || eff === 'abyss'
                  ? 0.024
                  : 0.022) * vol;
      const harpFilter =
        eff === 'demon_realm'
          ? 1950
          : eff === 'boss'
            ? 1820
            : eff === 'dungeon'
              ? 1150
              : eff === 'abyss'
                ? 1380
                : eff === 'malleus_finale' ||
                    eff === 'empyrean_seraph' ||
                    eff === 'eternal_dawn_finale' ||
                    eff === 'four_seasons_crown'
                  ? 2150
                  : eff === 'genesis' ||
                      eff === 'aetheria_sky' ||
                      eff === 'starsea_voyage' ||
                      eff === 'tirnanog_fae_waltz'
                    ? 1950
                    : eff === 'fairy_garden'
                      ? 1720
                      : eff === 'astra' || eff === 'tower_trial'
                        ? 1750
                        : 1480;
      const harpDur = isHarpsichord
        ? 0.3
        : eff === 'tower_trial'
          ? 0.4
          : eff === 'abyss' ||
              eff === 'aetheria_sky' ||
              eff === 'starsea_voyage' ||
              eff === 'tirnanog_fae_waltz'
            ? 0.6
            : eff === 'fairy_garden'
              ? 0.56
              : 0.52;
      this.playArpeggioTone(
        ctx,
        bgmDest,
        mtof(harpMidi),
        playAt,
        harpDur,
        harpGain,
        isHarpsichord ? 'harpsichord' : isLute ? 'lute' : 'harp',
        harpFilter
      );
    }

    // Voice 2: Detuned Dual-Oscillator Warm String / Flute Counter-Melody Pad
    const counterMidi = counter[idx];
    if (counterMidi !== null) {
      const padPeakHz =
        eff === 'fairy_garden' ||
        eff === 'campus' ||
        eff === 'genesis' ||
        eff === 'aetheria_sky' ||
        eff === 'starsea_voyage' ||
        eff === 'tirnanog_fae_waltz' ||
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 1620
          : eff === 'demon_realm' || eff === 'dungeon'
            ? 1320
            : 1500;
      const padDur =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 1.18
          : eff === 'abyss' ||
              eff === 'fairy_garden' ||
              eff === 'genesis' ||
              eff === 'aetheria_sky' ||
              eff === 'starsea_voyage' ||
              eff === 'tirnanog_fae_waltz'
            ? 1.06
            : eff === 'tower_trial'
              ? 0.78
              : 0.92;
      const padGain =
        (eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.019
          : eff === 'genesis' ||
              eff === 'aetheria_sky' ||
              eff === 'starsea_voyage' ||
              eff === 'tirnanog_fae_waltz' ||
              eff === 'fairy_garden' ||
              eff === 'abyss'
            ? 0.016
            : eff === 'demon_realm' || eff === 'boss'
              ? 0.015
              : 0.014) * vol;
      const padWave: OscillatorType =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown' ||
        eff === 'demon_realm' ||
        eff === 'boss'
          ? 'sawtooth'
          : 'triangle';
      this.playWarmPadTone(
        ctx,
        bgmDest,
        mtof(counterMidi),
        playAt,
        padDur,
        padGain,
        padWave,
        padPeakHz
      );
    }

    // Voice 1: Lead Pipe Organ / Gothic Harpsichord / Celesta / Music-Box with Harmonic Overtones & ADSR
    const melMidi = melody[idx];
    if (melMidi !== null) {
      const leadMode: 'organ' | 'harpsichord' | 'celesta' | 'lute' | 'chime' =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 'organ'
          : eff === 'demon_realm'
            ? 'harpsichord'
            : eff === 'fairy_garden' ||
                eff === 'aetheria_sky' ||
                eff === 'starsea_voyage' ||
                eff === 'tirnanog_fae_waltz'
              ? 'celesta'
              : eff === 'campus'
                ? 'lute'
                : 'chime';
      const baseWave: OscillatorType =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 'triangle'
          : eff === 'demon_realm'
            ? 'sawtooth'
            : eff === 'boss' || eff === 'genesis' || eff === 'tower_trial'
              ? 'triangle'
              : 'sine';
      const melFilter =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 3750
          : eff === 'demon_realm'
            ? 2650
            : eff === 'dungeon'
              ? 2300
              : eff === 'abyss'
                ? 2950
                : eff === 'genesis' ||
                    eff === 'aetheria_sky' ||
                    eff === 'starsea_voyage' ||
                    eff === 'tirnanog_fae_waltz'
                  ? 3550
                  : eff === 'fairy_garden'
                    ? 3550
                    : eff === 'astra' || eff === 'tower_trial'
                      ? 3200
                      : 2850;
      const melDur =
        eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.86
          : eff === 'tower_trial'
            ? 0.56
            : eff === 'demon_realm'
              ? 0.52
              : eff === 'abyss' ||
                  eff === 'aetheria_sky' ||
                  eff === 'starsea_voyage' ||
                  eff === 'tirnanog_fae_waltz'
                ? 0.78
                : eff === 'fairy_garden'
                  ? 0.74
                  : 0.68;
      const melGain =
        (eff === 'malleus_finale' ||
        eff === 'empyrean_seraph' ||
        eff === 'eternal_dawn_finale' ||
        eff === 'four_seasons_crown'
          ? 0.031
          : eff === 'demon_realm'
            ? 0.025
            : eff === 'fairy_garden' ||
                eff === 'aetheria_sky' ||
                eff === 'starsea_voyage' ||
                eff === 'tirnanog_fae_waltz'
              ? 0.032
              : 0.031) * vol;
      this.playLeadTone(ctx, bgmDest, mtof(melMidi), playAt, melDur, melGain, baseWave, melFilter, leadMode);
    }
  }

  private startBgmLoop(): void {
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      this.bgmTimer !== null ||
      !this.prefs.bgmEnabled ||
      this.prefs.bgmVolume <= 0.01 ||
      this.isEffectivelyMuted() ||
      document.hidden
    ) {
      return;
    }
    const initialCtx = this.ensureContext();
    if (!initialCtx) return;
    this.nextNoteTime = initialCtx.currentTime + 0.04;

    const LOOKAHEAD_SEC = 0.12;
    this.bgmTimer = window.setInterval(() => {
      if (
        !this.prefs.bgmEnabled ||
        document.hidden ||
        this.prefs.bgmVolume <= 0.01 ||
        this.isEffectivelyMuted()
      ) {
        return;
      }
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

  private playLeadTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    baseType: OscillatorType,
    filterHz: number,
    mode: 'organ' | 'harpsichord' | 'celesta' | 'lute' | 'chime'
  ): void {
    if (peakGain <= 0.0001) return;
    const attack = mode === 'organ' ? 0.045 : mode === 'harpsichord' ? 0.008 : 0.014;
    const decayEnd = startTime + attack + (mode === 'organ' ? 0.18 : 0.09);
    const sustainLevel =
      mode === 'organ'
        ? peakGain * 0.72
        : mode === 'harpsichord'
          ? peakGain * 0.34
          : peakGain * 0.48;
    const releaseStart = Math.max(decayEnd + 0.01, startTime + duration * 0.58);
    const stopAt = startTime + duration + 0.04;

    const fund = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    fund.type = baseType;
    fund.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, startTime);
    if (mode === 'harpsichord' || mode === 'lute') {
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, filterHz * 0.55), startTime + duration);
    }

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, sustainLevel), decayEnd);
    env.gain.setValueAtTime(Math.max(0.0002, sustainLevel), releaseStart);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    fund.connect(filter);
    filter.connect(env);
    env.connect(dest);
    fund.start(startTime);
    fund.stop(stopAt);

    // Harmonic overtone layer: 2x octave shimmer + theme-specific 1.5x fifth organ/lute/celesta warmth
    const octGain =
      mode === 'celesta'
        ? peakGain * 0.38
        : mode === 'organ'
          ? peakGain * 0.34
          : mode === 'harpsichord'
            ? peakGain * 0.28
            : peakGain * 0.32;
    this.playSoftTone(
      ctx,
      freq * 2,
      startTime,
      duration * (mode === 'organ' ? 0.92 : 0.62),
      octGain,
      mode === 'harpsichord' ? 'triangle' : 'sine',
      Math.min(4800, filterHz * 1.25),
      dest
    );

    if (mode === 'organ' || mode === 'lute' || mode === 'celesta' || mode === 'harpsichord') {
      const fifthGain =
        mode === 'organ'
          ? peakGain * 0.24
          : mode === 'lute'
            ? peakGain * 0.14
            : peakGain * 0.11;
      this.playSoftTone(
        ctx,
        freq * 1.5,
        startTime,
        duration * (mode === 'organ' ? 0.88 : 0.45),
        fifthGain,
        mode === 'organ' ? 'sawtooth' : 'sine',
        mode === 'organ' ? 2100 : 3400,
        dest
      );
    }
  }

  private playWarmPadTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    peakFilterHz: number
  ): void {
    if (peakGain <= 0.0001) return;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Gentle detuned dual-oscillator chorus (~±6 cents) for 2005 chamber string/flute warmth
    oscA.type = type;
    oscB.type = type === 'sawtooth' ? 'triangle' : type;
    oscA.frequency.setValueAtTime(freq * 0.9965, startTime);
    oscB.frequency.setValueAtTime(freq * 1.0035, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(0.85, startTime);
    filter.frequency.setValueAtTime(800, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(850, peakFilterHz), startTime + duration * 0.4);
    filter.frequency.exponentialRampToValueAtTime(900, startTime + duration);

    const attack = Math.min(0.11, duration * 0.22);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    oscA.start(startTime);
    oscB.start(startTime);
    const stopAt = startTime + duration + 0.04;
    oscA.stop(stopAt);
    oscB.stop(stopAt);
  }

  private playArpeggioTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    timbre: 'harp' | 'lute' | 'harpsichord',
    filterHz: number
  ): void {
    if (peakGain <= 0.0001) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = timbre === 'harpsichord' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    if (timbre === 'harpsichord') {
      filter.Q.setValueAtTime(1.4, startTime);
      filter.frequency.setValueAtTime(Math.min(4800, filterHz * 1.35), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(380, filterHz * 0.52), startTime + duration);
    } else {
      filter.frequency.setValueAtTime(filterHz * 1.15, startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, filterHz * 0.65), startTime + duration);
    }

    const attack = timbre === 'harpsichord' ? 0.007 : 0.012;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);

    if (timbre === 'lute') {
      this.playSoftTone(ctx, freq * 2, startTime, duration * 0.45, peakGain * 0.2, 'sine', 3400, dest);
    }
  }

  private playTimpaniThump(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    bassMidi: number,
    peakGain: number
  ): void {
    if (peakGain <= 0.0001) return;
    const baseFreq = Math.max(48, Math.min(110, mtof(bassMidi)));
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 1.75, startTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, startTime + 0.24);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.34);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + 0.38);
  }

  private playSoftTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    filterHz: number,
    dest?: AudioNode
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
    gain.connect(dest ?? this.masterGain ?? ctx.destination);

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
    gain.connect(this.masterGain ?? ctx.destination);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  playUiTap(): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.canPlaySfx('ui_tap')) return;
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
    if (!this.canPlaySfx(`spell:${style}:${element}:${spellTier}`)) return;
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
      const subDur = spellTier >= 5 ? 0.78 : spellTier >= 4 ? 0.66 : spellTier >= 3 ? 0.56 : 0.42;
      sub.frequency.setValueAtTime(
        spellTier >= 5 ? 118 : spellTier >= 4 ? 112 : spellTier >= 3 ? 105 : 92,
        now
      );
      sub.frequency.exponentialRampToValueAtTime(
        spellTier >= 5 ? 28 : spellTier >= 4 ? 30 : spellTier >= 3 ? 32 : 36,
        now + subDur
      );
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(
        (spellTier >= 5 ? 0.16 : spellTier >= 4 ? 0.145 : spellTier >= 3 ? 0.13 : 0.11) * sfxVol,
        now + 0.03
      );
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + subDur + 0.02);
      sub.connect(subGain);
      subGain.connect(this.masterGain ?? ctx.destination);
      sub.start(now);
      sub.stop(now + subDur + 0.05);

      // Tier-4 / Tier-5 warm resonant fifth swell for orchestral depth
      if (spellTier >= 4) {
        const fifthBase = element === 'ice' ? 55 : element === 'earth' ? 50 : element === 'lightning' ? 52 : 53;
        this.playSoftTone(ctx, mtof(fifthBase), now + 0.02, 0.54, 0.042 * sfxVol, 'triangle', 1400);
        this.playSoftTone(ctx, mtof(fifthBase + 7), now + 0.035, 0.58, 0.036 * sfxVol, 'sine', 1900);
      }
    }

    // Tier-3..5 Celestial Starlight Chime Shimmer (Tier-5 Origin adds grand octave chord)
    if (spellTier >= 3 && style !== 'enemy_bolt') {
      const notes =
        spellTier >= 5
          ? [74, 79, 83, 86, 91, 95, 98, 103]
          : spellTier >= 4
            ? [74, 78, 81, 86, 90, 93]
            : [81, 86, 90, 93, 98];
      notes.forEach((midi, i) => {
        this.playSoftTone(
          ctx,
          mtof(midi),
          now + 0.03 + i * (spellTier >= 5 ? 0.036 : spellTier >= 4 ? 0.034 : 0.032),
          spellTier >= 5 ? 0.62 : spellTier >= 4 ? 0.52 : 0.45,
          (spellTier >= 5 ? 0.04 : spellTier >= 4 ? 0.035 : 0.032) * sfxVol,
          'sine',
          5200
        );
      });
    }

    if (style === 'heal_aura' || style === 'shield_aura' || style === 'buff_aura') {
      const notes = style === 'shield_aura' ? [67, 71, 74, 79] : [64, 67, 71, 76];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.055, 0.34, 0.045 * lvBoost, 'sine', 2800);
        if (spellTier >= 2) {
          this.playSoftTone(ctx, mtof(m + 12), now + i * 0.055 + 0.015, 0.28, 0.018 * lvBoost, 'triangle', 3800);
        }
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
      g.connect(this.masterGain ?? ctx.destination);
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
      g.connect(this.masterGain ?? ctx.destination);
      osc.start(now + 0.03);
      osc.stop(now + 0.34);
      // Warm harmonic ember fifth layer (grows richer from Tier-1 to Tier-5)
      const fireNotes =
        spellTier >= 4 ? [57, 64, 69, 76] : spellTier >= 2 ? [57, 64, 69] : [57, 64];
      fireNotes.forEach((m, i) => {
        this.playSoftTone(
          ctx,
          mtof(m),
          now + 0.025 + i * 0.022,
          0.26 + spellTier * 0.03,
          0.022 * lvBoost,
          i === 0 ? 'sawtooth' : 'triangle',
          1650 + i * 280
        );
      });
      if (impactLv >= 2 || spellTier >= 2) {
        this.playFilteredNoise(ctx, now + 0.08, 0.3, 0.055 * lvBoost, 'highpass', 1800, 560, 0.9);
      }
      if (spellTier >= 4) {
        this.playFilteredNoise(ctx, now + 0.14, 0.28, 0.045 * lvBoost, 'bandpass', 2200, 720, 0.85);
      }
    } else if (element === 'ice') {
      const notes =
        spellTier >= 4
          ? [76, 79, 83, 86, 91, 95, 98]
          : spellTier >= 2
            ? [76, 79, 83, 86, 91, 95]
            : impactLv >= 3
              ? [79, 83, 86, 91, 95]
              : impactLv === 2
                ? [79, 83, 86, 91]
                : [79, 83, 86];
      notes.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + i * 0.038, 0.34, 0.044 * lvBoost, 'sine', 4200);
        if (spellTier >= 2 && i % 2 === 0) {
          this.playSoftTone(
            ctx,
            mtof(Math.min(107, m + 12)),
            now + i * 0.038 + 0.015,
            0.24,
            0.016 * lvBoost,
            'sine',
            5200
          );
        }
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
      g.connect(this.masterGain ?? ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);

      const chord =
        spellTier >= 4
          ? [50, 57, 62, 66, 69, 74]
          : spellTier >= 2
            ? [57, 62, 66, 69, 74]
            : impactLv >= 2
              ? [62, 66, 69, 74]
              : [62, 66, 69];
      chord.forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + 0.03 + i * 0.038, 0.3, 0.038 * lvBoost, 'triangle', 2000);
      });
      if (spellTier >= 3) {
        this.playFilteredNoise(ctx, now, 0.3, 0.055 * lvBoost, 'lowpass', 620, 140, 1.0);
      }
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
      g.connect(this.masterGain ?? ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);

      // Subtle harmonic fifth snap for Tier-1..5 lightning richness
      this.playSoftTone(ctx, mtof(79), now + 0.02, 0.18, 0.024 * lvBoost, 'triangle', 3200);
      if (impactLv >= 2 || spellTier >= 2) {
        this.playSoftTone(ctx, mtof(86), now + 0.05, 0.26, 0.042 * lvBoost, 'triangle', 3400);
      }
      if (spellTier >= 2) {
        this.playSoftTone(ctx, mtof(91), now + 0.11, 0.24, 0.038 * lvBoost, 'sine', 3800);
      }
      if (spellTier >= 4) {
        this.playSoftTone(ctx, mtof(98), now + 0.15, 0.3, 0.028 * lvBoost, 'sine', 4600);
      }
    }
  }

  playStrikerAssist(element: ElementType): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.canPlaySfx(`striker:${element}`)) return;
    const now = ctx.currentTime;
    const sfxVol = this.prefs.sfxVolume;

    // Heroic brass-like open fifth + major triad chord swell
    const brassRoots: Record<ElementType, number[]> = {
      fire: [62, 66, 69, 74], // D Major heroic fanfare
      ice: [67, 71, 74, 79], // G Major crystalline
      earth: [60, 64, 67, 72], // C Major resolute
      lightning: [64, 68, 71, 76], // E Major radiant
    };
    const chord = brassRoots[element];
    chord.forEach((midi, i) => {
      const freq = mtof(midi);
      const start = now + i * 0.018;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq * 0.997, start);
      oscB.frequency.setValueAtTime(freq * 1.003, start);

      filt.type = 'lowpass';
      filt.Q.setValueAtTime(1.1, start);
      filt.frequency.setValueAtTime(620, start);
      filt.frequency.exponentialRampToValueAtTime(2600, start + 0.08);
      filt.frequency.exponentialRampToValueAtTime(1150, start + 0.42);

      const peak = (i === 0 ? 0.042 : 0.032) * sfxVol;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.46);

      oscA.connect(filt);
      oscB.connect(filt);
      filt.connect(gain);
      gain.connect(this.masterGain ?? ctx.destination);

      oscA.start(start);
      oscB.start(start);
      oscA.stop(start + 0.5);
      oscB.stop(start + 0.5);
    });

    // Elemental flourish layer
    if (element === 'fire') {
      this.playFilteredNoise(ctx, now + 0.02, 0.28, 0.08 * sfxVol, 'bandpass', 1400, 320, 1.0);
      this.playSoftTone(ctx, mtof(86), now + 0.08, 0.3, 0.035 * sfxVol, 'triangle', 3800);
    } else if (element === 'ice') {
      this.playFilteredNoise(ctx, now + 0.02, 0.24, 0.05 * sfxVol, 'highpass', 3600, 1500, 1.4);
      [83, 86, 91, 95].forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + 0.05 + i * 0.03, 0.28, 0.028 * sfxVol, 'sine', 4800);
      });
    } else if (element === 'earth') {
      this.playSoftTone(ctx, mtof(48), now, 0.34, 0.08 * sfxVol, 'sine', 420);
      this.playFilteredNoise(ctx, now, 0.22, 0.06 * sfxVol, 'lowpass', 720, 180, 1.1);
      this.playSoftTone(ctx, mtof(84), now + 0.08, 0.28, 0.03 * sfxVol, 'triangle', 2800);
    } else {
      this.playFilteredNoise(ctx, now + 0.01, 0.2, 0.072 * sfxVol, 'highpass', 2600, 1100, 1.4);
      [80, 88, 92].forEach((m, i) => {
        this.playSoftTone(ctx, mtof(m), now + 0.05 + i * 0.026, 0.24, 0.03 * sfxVol, 'triangle', 4200);
      });
    }
  }

  playCardDrop(isBoss: boolean): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.canPlaySfx(isBoss ? 'card_drop:boss' : 'card_drop:normal')) return;
    const now = ctx.currentTime;
    const sfxVol = this.prefs.sfxVolume;

    if (!isBoss) {
      // Crystalline card chime
      [79, 86, 91, 95].forEach((midi, i) => {
        const t = now + i * 0.042;
        this.playSoftTone(ctx, mtof(midi), t, 0.38, 0.04 * sfxVol, 'sine', 4600);
        this.playSoftTone(ctx, mtof(midi + 12), t + 0.012, 0.24, 0.015 * sfxVol, 'triangle', 5400);
      });
      return;
    }

    // Grand golden boss card drop arpeggio + warm pedestal resonance
    this.playSoftTone(ctx, mtof(50), now, 0.9, 0.085 * sfxVol, 'sine', 480);
    this.playSoftTone(ctx, mtof(57), now + 0.02, 0.86, 0.052 * sfxVol, 'triangle', 980);
    this.playFilteredNoise(ctx, now, 0.28, 0.045 * sfxVol, 'highpass', 2800, 1200, 1.2);

    const goldenSeq = [69, 74, 78, 81, 86, 90, 93, 98];
    goldenSeq.forEach((midi, i) => {
      const t = now + 0.03 + i * 0.048;
      this.playSoftTone(ctx, mtof(midi), t, 0.62, 0.048 * sfxVol, 'triangle', 4600);
      this.playSoftTone(ctx, mtof(Math.min(108, midi + 12)), t + 0.014, 0.44, 0.022 * sfxVol, 'sine', 5600);
    });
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
    if (!this.canPlaySfx(`origin:${element}:${isFinisher ? 'finisher' : hitIndex}`, 24)) return;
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
      subG.connect(this.masterGain ?? ctx.destination);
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
    punchG.connect(this.masterGain ?? ctx.destination);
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

  playBossUltimateSfx(
    element: ElementType,
    rank: BossSkillRank = 'ultimate',
    isAstral = false
  ): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.canPlaySfx(`boss_ult:${element}:${rank}:${isAstral ? 1 : 0}`)) return;
    const now = ctx.currentTime;
    const sfxVol = Math.max(0, Math.min(1, this.prefs.sfxVolume));
    const useCathedral = rank === 'ultimate' || isAstral;

    const rootByElement: Record<ElementType, number> = {
      fire: 50, // D minor cathedral root
      ice: 55, // G minor crystalline root
      earth: 45, // A minor tectonic root
      lightning: 52, // E minor storm root
    };
    const rootMidi = rootByElement[element] ?? 50;

    // 1) Deep timpani sub-bass boom (clamped <= 0.14 * sfxVol)
    const timpaniPeak = Math.min(
      0.14 * sfxVol,
      (useCathedral ? 0.135 : rank === 'signature' ? 0.095 : 0.065) * sfxVol
    );
    const timpaniDur = useCathedral ? 0.62 : rank === 'signature' ? 0.4 : 0.22;
    const timpaniStartHz = useCathedral ? 118 : rank === 'signature' ? 128 : 148;
    const timpaniEndHz = useCathedral ? 30 : rank === 'signature' ? 42 : 58;
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(timpaniStartHz, now);
    sub.frequency.exponentialRampToValueAtTime(timpaniEndHz, now + timpaniDur);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(timpaniPeak, now + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + timpaniDur + 0.03);
    sub.connect(subGain);
    subGain.connect(this.masterGain ?? ctx.destination);
    sub.start(now);
    sub.stop(now + timpaniDur + 0.06);

    // 2) Ranked harmonic layer: pipe-organ minor/tritone chord, dark brass/bell, or crisp strike
    if (useCathedral) {
      const organChord = [rootMidi - 12, rootMidi, rootMidi + 3, rootMidi + 6, rootMidi + 12];
      organChord.forEach((midi, i) => {
        const start = now + i * 0.018;
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = i <= 1 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(mtof(midi), start);

        filt.type = 'lowpass';
        filt.Q.setValueAtTime(0.95, start);
        filt.frequency.setValueAtTime(680, start);
        filt.frequency.exponentialRampToValueAtTime(i === 0 ? 1150 : 2100, start + 0.09);
        filt.frequency.exponentialRampToValueAtTime(920, start + 0.72);

        const peak = (i === 1 ? 0.026 : i === 0 ? 0.022 : 0.018) * sfxVol;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.78);

        osc.connect(filt);
        filt.connect(gain);
        gain.connect(this.masterGain ?? ctx.destination);
        osc.start(start);
        osc.stop(start + 0.82);
      });

      if (isAstral) {
        this.playSoftTone(
          ctx,
          mtof(Math.min(104, rootMidi + 18)),
          now + 0.05,
          0.72,
          0.018 * sfxVol,
          'sine',
          4200
        );
      }
    } else if (rank === 'signature') {
      const brassChord = [rootMidi, rootMidi + 3, rootMidi + 7];
      brassChord.forEach((midi, i) => {
        const start = now + i * 0.02;
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(mtof(midi), start);

        filt.type = 'lowpass';
        filt.Q.setValueAtTime(1.0, start);
        filt.frequency.setValueAtTime(540, start);
        filt.frequency.exponentialRampToValueAtTime(1750, start + 0.06);
        filt.frequency.exponentialRampToValueAtTime(820, start + 0.4);

        const peak = (i === 0 ? 0.028 : 0.022) * sfxVol;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.024);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

        osc.connect(filt);
        filt.connect(gain);
        gain.connect(this.masterGain ?? ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
      this.playSoftTone(
        ctx,
        mtof(rootMidi + 12),
        now + 0.03,
        0.36,
        0.016 * sfxVol,
        'sine',
        3400
      );
    } else {
      this.playSoftTone(ctx, mtof(rootMidi + 12), now, 0.18, 0.028 * sfxVol, 'triangle', 2200);
      this.playSoftTone(ctx, mtof(rootMidi + 15), now + 0.02, 0.16, 0.022 * sfxVol, 'triangle', 2400);
    }

    // 3) Element-tinted dragon-breath / discharge filter-swept noise roar (clamped <= 0.12 * sfxVol)
    const roarPeak = Math.min(
      0.12 * sfxVol,
      (useCathedral ? 0.115 : rank === 'signature' ? 0.072 : 0.042) * sfxVol
    );
    const roarDur = useCathedral ? 0.58 : rank === 'signature' ? 0.36 : 0.18;
    const roarDelay = useCathedral ? 0.02 : rank === 'signature' ? 0.015 : 0;
    const noiseSpec: Record<
      ElementType,
      { type: BiquadFilterType; startHz: number; endHz: number; q: number }
    > = {
      fire: { type: 'bandpass', startHz: 1150, endHz: 190, q: 1.0 },
      ice: { type: 'highpass', startHz: 2900, endHz: 680, q: 1.35 },
      earth: { type: 'lowpass', startHz: 560, endHz: 95, q: 1.1 },
      lightning: { type: 'highpass', startHz: 2650, endHz: 820, q: 1.45 },
    };
    const spec = noiseSpec[element] ?? noiseSpec.fire;
    this.playFilteredNoise(
      ctx,
      now + roarDelay,
      roarDur,
      roarPeak,
      spec.type,
      spec.startHz,
      spec.endHz,
      spec.q
    );
  }

  playFanfare(kind: 'levelup' | 'lesson' | 'victory' | 'origin'): void {
    if (!this.prefs.sfxEnabled || !this.unlocked || this.prefs.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    if (!this.canPlaySfx(`fanfare:${kind}`)) return;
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
