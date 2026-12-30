import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BOSS_RUSH_MAX_WAVE } from '../data/bossRush';
import { CLASSMATES, getClassmateSprite } from '../data/classmates';
import { ELEMENTS, STATUS_META } from '../data/elements';
import { MONSTERS, ZONE_MAP, ZONES } from '../data/monsters';
import {
  getActorSheetSrc,
  getBossVfxSheetSrc,
  getHeroAegisVfxSheetSrc,
  getHeroCastSheetSrc,
  getOriginDomainBgSrc,
  getSpellVfxSheetSrc,
  getStrikerVfxSheetSrc,
} from '../engine/assets';
import { formatCombatNumber } from '../engine/combat';
import { soundEngine } from '../engine/sound';
import {
  acquireVfxSheet,
  isStageAssetDecoded,
  prewarmStageAsset,
  warmupActiveCombatSheets,
  warmupZoneStageAssets,
} from '../engine/vfxTexturePool';
import type {
  BattleState,
  BattleVfx,
  BossSkillRank,
  ClassmateId,
  ElementType,
  EnemyChargingVisualState,
  FloatingText,
  SpellData,
} from '../types/game';
import { BattleCanvasFx } from './BattleCanvasFx';

interface BattleStageProps {
  battle: BattleState;
  battleSpeed: 1 | 1.5 | 2;
  soundOn: boolean;
  paused?: boolean;
  lowPowerOverlay?: boolean;
  unlockedZoneIds: string[];
  activeDeckSpells?: Array<{ element: ElementType; tier: number }>;
  originUnlocked?: boolean;
  originSpell?: SpellData | null;
  originSpellLv?: number;
  originQueued?: boolean;
  alreadyDefeatedBoss?: boolean;
  onTriggerOrigin?: () => void;
  onToggleSound: () => void;
  onCycleSpeed: () => void;
  onSelectZone: (zoneId: string) => void;
  onRetreatExam?: () => void;
}

const SHEET_COLS = 6;
const HERO_CELL_W = 320;
const HERO_CELL_H = 280;
const VFX_CELL_S = 240;
const VFX_RENDER_S = 480; // 2x Retina High-DPI buffer for silky 60fps sub-frame cross-dissolve

const VFX_ELEMENTS: ElementType[] = ['fire', 'ice', 'earth', 'lightning'];
const ELEMENT_GLOW_HEX: Record<ElementType, string> = {
  fire: '#ff7043',
  ice: '#6ecbff',
  earth: '#7be382',
  lightning: '#ffe259',
};

const FLOATING_ENEMY_IDS = new Set<string>([
  'mon_cursed_tome',
  'mon_ink_shade',
  'mon_glacier_mirror',
  'mon_flare_moth',
  'mon_star_wisp',
  'mon_astral_mirror',
  'mon_tide_jelly',
  'mon_rime_gargoyle',
  'mon_abyssal_grimoire',
  'mon_void_prism_golem',
  'mon_hourglass_wraith',
  'mon_pendulum_valkyrie',
  'mon_rift_astrologer',
  'mon_nebula_seraph_wisp',
  'boss_starlight_phantom',
  'boss_chronos_archivist',
  'boss_void_eclipse_leviathan',
  'boss_mirror_archmage',
  'boss_abyssal_glacier_wyrm',
  'mon_demonic_imp_scholar',
  'mon_frost_lich_chancellor',
  'boss_cult_lucian',
  'boss_archbishop_malakai',
  'mon_honeybee_pixie',
  'mon_puffer_pirate',
  'mon_potion_mimic',
  'mon_origami_griffin',
  'mon_cloud_sheep',
  'mon_solar_cherub_harp',
  'mon_eclipse_eye_bat',
  'mon_phantom_living_armor',
  'mon_nebula_morpho_pixie',
  'mon_cloud_skiff_sailor',
  'mon_rainbow_prism_jelly',
  'mon_windfeather_pegasus',
  'mon_starfall_undine',
  'mon_astral_koi_spirit',
  'mon_jade_scroll_owl',
  'mon_celestial_quill_cherub',
  'mon_sunwheel_valkyrie_spear',
  'mon_nebula_manta_rider',
  'mon_starcoral_seahorse',
  'mon_empyrean_lyre_seraph',
  'mon_chrono_halo_paladin',
  'mon_zodiac_diamond_archon',
  'boss_aetheria_wind_harbor_archon',
  'boss_aetheria_starfall_leviathan',
  'boss_aetheria_equinox_arbiter',
  'boss_aetheria_skywhale_monarch',
  'boss_aetheria_seraph_prime_luminas',
  // v12.0 flying monsters & bosses
  'mon_stained_glass_butterfly',
  'mon_choir_bell_cherub',
  'mon_orrery_planet_wisp',
  'mon_brass_telescope_owl',
  'mon_cursed_urn_wraith',
  'mon_cursed_halberd_phantom',
  'mon_aether_sail_phantom',
  'mon_clockflower_fairy',
  'mon_mythril_hammer_cherub',
  'mon_starsea_jelly_seraph',
  'mon_constellation_swan_knight',
  'boss_stained_glass_seraph_statue',
  'boss_aurora_crystal_empress',
  'boss_starship_admiral_chrononaut',
  'boss_genesis_eternity_ouroboros',
  // v13.0 flying monsters & bosses
  'mon_lantern_sugar_moth',
  'mon_moon_swan_spirit',
  'mon_dragonbone_wyvern',
  'mon_ash_altar_lich',
  'mon_lighthouse_seagull_mage',
  'mon_starlight_jelly_ray',
  'mon_zero_grav_pendulum_eye',
  'mon_nebula_doppel_wisp',
  'mon_astral_prism_valkyrie',
  'mon_void_anchor_drake',
  'mon_dawn_seraph_sentinel',
  'mon_primordial_star_griffin',
  'boss_starsea_coral_siren_lorelei',
  'boss_starsea_nebula_twins_castor',
  'boss_starsea_ark_leviathan_tiamat',
  'boss_starsea_dawn_creator_lumiere',
  // v14.0 flying monsters & bosses
  'mon_spring_bell_sparrow',
  'mon_frost_waterfall_nixie',
  'mon_windmill_breeze_sylph',
  'mon_obsidian_organ_phantom',
  'mon_mist_lantern_swan',
  'mon_reed_harp_pixie',
  'mon_teacup_sugar_fairy',
  'mon_maple_quill_owl',
  'mon_four_season_archpixie',
  'mon_primordial_garland_valkyrie',
  'mon_fae_crown_pegasus',
  'boss_tirnanog_teaparty_duchess_mab',
  'boss_tirnanog_autumn_chronicler_ogma',
  'boss_tirnanog_seasons_queen_titania',
]);

function getZoneAtmosphereClass(zoneId: string): string {
  switch (zoneId) {
    case 'coral_beach_cove':
    case 'moonlit_waterlily_lake':
    case 'tirnanog_silver_ferry':
      return 'atmo-coastal';
    case 'misty_forest':
    case 'fairy_herb_pond':
    case 'tirnanog_giant_mushroom_wood':
    case 'tirnanog_worldtree_root_shrine':
      return 'atmo-forest';
    case 'firefly_willow_creek':
    case 'aetheria_chronos_garden':
    case 'starlight_candy_attic':
    case 'tirnanog_fairy_tea_pavilion':
      return 'atmo-firefly';
    case 'sundial_rose_labyrinth':
    case 'cherry_clock_promenade':
      return 'atmo-rose';
    case 'milkyway_glass_conservatory':
    case 'starlight_stained_gallery':
      return 'atmo-conservatory';
    case 'library_depths':
    case 'festival_lantern_street':
    case 'moonlight_alchemy_attic':
    case 'clocktower_interior':
    case 'aetheria_astral_forge_sanctum':
    case 'tirnanog_autumn_archive':
      return 'atmo-lantern';
    case 'frozen_lake':
    case 'blizzard_spire_wall':
    case 'iceflower_crystal_falls':
      return 'atmo-frost';
    case 'crystal_cave':
    case 'starlight_observatory':
    case 'astral_abyss_archive':
    case 'temporal_rift_corridor':
    case 'demon_obsidian_frontier':
    case 'demon_lava_forge':
    case 'demon_eclipse_barracks':
    case 'demon_ashen_catacombs':
    case 'demon_eclipse_treasury':
    case 'abyss_dragonbone_altar':
    case 'obsidian_chalice_cathedral':
      return 'atmo-abyss';
    case 'aetheria_rainbow_cloud_dock':
    case 'aetheria_windsong_plateau':
      return 'atmo-aetheria';
    case 'aetheria_inverted_starfall':
    case 'aetheria_sunken_starship_ruins':
    case 'starsea_lighthouse_pier':
    case 'starsea_meteor_atoll':
      return 'atmo-starfall';
    case 'aetheria_skywhale_nebula_sea':
    case 'aetheria_empyrean_crown_sanctum':
    case 'aetheria_prism_aurora_ridge':
    case 'aetheria_genesis_star_sea':
    case 'starsea_zero_gravity_ruins':
    case 'starsea_nebula_mirror_hall':
      return 'atmo-aurora';
    case 'ancient_altar':
    case 'sky_floating_garden':
    case 'genesis_constellation_altar':
    case 'demon_king_citadel':
    case 'aetheria_jade_sky_library':
    case 'aetheria_equinox_scale_temple':
    case 'celestial_orrery_dome':
    case 'twilight_astrolabe_terrace':
    case 'starsea_primordial_ark_deck':
    case 'starsea_eternal_dawn_throne':
    case 'tirnanog_four_seasons_throne':
      return 'atmo-celestial';
    case 'clover_honey_orchard':
    case 'golden_wheat_ridge':
    default:
      return 'atmo-meadow';
  }
}

// Cumulative anime-eased timeline (ms at 1x) across all 24 hero frames
// f8 peak release triggers at FRAME_TIMESTAMPS_MS[7] === 82ms @1x (~53ms @2x)
const FRAME_DURATIONS_MS = [
  0, 11, 11, 12, 12, 12, 12, 12, 56, 56, 54, 54, 52, 50, 21, 21, 20, 19, 19, 18, 18, 17, 17, 16,
];

const FRAME_TIMESTAMPS_MS: number[] = (() => {
  const out: number[] = [0];
  let acc = 0;
  for (let i = 1; i < FRAME_DURATIONS_MS.length; i += 1) {
    acc += FRAME_DURATIONS_MS[i];
    out.push(acc);
  }
  return out;
})();
const TOTAL_CAST_MS = FRAME_TIMESTAMPS_MS[FRAME_TIMESTAMPS_MS.length - 1] + 34;

type AllyVfxPhaseState = {
  vfxId: number;
  frameIdx: number;
  inDetonation: boolean;
  pastF14: boolean;
};

// oxlint-disable-next-line react/only-export-components
export function computeSpellVfxTimingMs(
  vfx: BattleVfx,
  channel: 'ally' | 'striker' | 'enemy',
  battleSpeed: 1 | 1.5 | 2
): {
  speedDiv: number;
  onsetDelayMs: number;
  totalAnimMs: number;
  f14EndMs: number;
  f16PeakEndMs: number;
} {
  const spellTier = vfx.spellTier ?? 1;
  const isOriginMultiHit = spellTier >= 5 && Boolean(vfx.originHitIndex);
  const speedDiv = isOriginMultiHit
    ? 1
    : battleSpeed === 2
      ? 1.55
      : battleSpeed === 1.5
        ? 1.25
        : 1;
  const onsetDelayMs = isOriginMultiHit
    ? 0
    : channel === 'striker'
      ? 155 / speedDiv
      : channel === 'enemy'
        ? 95 / speedDiv
        : vfx.caster === 'hero'
          ? (vfx.target !== 'enemy' ? 65 : vfx.style === 'lightning_strike' ? 140 : 208) /
            speedDiv
          : 185 / speedDiv;
  const totalAnimMs = isOriginMultiHit
    ? vfx.isOriginFinisher
      ? 640
      : 420
    : (channel === 'striker'
        ? 820
        : spellTier >= 5
          ? 1140
          : spellTier >= 4
            ? 980
            : spellTier >= 3
              ? 880
              : spellTier >= 2
                ? 790
                : vfx.style === 'lightning_strike'
                  ? 640
                  : vfx.style === 'enemy_bolt'
                    ? 540
                    : 720) / speedDiv;
  const f14EndMs = onsetDelayMs + (14 / 23.99) * totalAnimMs;
  const f16PeakEndMs = onsetDelayMs + (17 / 23.99) * totalAnimMs;
  return { speedDiv, onsetDelayMs, totalAnimMs, f14EndMs, f16PeakEndMs };
}

const HeroSprite24f: React.FC<{
  skinGrade: 1 | 2 | 3 | 4;
  element: BattleVfx['element'];
  castTriggerId: number;
  shieldBlockTriggerId?: number;
  heavyHitTriggerId?: number;
  battleSpeed: 1 | 1.5 | 2;
  isHit: boolean;
  paused?: boolean;
  holdReleaseUntilRef?: React.MutableRefObject<number>;
  allyVfxPhaseRef?: React.MutableRefObject<AllyVfxPhaseState>;
}> = ({
  skinGrade,
  element,
  castTriggerId,
  shieldBlockTriggerId = 0,
  heavyHitTriggerId = 0,
  battleSpeed,
  isHit,
  paused = false,
  holdReleaseUntilRef,
  allyVfxPhaseRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const lastTriggerRef = useRef<number>(0);
  const lastShieldBlockRef = useRef<number>(0);
  const lastHeavyHitRef = useRef<number>(0);
  const isCastingRef = useRef(false);
  const currentFrameRef = useRef<number>(0);
  const castRafRef = useRef<number>(0);
  const interruptedFrameRef = useRef<number>(0);
  const interruptedAtRef = useRef<number>(0);
  const [isCasting, setIsCasting] = useState(false);

  const drawFrame = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current;
    const img = sheetRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(23, frameIdx));
    currentFrameRef.current = clamped;
    canvas.dataset.heroFrame = String(clamped);
    const col = clamped % SHEET_COLS;
    const row = Math.floor(clamped / SHEET_COLS);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      col * HERO_CELL_W,
      row * HERO_CELL_H,
      HERO_CELL_W,
      HERO_CELL_H,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }, []);

  useEffect(() => {
    let active = true;
    let drawn = false;
    const src = getHeroCastSheetSrc(skinGrade, element);
    const applyImg = (readyImg: HTMLImageElement) => {
      if (!active || drawn) return;
      drawn = true;
      sheetRef.current = readyImg;
      drawFrame(0);
    };
    const img = prewarmStageAsset(src, src, (_decodedSrc, decodedImg) => {
      applyImg(decodedImg);
    });
    if (img && img.complete && img.naturalWidth > 0) {
      applyImg(img);
    }
    return () => {
      active = false;
    };
  }, [skinGrade, element, drawFrame]);

  useEffect(() => {
    if (paused) {
      interruptedFrameRef.current = 0;
      interruptedAtRef.current = 0;
      if (castTriggerId !== 0) lastTriggerRef.current = castTriggerId;
      return;
    }
    if (castTriggerId === 0 || castTriggerId === lastTriggerRef.current) return;
    lastTriggerRef.current = castTriggerId;
    if (document.hidden) return;

    const speedDiv = battleSpeed === 2 ? 1.55 : battleSpeed === 1.5 ? 1.25 : 1;
    const resumeFromCoil =
      (isCastingRef.current && currentFrameRef.current >= 15) ||
      (interruptedFrameRef.current >= 15 && performance.now() - interruptedAtRef.current < 120);
    interruptedFrameRef.current = 0;
    interruptedAtRef.current = 0;
    const startTime = resumeFromCoil
      ? performance.now() - FRAME_TIMESTAMPS_MS[1] / speedDiv
      : performance.now();
    let lastDrawn = -1;
    let startedFlag = false;
    isCastingRef.current = true;

    const resetTransform = () => {
      isCastingRef.current = false;
      if (canvasRef.current) {
        canvasRef.current.style.transform = '';
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        castRafRef.current = 0;
        resetTransform();
        drawFrame(0);
        setIsCasting(false);
        return;
      }
      const navAt = (window as unknown as { __lumiaNavAt?: number }).__lumiaNavAt ?? -1000;
      if (now - navAt >= 0 && now - navAt < 48) {
        castRafRef.current = window.requestAnimationFrame(tick);
        return;
      }
      if (!startedFlag) {
        startedFlag = true;
        setIsCasting(true);
      }
      const elapsed = (now - startTime) * speedDiv;
      if (elapsed >= TOTAL_CAST_MS) {
        castRafRef.current = 0;
        resetTransform();
        drawFrame(0);
        setIsCasting(false);
        return;
      }

      let frameIdx = 1;
      for (let i = FRAME_TIMESTAMPS_MS.length - 1; i >= 1; i -= 1) {
        if (elapsed >= FRAME_TIMESTAMPS_MS[i - 1]) {
          frameIdx = i;
          break;
        }
      }

      const phase = allyVfxPhaseRef?.current;
      const holdingForPhase = Boolean(phase && phase.vfxId === castTriggerId && !phase.pastF14);
      if (
        frameIdx >= 14 &&
        (now < (holdReleaseUntilRef?.current ?? 0) || holdingForPhase) &&
        now - startTime < Math.round(500 / speedDiv)
      ) {
        frameIdx = 13;
      }

      if (frameIdx !== lastDrawn) {
        lastDrawn = frameIdx;
        drawFrame(frameIdx);
      }

      // 60fps continuous sub-pixel grounded foot-anchored weight transfer (0.00px stage layout shift!)
      if (canvasRef.current) {
        const norm = Math.max(0, Math.min(1, elapsed / TOTAL_CAST_MS));
        let dx = 0;
        let sx = 1;
        let sy = 1;
        if (norm < 0.14) {
          const ease = Math.sin((norm / 0.14) * (Math.PI * 0.5));
          dx = -1.5 * ease;
          sx = 1 + 0.01 * ease;
          sy = 1 - 0.01 * ease;
        } else if (norm < 0.28) {
          const ease = Math.sin(((norm - 0.14) / 0.14) * (Math.PI * 0.5));
          dx = -1.5 + 5.0 * ease;
          sx = 1.01 - 0.015 * ease;
          sy = 0.99 + 0.022 * ease;
        } else {
          const settle = 0.5 * (1 + Math.cos(((norm - 0.28) / 0.72) * Math.PI));
          dx = 3.5 * settle;
          sx = 1 - 0.005 * settle;
          sy = 1 + 0.012 * settle;
        }
        canvasRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      castRafRef.current = window.requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) {
        if (castRafRef.current) {
          window.cancelAnimationFrame(castRafRef.current);
          castRafRef.current = 0;
        }
        resetTransform();
        drawFrame(0);
        setIsCasting(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    castRafRef.current = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (castRafRef.current) {
        window.cancelAnimationFrame(castRafRef.current);
        castRafRef.current = 0;
      }
      if (isCastingRef.current && currentFrameRef.current >= 15) {
        interruptedFrameRef.current = currentFrameRef.current;
        interruptedAtRef.current = performance.now();
      } else {
        interruptedFrameRef.current = 0;
        interruptedAtRef.current = 0;
      }
      resetTransform();
    };
  }, [castTriggerId, battleSpeed, paused, drawFrame, holdReleaseUntilRef, allyVfxPhaseRef]);

  // Tactile hero defensive brace & sapphire-gold rim glow on Aegis shield absorption
  useEffect(() => {
    if (paused) {
      if (shieldBlockTriggerId !== 0) lastShieldBlockRef.current = shieldBlockTriggerId;
      return;
    }
    if (shieldBlockTriggerId === 0 || shieldBlockTriggerId === lastShieldBlockRef.current) {
      return;
    }
    lastShieldBlockRef.current = shieldBlockTriggerId;
    if (document.hidden) return;
    const start = performance.now();
    let rafId = 0;
    const durationMs = 260;

    const resetStyle = () => {
      if (canvasRef.current) {
        if (!isCastingRef.current) {
          canvasRef.current.style.transform = '';
        }
        canvasRef.current.style.filter = '';
      }
    };

    const stepBlock = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        resetStyle();
        return;
      }
      const el = canvasRef.current;
      if (!el) return;
      const ms = now - start;
      if (ms >= durationMs) {
        rafId = 0;
        resetStyle();
        return;
      }
      const norm = ms / durationMs;
      const pulse = Math.sin(norm * Math.PI);
      if (!isCastingRef.current) {
        const dx = norm < 0.25 ? -3.5 * (norm / 0.25) : -3.5 * 0.5 * (1 + Math.cos(((norm - 0.25) / 0.75) * Math.PI));
        el.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      }
      const glowAlpha = (0.85 * pulse).toFixed(2);
      el.style.filter = `brightness(${(1 + 0.14 * pulse).toFixed(2)}) drop-shadow(0 0 10px rgba(96, 184, 255, ${glowAlpha}))`;
      rafId = window.requestAnimationFrame(stepBlock);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        resetStyle();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = window.requestAnimationFrame(stepBlock);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
      resetStyle();
    };
  }, [shieldBlockTriggerId, paused]);

  // Tactile hero recoil on unblocked boss signature/ultimate HP damage
  useEffect(() => {
    if (paused) {
      if (heavyHitTriggerId !== 0) lastHeavyHitRef.current = heavyHitTriggerId;
      return;
    }
    if (heavyHitTriggerId === 0 || heavyHitTriggerId === lastHeavyHitRef.current) {
      return;
    }
    lastHeavyHitRef.current = heavyHitTriggerId;
    if (document.hidden) return;
    const start = performance.now();
    let rafId = 0;
    const durationMs = 280;

    const resetStyle = () => {
      if (canvasRef.current) {
        if (!isCastingRef.current) {
          canvasRef.current.style.transform = '';
        }
        canvasRef.current.style.filter = '';
      }
    };

    const stepHeavy = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        resetStyle();
        return;
      }
      const el = canvasRef.current;
      if (!el) return;
      const ms = now - start;
      if (ms >= durationMs) {
        rafId = 0;
        resetStyle();
        return;
      }
      const norm = ms / durationMs;
      if (!isCastingRef.current) {
        const dx =
          norm < 0.22
            ? -7.0 * Math.sin((norm / 0.22) * (Math.PI * 0.5))
            : -7.0 * 0.5 * (1 + Math.cos(((norm - 0.22) / 0.78) * Math.PI));
        el.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      }
      el.style.filter =
        ms < 90 ? 'brightness(1.26) saturate(1.12) drop-shadow(0 0 8px rgba(255, 96, 72, 0.72))' : '';
      rafId = window.requestAnimationFrame(stepHeavy);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        resetStyle();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = window.requestAnimationFrame(stepHeavy);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
      resetStyle();
    };
  }, [heavyHitTriggerId, paused]);

  return (
    <canvas
      ref={canvasRef}
      width={HERO_CELL_W}
      height={HERO_CELL_H}
      style={{ transformOrigin: '41% 95%' }}
      className={`hero-anim-frame stage-actor-img ${
        !isCasting && !paused ? 'frame-idle-breath' : ''
      } ${isHit ? 'anim-hit' : ''}`}
      aria-label="주인공 전투 애니메이션"
    />
  );
};

const ACTOR_DURATIONS_MS = [
  0,
  20, 20, 20, 22, 22, 22, 22, 22, 22, 22, 24,
  48, 46, 44, 42,
  38, 36, 36, 34, 34, 32, 32, 30,
];

const ACTOR_TIMESTAMPS_MS: number[] = (() => {
  const out: number[] = [0];
  let acc = 0;
  for (let i = 1; i < ACTOR_DURATIONS_MS.length; i += 1) {
    acc += ACTOR_DURATIONS_MS[i];
    out.push(acc);
  }
  return out;
})();
const TOTAL_ACTOR_MS = ACTOR_TIMESTAMPS_MS[ACTOR_TIMESTAMPS_MS.length - 1] + 30;

const ActorSprite24f: React.FC<{
  sheetSrc: string;
  cellSize: number;
  castTriggerId: number;
  hitTriggerId?: number;
  actorRole?: 'enemy' | 'pet';
  isBoss?: boolean;
  attackRank?: BossSkillRank;
  element?: ElementType;
  battleSpeed: 1 | 1.5 | 2;
  baseClass: string;
  idleClass: string;
  stateClass?: string;
  paused?: boolean;
  ariaLabel: string;
}> = ({
  sheetSrc,
  cellSize,
  castTriggerId,
  hitTriggerId = 0,
  actorRole,
  isBoss = false,
  attackRank,
  element = 'fire',
  battleSpeed,
  baseClass,
  idleClass,
  stateClass = '',
  paused = false,
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const lastTriggerRef = useRef<number>(0);
  const lastHitRef = useRef<number>(0);
  const isActingRef = useRef(false);
  const [isActing, setIsActing] = useState(false);

  const drawFrame = useCallback(
    (frameIdx: number) => {
      const canvas = canvasRef.current;
      const img = sheetRef.current;
      if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(23, frameIdx));
      const col = clamped % SHEET_COLS;
      const row = Math.floor(clamped / SHEET_COLS);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        img,
        col * cellSize,
        row * cellSize,
        cellSize,
        cellSize,
        0,
        0,
        canvas.width,
        canvas.height
      );
    },
    [cellSize]
  );

  useEffect(() => {
    let active = true;
    let drawn = false;
    const img = prewarmStageAsset(sheetSrc, sheetSrc, (_decodedSrc, decodedImg) => {
      if (!active || drawn) return;
      drawn = true;
      sheetRef.current = decodedImg;
      queueMicrotask(() => {
        if (!active) return;
        isActingRef.current = false;
        setIsActing(false);
      });
      drawFrame(0);
    });
    if (img && img.complete && img.naturalWidth > 0 && !drawn) {
      drawn = true;
      sheetRef.current = img;
      drawFrame(0);
    }
    return () => {
      active = false;
    };
  }, [sheetSrc, drawFrame]);

  useEffect(() => {
    if (paused) {
      if (castTriggerId !== 0) lastTriggerRef.current = castTriggerId;
      return;
    }
    if (castTriggerId === 0 || castTriggerId === lastTriggerRef.current) return;
    lastTriggerRef.current = castTriggerId;
    if (document.hidden) return;

    const speedDiv = battleSpeed === 2 ? 1.55 : battleSpeed === 1.5 ? 1.25 : 1;
    const startTime = performance.now();
    let rafId = 0;
    let lastDrawn = -1;
    let startedFlag = false;
    const glowHex = ELEMENT_GLOW_HEX[element];
    const isBossSpecial = Boolean(
      isBoss && (attackRank === 'signature' || attackRank === 'ultimate')
    );
    const windUpX = isBossSpecial ? 13 : 8;
    const strikeX =
      isBoss && attackRank === 'ultimate'
        ? -38
        : isBoss && attackRank === 'signature'
          ? -28
          : -16;
    const strikeSx =
      isBoss && attackRank === 'ultimate'
        ? 1.12
        : isBoss && attackRank === 'signature'
          ? 1.07
          : 1.03;
    const strikeSy =
      isBoss && attackRank === 'ultimate'
        ? 0.96
        : isBoss && attackRank === 'signature'
          ? 0.97
          : 0.98;

    isActingRef.current = true;
    const clearActionStyle = () => {
      isActingRef.current = false;
      if (canvasRef.current) {
        canvasRef.current.style.transform = '';
        canvasRef.current.style.filter = '';
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        clearActionStyle();
        drawFrame(0);
        setIsActing(false);
        return;
      }
      if (!startedFlag) {
        startedFlag = true;
        setIsActing(true);
      }
      const elapsed = (now - startTime) * speedDiv;
      if (elapsed >= TOTAL_ACTOR_MS) {
        rafId = 0;
        clearActionStyle();
        drawFrame(0);
        setIsActing(false);
        return;
      }

      let frameIdx = 1;
      for (let i = ACTOR_TIMESTAMPS_MS.length - 1; i >= 1; i -= 1) {
        if (elapsed >= ACTOR_TIMESTAMPS_MS[i - 1]) {
          frameIdx = i;
          break;
        }
      }

      if (frameIdx !== lastDrawn) {
        lastDrawn = frameIdx;
        drawFrame(frameIdx);
      }

      const el = canvasRef.current;
      if (el) {
        const norm = Math.max(0, Math.min(1, elapsed / TOTAL_ACTOR_MS));
        if (actorRole === 'enemy') {
          if (norm < 0.2) {
            // Phase 1: wind-up right with element rim aura
            const ease = Math.sin((norm / 0.2) * (Math.PI * 0.5));
            const tx = windUpX * ease;
            const sx = 1 - 0.04 * ease;
            const sy = 1 + 0.04 * ease;
            el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
            el.style.filter = `brightness(1.18) drop-shadow(0 0 10px ${glowHex})`;
          } else if (norm < 0.44) {
            // Phase 2: snap left toward hero
            const ease = Math.sin(((norm - 0.2) / 0.24) * (Math.PI * 0.5));
            const tx = windUpX + (strikeX - windUpX) * ease;
            const sx = 0.96 + (strikeSx - 0.96) * ease;
            const sy = 1.04 + (strikeSy - 1.04) * ease;
            el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
            el.style.filter = `brightness(1.14) drop-shadow(0 0 10px ${glowHex})`;
          } else {
            // Phase 3: smooth cosine settle back to 0px, scale(1, 1)
            const settle = 0.5 * (1 + Math.cos(((norm - 0.44) / 0.56) * Math.PI));
            const tx = strikeX * settle;
            const sx = 1 + (strikeSx - 1) * settle;
            const sy = 1 + (strikeSy - 1) * settle;
            el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
            el.style.filter =
              settle > 0.22 ? `brightness(${(1 + 0.1 * settle).toFixed(2)})` : '';
          }
        } else if (actorRole === 'pet') {
          // Grounded 60fps puppet squash-and-stretch hop arc
          if (norm < 0.22) {
            const t = Math.sin((norm / 0.22) * (Math.PI * 0.5));
            el.style.transform = `translate3d(${(-1.5 * t).toFixed(2)}px, ${(1 * t).toFixed(2)}px, 0) scale(${(1 + 0.08 * t).toFixed(3)}, ${(1 - 0.10 * t).toFixed(3)})`;
          } else if (norm < 0.54) {
            const u = (norm - 0.22) / 0.32;
            const arc = Math.sin(u * Math.PI);
            el.style.transform = `translate3d(${(-1.5 + 17.5 * Math.sin(u * Math.PI * 0.85)).toFixed(2)}px, ${(-11 * arc).toFixed(2)}px, 0) rotate(${(-5 * arc).toFixed(2)}deg) scale(${(1 - 0.04 * arc).toFixed(3)}, ${(1 + 0.05 * arc).toFixed(3)})`;
          } else {
            const v = (norm - 0.54) / 0.46;
            const bounce = Math.sin(v * Math.PI) * (1 - v);
            el.style.transform = `translate3d(${(12 * (1 - v) * (1 - v)).toFixed(2)}px, 0, 0) scale(${(1 + 0.03 * bounce).toFixed(3)}, ${(1 - 0.03 * bounce).toFixed(3)})`;
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        clearActionStyle();
        drawFrame(0);
        setIsActing(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearActionStyle();
    };
  }, [castTriggerId, battleSpeed, paused, drawFrame, actorRole, isBoss, attackRank, element]);

  // 60fps tactile 42ms Hit-Stop + damped spring micro-recoil on struck target (Hit-Priority Lock when acting!)
  useEffect(() => {
    if (paused) {
      if (hitTriggerId !== 0) lastHitRef.current = hitTriggerId;
      return;
    }
    if (hitTriggerId === 0 || hitTriggerId === lastHitRef.current) return;
    lastHitRef.current = hitTriggerId;
    if (document.hidden) return;
    const start = performance.now();
    let rafId = 0;

    const resetHitStyle = () => {
      if (canvasRef.current) {
        if (!isActingRef.current) {
          canvasRef.current.style.transform = '';
          canvasRef.current.style.filter = '';
        }
      }
    };

    const stepHit = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        resetHitStyle();
        return;
      }
      const el = canvasRef.current;
      if (!el) return;
      const ms = now - start;
      if (ms >= 210) {
        rafId = 0;
        resetHitStyle();
        return;
      }
      if (isActingRef.current) {
        // Hit-Priority Lock: preserve active attack lunge transform; apply brief brightness flash only
        el.style.filter = ms < 45 ? 'brightness(1.24)' : el.style.filter;
        if (ms >= 45) {
          rafId = 0;
          return;
        }
        rafId = window.requestAnimationFrame(stepHit);
        return;
      }
      if (ms < 42) {
        // Tactile Hit-Stop freeze & white-gold flash
        el.style.transform = 'translate3d(4.5px, -1px, 0) scale(1.024, 0.978)';
        el.style.filter = 'brightness(1.36) saturate(1.14)';
      } else {
        const t = ms - 42;
        const decay = Math.exp(-t / 48);
        const rx = Math.cos(t / 15) * 5.2 * decay;
        el.style.transform = `translate3d(${rx.toFixed(2)}px, 0, 0)`;
        el.style.filter = t < 36 ? 'brightness(1.15)' : '';
      }
      rafId = window.requestAnimationFrame(stepHit);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        resetHitStyle();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = window.requestAnimationFrame(stepHit);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
      resetHitStyle();
    };
  }, [hitTriggerId, paused]);

  return (
    <canvas
      ref={canvasRef}
      width={cellSize}
      height={cellSize}
      style={actorRole === 'pet' ? { transformOrigin: '50% 92%' } : undefined}
      className={`${baseClass} stage-actor-img ${!isActing && !paused ? idleClass : ''} ${stateClass}`}
      aria-label={ariaLabel}
    />
  );
};

function resolveVfxSheetSrc(key: string): string {
  if (key === 'hero_aegis') {
    return getHeroAegisVfxSheetSrc();
  }
  if (key.startsWith('boss_')) {
    const parts = key.split('_');
    const el = parts[1] as ElementType;
    const rank = parts[2] as Exclude<BossSkillRank, 'normal'>;
    return getBossVfxSheetSrc(el, rank);
  }
  if (key.startsWith('striker_')) {
    const cid = key.slice('striker_'.length) as ClassmateId;
    return getStrikerVfxSheetSrc(cid);
  }
  const tierIdx = key.lastIndexOf('_t');
  if (tierIdx > 0) {
    const el = key.slice(0, tierIdx) as ElementType;
    const tier = Number(key.slice(tierIdx + 2)) || 1;
    return getSpellVfxSheetSrc(el, tier);
  }
  return getSpellVfxSheetSrc('fire', 1);
}

// High-DPI 480x480 60fps optical sub-frame cross-dissolve watercolor spell core renderer
const SpellVfx24f: React.FC<{
  channel: 'ally' | 'striker' | 'enemy';
  vfx: BattleVfx | null;
  battleSpeed: 1 | 1.5 | 2;
  hasSubPet?: boolean;
  suppressTopBanner?: boolean;
  paused?: boolean;
  livePhaseRef?: React.MutableRefObject<AllyVfxPhaseState>;
}> = ({
  channel,
  vfx,
  battleSpeed,
  hasSubPet = false,
  paused = false,
  livePhaseRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastVfxIdRef = useRef<number>(0);

  const placementClass =
    channel === 'striker'
      ? 'vfx-canvas-striker'
      : channel === 'enemy'
        ? vfx?.target === 'enemy'
          ? 'vfx-canvas-enemy'
          : `vfx-canvas-hero-hit${hasSubPet ? ' with-subpet' : ''}`
        : !vfx
          ? 'vfx-canvas-enemy'
          : vfx.style === 'lightning_strike'
            ? 'vfx-canvas-lightning'
            : vfx.style === 'earth_rise'
              ? 'vfx-canvas-earth'
              : vfx.style === 'ice_lance'
                ? 'vfx-canvas-ice'
                : vfx.style === 'pet_orb'
                  ? 'vfx-canvas-pet'
                  : vfx.style === 'heal_aura' ||
                      vfx.style === 'shield_aura' ||
                      vfx.style === 'buff_aura'
                    ? vfx.target === 'enemy'
                      ? 'vfx-canvas-enemy'
                      : 'vfx-canvas-hero'
                    : 'vfx-canvas-enemy';

  const rawSpellLv = vfx?.spellLevel ?? 1;
  const heroGrade = vfx?.caster === 'hero' ? (vfx.heroGrade ?? 1) : 1;
  const spellLv = rawSpellLv >= 20 ? 3 : rawSpellLv >= 10 ? 2 : 1;
  const spellTier = vfx?.spellTier ?? 1;
  const lvClass =
    channel === 'striker'
      ? 'vfx-lv-3 vfx-tier-3'
      : vfx?.caster === 'hero'
        ? spellTier >= 5
          ? 'vfx-lv-3 vfx-tier-5'
          : spellTier === 4
            ? 'vfx-lv-3 vfx-tier-4'
            : spellTier >= 3
              ? 'vfx-lv-3 vfx-tier-3'
              : spellTier >= 2
                ? 'vfx-lv-3 vfx-tier-2'
                : `vfx-lv-${spellLv}`
        : vfx?.caster === 'enemy' && spellTier >= 3
          ? 'vfx-lv-3 vfx-tier-3'
          : vfx?.caster === 'enemy' && spellTier >= 2
            ? 'vfx-lv-3 vfx-tier-2'
            : 'vfx-lv-1';


  useEffect(() => {
    const canvas = canvasRef.current;
    if (paused) {
      if (vfx) {
        lastVfxIdRef.current = vfx.id;
      }
      return;
    }
    if (!canvas || !vfx || vfx.id === lastVfxIdRef.current) return;
    lastVfxIdRef.current = vfx.id;

    const clearCanvas = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    const clearLivePhase = () => {
      if (livePhaseRef && livePhaseRef.current.vfxId === vfx.id) {
        livePhaseRef.current = {
          vfxId: vfx.id,
          frameIdx: livePhaseRef.current.frameIdx,
          inDetonation: false,
          pastF14: true,
        };
      }
    };
    if (document.hidden) {
      clearLivePhase();
      clearCanvas();
      return;
    }

    const sheetEl: ElementType =
      vfx.style === 'heal_aura'
        ? 'earth'
        : vfx.style === 'shield_aura'
          ? 'ice'
          : vfx.element;
    const resolvedTier =
      spellTier >= 5 ? 5 : spellTier === 4 ? 4 : spellTier >= 3 ? 3 : spellTier >= 2 ? 2 : 1;
    const isBossSigOrUlt =
      channel === 'enemy' &&
      vfx.target === 'hero' &&
      (vfx.bossSkillRank === 'signature' || vfx.bossSkillRank === 'ultimate');
    const sheetKey =
      channel === 'striker' && vfx.strikerId
        ? `striker_${vfx.strikerId}`
        : channel === 'enemy'
          ? isBossSigOrUlt
            ? `boss_${vfx.element}_${vfx.bossSkillRank}`
            : `${sheetEl}_t2`
          : `${sheetEl}_t${resolvedTier}`;
    const fallbackKey =
      channel === 'striker'
        ? `${sheetEl}_t3`
        : channel === 'enemy'
          ? `${sheetEl}_t2`
          : `${sheetEl}_t1`;
    const secondaryFallbackKey = `${sheetEl}_t1`;

    // Pre-acquire once per VFX trigger so sheets stay warm without LRU churn every 16ms frame.
    const primarySheet = acquireVfxSheet(sheetKey, resolveVfxSheetSrc(sheetKey));
    const fallbackSheet =
      fallbackKey === sheetKey
        ? primarySheet
        : acquireVfxSheet(fallbackKey, resolveVfxSheetSrc(fallbackKey));
    const secondaryFallbackSheet =
      secondaryFallbackKey === sheetKey
        ? primarySheet
        : secondaryFallbackKey === fallbackKey
          ? fallbackSheet
          : acquireVfxSheet(secondaryFallbackKey, resolveVfxSheetSrc(secondaryFallbackKey));
    const aegisSheet =
      channel === 'enemy' && vfx.target === 'hero' && vfx.shieldBlocked
        ? acquireVfxSheet('hero_aegis', resolveVfxSheetSrc('hero_aegis'))
        : null;
    const effectiveHeroGrade = vfx.caster === 'hero' ? (vfx.heroGrade ?? 1) : 1;
    const blendKey =
      vfx.caster === 'hero' && effectiveHeroGrade >= 2 && resolvedTier === 1
        ? effectiveHeroGrade >= 3
          ? `${sheetEl}_t3`
          : `${sheetEl}_t2`
        : null;
    const blendSheet = blendKey
      ? acquireVfxSheet(blendKey, resolveVfxSheetSrc(blendKey))
      : null;

    const { onsetDelayMs, totalAnimMs } = computeSpellVfxTimingMs(vfx, channel, battleSpeed);

    const startTime = performance.now();
    let rafId = 0;
    let sfxPlayed = false;

    clearCanvas();

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        clearLivePhase();
        clearCanvas();
        return;
      }
      const navAt = (window as unknown as { __lumiaNavAt?: number }).__lumiaNavAt ?? -1000;
      if (now - navAt >= 0 && now - navAt < 48) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const sinceStart = now - startTime;
      if (sinceStart < onsetDelayMs) {
        if (livePhaseRef) {
          livePhaseRef.current = {
            vfxId: vfx.id,
            frameIdx: 0,
            inDetonation: true,
            pastF14: false,
          };
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (!sfxPlayed) {
        sfxPlayed = true;
        if (channel === 'striker') {
          // soundEngine.playStrikerAssist already fires cleanly on latestStrikerFloaterId
        } else if (spellTier >= 5 && vfx.originHitIndex) {
          soundEngine.playOriginHitSfx(
            vfx.element,
            vfx.originHitIndex,
            vfx.originTotalHits ?? 5,
            Boolean(vfx.isOriginFinisher)
          );
        } else if (
          vfx.caster === 'enemy' &&
          (vfx.bossSkillRank === 'ultimate' || vfx.bossSkillRank === 'signature')
        ) {
          soundEngine.playBossUltimateSfx(
            vfx.element,
            vfx.bossSkillRank,
            Boolean(vfx.isAstralBarrierUnleash)
          );
        } else {
          soundEngine.playSpellSfx(vfx.element, vfx.style, vfx.spellLevel ?? 1, spellTier);
        }
      }

      const elapsed = sinceStart - onsetDelayMs;
      if (elapsed >= totalAnimMs) {
        rafId = 0;
        clearLivePhase();
        clearCanvas();
        return;
      }

      const prog = Math.max(0, Math.min(0.9999, elapsed / totalAnimMs));
      const exactF = prog * 23.99;
      const f0 = Math.min(23, Math.floor(exactF));
      if (livePhaseRef) {
        livePhaseRef.current = {
          vfxId: vfx.id,
          frameIdx: f0,
          inDetonation: f0 <= 16,
          pastF14: f0 >= 14,
        };
      }

      const img =
        primarySheet && primarySheet.complete && primarySheet.naturalWidth > 0
          ? primarySheet
          : fallbackSheet && fallbackSheet.complete && fallbackSheet.naturalWidth > 0
            ? fallbackSheet
            : secondaryFallbackSheet;
      const ctx = canvas.getContext('2d');
      if (ctx && img && img.complete && img.naturalWidth > 0) {
        const f1 = Math.min(23, f0 + 1);
        const frac = exactF - f0;
        const smoothFrac = frac * frac * (3 - 2 * frac);

        // Smooth 60fps dynamic expansion & fade envelope
        const dynScale = 0.9 + 0.14 * Math.sin(Math.min(1, prog * 1.3) * Math.PI);
        const fadeOut = prog > 0.84 ? Math.max(0, (1 - prog) / 0.16) : 1;
        const dw = canvas.width * dynScale;
        const dh = canvas.height * dynScale;
        const dx = (canvas.width - dw) * 0.5;
        const dy = (canvas.height - dh) * 0.5;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const c0 = f0 % SHEET_COLS;
        const r0 = Math.floor(f0 / SHEET_COLS);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = (1 - smoothFrac * 0.45) * fadeOut;
        ctx.drawImage(
          img,
          c0 * VFX_CELL_S,
          r0 * VFX_CELL_S,
          VFX_CELL_S,
          VFX_CELL_S,
          dx,
          dy,
          dw,
          dh
        );

        if (f1 !== f0 && smoothFrac > 0.01) {
          const c1 = f1 % SHEET_COLS;
          const r1 = Math.floor(f1 / SHEET_COLS);
          ctx.globalAlpha = smoothFrac * fadeOut;
          ctx.drawImage(
            img,
            c1 * VFX_CELL_S,
            r1 * VFX_CELL_S,
            VFX_CELL_S,
            VFX_CELL_S,
            dx,
            dy,
            dw,
            dh
          );
        }

        // Subtle Retina additive luminescence pulse at peak impact
        const glowAlpha = Math.sin(prog * Math.PI) * (spellTier >= 3 ? 0.28 : 0.18) * fadeOut;
        if (glowAlpha > 0.02) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = glowAlpha;
          ctx.drawImage(
            img,
            c0 * VFX_CELL_S,
            r0 * VFX_CELL_S,
            VFX_CELL_S,
            VFX_CELL_S,
            dx,
            dy,
            dw,
            dh
          );
        }

        // Additive Hero Aegis Magic Barrier Ward flare when incoming damage is absorbed by shield
        if (aegisSheet && aegisSheet.complete && aegisSheet.naturalWidth > 0) {
          const aegisAlpha = Math.min(0.92, Math.sin(prog * Math.PI) * 1.15) * fadeOut;
          if (aegisAlpha > 0.02) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = aegisAlpha;
            ctx.drawImage(
              aegisSheet,
              c0 * VFX_CELL_S,
              r0 * VFX_CELL_S,
              VFX_CELL_S,
              VFX_CELL_S,
              dx,
              dy,
              dw,
              dh
            );
          }
        }

        // Grade 2..4 hero spell visual escalation: additive cross-blend with higher-tier watercolor sheet
        if (blendSheet && blendSheet.complete && blendSheet.naturalWidth > 0) {
          const blendAlpha =
            (effectiveHeroGrade === 4 ? 0.42 : effectiveHeroGrade === 3 ? 0.32 : 0.22) *
            Math.sin(prog * Math.PI) *
            fadeOut;
          if (blendAlpha > 0.02) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = blendAlpha;
            ctx.drawImage(
              blendSheet,
              c0 * VFX_CELL_S,
              r0 * VFX_CELL_S,
              VFX_CELL_S,
              VFX_CELL_S,
              dx,
              dy,
              dw,
              dh
            );
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        clearLivePhase();
        clearCanvas();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
      clearLivePhase();
      clearCanvas();
    };
  }, [vfx, battleSpeed, spellTier, paused, channel, livePhaseRef]);

  return (
    <div
      className={`stage-vfx-layer ${
        channel === 'striker'
          ? 'channel-striker'
          : channel === 'enemy'
            ? 'channel-enemy'
            : 'channel-ally'
      }`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        width={VFX_RENDER_S}
        height={VFX_RENDER_S}
        className={`vfx-24f-canvas ${placementClass} ${lvClass} vfx-hero-g${heroGrade}`}
      />
    </div>
  );
};

export const BattleStage: React.FC<BattleStageProps> = React.memo(({
  battle,
  battleSpeed,
  soundOn,
  paused = false,
  lowPowerOverlay = false,
  unlockedZoneIds,
  activeDeckSpells,
  originUnlocked = false,
  originSpell = null,
  originSpellLv = 1,
  originQueued = false,
  alreadyDefeatedBoss = false,
  onTriggerOrigin,
  onToggleSound,
  onCycleSpeed,
  onSelectZone,
  onRetreatExam,
}) => {
  const stageVisualPaused = Boolean(paused || lowPowerOverlay);
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const zonePickerRef = useRef<HTMLDivElement | null>(null);
  const [dismissedCutinKey, setDismissedCutinKey] = useState<string>('');

  const deckSignature = useMemo(() => {
    if (!activeDeckSpells || activeDeckSpells.length === 0) return '';
    return activeDeckSpells.map((s) => `${s.element}:${s.tier}`).join(',');
  }, [activeDeckSpells]);

  const deckElements = useMemo<ElementType[]>(() => {
    if (!deckSignature) return [battle.hero.element ?? 'ice'];
    return Array.from(
      new Set(deckSignature.split(',').map((item) => item.split(':')[0] as ElementType))
    );
  }, [deckSignature, battle.hero.element]);

  const deckTiers = useMemo<Array<{ element: ElementType; tier: number }> | undefined>(() => {
    if (!deckSignature) return undefined;
    return deckSignature.split(',').map((item) => {
      const [element, tierStr] = item.split(':');
      return { element: element as ElementType, tier: Number(tierStr) || 1 };
    });
  }, [deckSignature]);

  useEffect(() => {
    warmupActiveCombatSheets({
      deckElements,
      deckTiers,
      heroElement: battle.hero.element ?? 'ice',
      heroGrade: battle.skinGrade,
      activeStrikerId: battle.activeStrikerId,
      isBossEncounter: Boolean(battle.enemy.isBoss),
      bossElement: battle.enemy.element,
    });
  }, [
    deckElements,
    deckTiers,
    battle.hero.element,
    battle.skinGrade,
    battle.activeStrikerId,
    battle.enemy.isBoss,
    battle.enemy.element,
  ]);

  // Preload 4 full-screen 2005-watercolor Origin Domain illustrations once Origin unlocks
  useEffect(() => {
    if (!originUnlocked) return;
    VFX_ELEMENTS.forEach((el) => {
      const src = getOriginDomainBgSrc(el);
      prewarmStageAsset(src, src);
    });
  }, [originUnlocked]);

  const bossEncounterKey =
    battle.enemy.isBoss && battle.enemy.artbook
      ? `${battle.enemy.monsterId}|${battle.mode}|${battle.towerFloor ?? 0}|${battle.examEpisodeId ?? ''}`
      : '';

  const skipCutinForRepeat =
    (battle.mode === 'boss_rush' || battle.mode === 'tower') && alreadyDefeatedBoss;
  const showBossCutin = Boolean(
    bossEncounterKey && !stageVisualPaused && !skipCutinForRepeat && dismissedCutinKey !== bossEncounterKey
  );

  useEffect(() => {
    if (!showBossCutin) return;
    const keyToDismiss = bossEncounterKey;
    const timer = window.setTimeout(() => {
      setDismissedCutinKey(keyToDismiss);
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [showBossCutin, bossEncounterKey]);

  useEffect(() => {
    if (!zoneMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (zonePickerRef.current && !zonePickerRef.current.contains(e.target as Node)) {
        setZoneMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [zoneMenuOpen]);

  const allyVfxCandidate =
    battle.activeVfx &&
    battle.activeVfx.caster !== 'enemy' &&
    battle.activeVfx.caster !== 'striker'
      ? battle.activeVfx
      : null;
  const strikerVfxCandidate =
    battle.strikerActiveVfx ??
    (battle.activeVfx?.caster === 'striker' ? battle.activeVfx : null);
  const enemyVfxCandidate =
    battle.enemyActiveVfx ??
    (battle.activeVfx?.caster === 'enemy' ? battle.activeVfx : null);

  const [latchedAllyVfx, setLatchedAllyVfx] = useState<BattleVfx | null>(null);
  const [latchedStrikerVfx, setLatchedStrikerVfx] = useState<BattleVfx | null>(null);
  const [latchedEnemyVfx, setLatchedEnemyVfx] = useState<BattleVfx | null>(null);
  const lastAllyVfxIdRef = useRef<number>(0);
  const lastStrikerVfxIdRef = useRef<number>(0);
  const lastEnemyVfxIdRef = useRef<number>(0);

  const [dismissedStrikerCameoId, setDismissedStrikerCameoId] = useState<number>(0);
  const [dismissedStrikerCalloutId, setDismissedStrikerCalloutId] = useState<number>(0);
  const strikerCameoTimerRef = useRef<number | null>(null);
  const strikerCalloutTimerRef = useRef<number | null>(null);

  const [latchedBossCallout, setLatchedBossCallout] = useState<{
    id: number;
    element: ElementType;
    spellName: string;
    rank: 'signature' | 'ultimate';
  } | null>(null);
  const lastBossCalloutIdRef = useRef<number>(0);
  const bossCalloutTimerRef = useRef<number | null>(null);

  const [heroHitVignetteId, setHeroHitVignetteId] = useState<number>(0);
  const lastHeroVignetteIdRef = useRef<number>(0);
  const heroVignetteTimerRef = useRef<number | null>(null);

  // Preload active striker's action cutout sprite so dash-in cameo is flicker-free
  useEffect(() => {
    if (!battle.activeStrikerId || !CLASSMATES[battle.activeStrikerId]) return;
    const src = CLASSMATES[battle.activeStrikerId].actionSprite;
    prewarmStageAsset(src, src);
  }, [battle.activeStrikerId]);

  useEffect(() => {
    if (!allyVfxCandidate || allyVfxCandidate.id === lastAllyVfxIdRef.current) return;
    lastAllyVfxIdRef.current = allyVfxCandidate.id;
    setLatchedAllyVfx(allyVfxCandidate);
  }, [allyVfxCandidate]);

  useEffect(() => {
    if (!strikerVfxCandidate || strikerVfxCandidate.id === lastStrikerVfxIdRef.current) return;
    lastStrikerVfxIdRef.current = strikerVfxCandidate.id;
    setLatchedStrikerVfx(strikerVfxCandidate);
  }, [strikerVfxCandidate]);

  const activeStrikerVfx =
    !stageVisualPaused &&
    latchedStrikerVfx &&
    latchedStrikerVfx.strikerId &&
    CLASSMATES[latchedStrikerVfx.strikerId]
      ? latchedStrikerVfx
      : null;
  const activeStrikerVfxId = activeStrikerVfx?.id ?? 0;
  const strikerCameoSpeedDiv = battleSpeed === 2 ? 1.5 : battleSpeed === 1.5 ? 1.25 : 1;
  const strikerCameoDurationMs = Math.round(760 / strikerCameoSpeedDiv);
  const showStrikerCameo = Boolean(
    activeStrikerVfxId > 0 && dismissedStrikerCameoId !== activeStrikerVfxId
  );
  const showStrikerCallout = Boolean(
    activeStrikerVfxId > 0 && dismissedStrikerCalloutId !== activeStrikerVfxId
  );

  useEffect(() => {
    if (!showStrikerCameo || activeStrikerVfxId === 0) return;
    const idToDismiss = activeStrikerVfxId;
    if (strikerCameoTimerRef.current !== null) {
      window.clearTimeout(strikerCameoTimerRef.current);
    }
    strikerCameoTimerRef.current = window.setTimeout(() => {
      setDismissedStrikerCameoId(idToDismiss);
      strikerCameoTimerRef.current = null;
    }, strikerCameoDurationMs);
    return () => {
      if (strikerCameoTimerRef.current !== null) {
        window.clearTimeout(strikerCameoTimerRef.current);
        strikerCameoTimerRef.current = null;
      }
    };
  }, [showStrikerCameo, activeStrikerVfxId, strikerCameoDurationMs]);

  useEffect(() => {
    if (!showStrikerCallout || activeStrikerVfxId === 0) return;
    const idToDismiss = activeStrikerVfxId;
    if (strikerCalloutTimerRef.current !== null) {
      window.clearTimeout(strikerCalloutTimerRef.current);
    }
    strikerCalloutTimerRef.current = window.setTimeout(() => {
      setDismissedStrikerCalloutId(idToDismiss);
      strikerCalloutTimerRef.current = null;
    }, 960);
    return () => {
      if (strikerCalloutTimerRef.current !== null) {
        window.clearTimeout(strikerCalloutTimerRef.current);
        strikerCalloutTimerRef.current = null;
      }
    };
  }, [showStrikerCallout, activeStrikerVfxId]);

  useEffect(() => {
    if (!enemyVfxCandidate || enemyVfxCandidate.id === lastEnemyVfxIdRef.current) return;
    lastEnemyVfxIdRef.current = enemyVfxCandidate.id;
    setLatchedEnemyVfx(enemyVfxCandidate);
  }, [enemyVfxCandidate]);

  useEffect(() => {
    if (
      !enemyVfxCandidate ||
      enemyVfxCandidate.caster !== 'enemy' ||
      !enemyVfxCandidate.spellName ||
      (enemyVfxCandidate.bossSkillRank !== 'signature' &&
        enemyVfxCandidate.bossSkillRank !== 'ultimate')
    ) {
      return;
    }
    if (stageVisualPaused) {
      lastBossCalloutIdRef.current = enemyVfxCandidate.id;
      return;
    }
    if (enemyVfxCandidate.id === lastBossCalloutIdRef.current) return;
    lastBossCalloutIdRef.current = enemyVfxCandidate.id;
    setLatchedBossCallout({
      id: enemyVfxCandidate.id,
      element: enemyVfxCandidate.element,
      spellName: enemyVfxCandidate.spellName,
      rank: enemyVfxCandidate.bossSkillRank,
    });
    if (bossCalloutTimerRef.current !== null) {
      window.clearTimeout(bossCalloutTimerRef.current);
    }
    bossCalloutTimerRef.current = window.setTimeout(() => {
      setLatchedBossCallout(null);
      bossCalloutTimerRef.current = null;
    }, 1120);
  }, [enemyVfxCandidate, stageVisualPaused]);

  const shieldBlockTriggerId =
    latchedEnemyVfx && latchedEnemyVfx.target === 'hero' && latchedEnemyVfx.shieldBlocked
      ? latchedEnemyVfx.id
      : 0;
  const heavyHitTriggerId =
    latchedEnemyVfx &&
    latchedEnemyVfx.target === 'hero' &&
    !latchedEnemyVfx.shieldBlocked &&
    (latchedEnemyVfx.hpDamageDealt ?? 0) > 0 &&
    (latchedEnemyVfx.bossSkillRank === 'signature' ||
      latchedEnemyVfx.bossSkillRank === 'ultimate')
      ? latchedEnemyVfx.id
      : 0;

  useEffect(() => {
    if (heavyHitTriggerId === 0) return;
    if (stageVisualPaused) {
      lastHeroVignetteIdRef.current = heavyHitTriggerId;
      return;
    }
    if (heavyHitTriggerId === lastHeroVignetteIdRef.current) {
      return;
    }
    lastHeroVignetteIdRef.current = heavyHitTriggerId;
    setHeroHitVignetteId(heavyHitTriggerId);
    if (heroVignetteTimerRef.current !== null) {
      window.clearTimeout(heroVignetteTimerRef.current);
    }
    heroVignetteTimerRef.current = window.setTimeout(() => {
      setHeroHitVignetteId(0);
      heroVignetteTimerRef.current = null;
    }, 520);
  }, [heavyHitTriggerId, stageVisualPaused]);

  const stageSpeedDiv = battleSpeed === 2 ? 1.55 : battleSpeed === 1.5 ? 1.25 : 1;
  const baseHoldMs = battleSpeed === 2 ? 265 : battleSpeed === 1.5 ? 305 : 350;
  const maxCorpseHoldMs = Math.round(540 / stageSpeedDiv);
  const followUpGraceMs = Math.round(115 / stageSpeedDiv);
  const fadeLeadMs = Math.round(95 / stageSpeedDiv);
  const floaterDurMs = Math.round(680 / stageSpeedDiv);
  const finisherFloaterDurMs = Math.round(820 / stageSpeedDiv);
  const activeOriginForCap = Boolean(battle.originSequence);
  const heroLightningActive = Boolean(
    allyVfxCandidate?.caster === 'hero' && allyVfxCandidate.style === 'lightning_strike'
  );

  const enemySpawnBaseKey = `${battle.enemy.monsterId}|${battle.enemy.maxHp}|${battle.zoneId}|${battle.bossRushWave ?? 0}|${battle.towerFloor ?? 0}`;
  const [enemySpawnActive, setEnemySpawnActive] = useState(false);
  const enemySpawnStartTimerRef = useRef<number | null>(null);
  const enemySpawnTimerRef = useRef<number | null>(null);
  const enemySpawnGenRef = useRef(0);
  const prevEnemySpawnBaseKeyRef = useRef(enemySpawnBaseKey);
  const prevEnemyAnimRef = useRef<BattleState['enemyAnim']>(battle.enemyAnim);
  const enemySpawnKeyRef = useRef(`${enemySpawnBaseKey}|0`);
  const enemyAliveRef = useRef(battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated');

  const [showAllyCallout, setShowAllyCallout] = useState(false);
  const [allyCalloutVfx, setAllyCalloutVfx] = useState<BattleVfx | null>(null);
  const lastAllyCalloutIdRef = useRef<number>(0);
  const allyCalloutOnsetTimerRef = useRef<number | null>(null);
  const allyCalloutClearTimerRef = useRef<number | null>(null);

  type DyingEnemyEntry = {
    deadInstanceId: number;
    key: string;
    sheetSrc: string;
    isBoss: boolean;
    isFloating: boolean;
    element: ElementType;
    holdMs: number;
    spawnedAt: number;
    expiresAt: number;
    firstPaintedAt: number | null;
    mode: BattleState['mode'];
    zoneId: string;
  };

  const liveEnemyInstanceIdRef = useRef<number>(1);
  const [revealedLiveInstanceId, setRevealedLiveInstanceId] = useState<number>(1);
  const prevRevealedLiveInstanceIdRef = useRef<number>(1);
  const activeAllyImpactUntilRef = useRef<number>(0);
  const lastLethalAtRef = useRef<number>(0);
  const lastLethalDeadInstanceIdRef = useRef<number>(0);
  const lastTrackedAllyImpactVfxIdRef = useRef<number>(0);
  const lastTrackedStrikerImpactVfxIdRef = useRef<number>(0);
  const heroReleaseHoldUntilRef = useRef<number>(0);
  const allyVfxPhaseRef = useRef<AllyVfxPhaseState>({
    vfxId: 0,
    frameIdx: 0,
    inDetonation: false,
    pastF14: true,
  });
  const prevEnemyAliveRef = useRef<boolean>(
    battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated'
  );
  const prevAliveEnemyRef = useRef<{
    instanceId: number;
    spawnBaseKey: string;
    monsterId: string;
    name: string;
    element: ElementType;
    isBoss: boolean;
    isFloating: boolean;
    sheetSrc: string;
    zoneId: string;
    mode: BattleState['mode'];
  } | null>(
    battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated'
      ? {
          instanceId: 1,
          spawnBaseKey: enemySpawnBaseKey,
          monsterId: battle.enemy.monsterId,
          name: battle.enemy.name,
          element: battle.enemy.element,
          isBoss: Boolean(battle.enemy.isBoss),
          isFloating: FLOATING_ENEMY_IDS.has(battle.enemy.monsterId),
          sheetSrc: getActorSheetSrc(battle.enemy.sprite),
          zoneId: battle.zoneId,
          mode: battle.mode,
        }
      : null
  );
  const pushedDeadInstanceIdsRef = useRef<Set<number>>(new Set());
  const [dyingEnemies, setDyingEnemies] = useState<DyingEnemyEntry[]>([]);
  const dyingEnemiesRef = useRef<DyingEnemyEntry[]>([]);
  const [incomingHideActive, setIncomingHideActive] = useState(false);
  const incomingHideActiveRef = useRef(false);
  const incomingHideTimerRef = useRef<number | null>(null);
  const dyingPruneTimerRef = useRef<number | null>(null);
  const dyingGenRef = useRef<number>(0);

  const schedulePrune = useCallback(() => {
    const getEffectivePruneAt = (item: DyingEnemyEntry) => {
      const paintedFloor =
        item.firstPaintedAt !== null ? item.firstPaintedAt + Math.min(item.holdMs, 220) : 0;
      const hardCap = Math.max(item.spawnedAt + item.holdMs + 240, paintedFloor);
      if (item.firstPaintedAt === null) {
        return Math.min(hardCap, item.expiresAt + 120);
      }
      return Math.min(hardCap, Math.max(item.expiresAt, paintedFloor));
    };
    const run = () => {
      if (dyingPruneTimerRef.current !== null) {
        window.clearTimeout(dyingPruneTimerRef.current);
        dyingPruneTimerRef.current = null;
      }
      const list = dyingEnemiesRef.current;
      if (list.length === 0) return;
      const earliest = list.reduce(
        (min, item) => {
          const eff = getEffectivePruneAt(item);
          return eff < min ? eff : min;
        },
        getEffectivePruneAt(list[0])
      );
      const delay = Math.max(8, earliest - performance.now());
      const pruneGen = dyingGenRef.current;
      dyingPruneTimerRef.current = window.setTimeout(() => {
        dyingPruneTimerRef.current = null;
        if (dyingGenRef.current !== pruneGen) return;
        const nowTs = performance.now();
        const next = dyingEnemiesRef.current.filter((item) => getEffectivePruneAt(item) > nowTs);
        dyingEnemiesRef.current = next;
        setDyingEnemies(next);
        if (next.length > 0) {
          run();
        }
      }, delay);
    };
    run();
  }, []);

  useEffect(() => {
    if (dyingEnemies.length === 0) return;
    if (!dyingEnemies.some((item) => item.firstPaintedAt === null)) return;
    const paintGen = dyingGenRef.current;
    const rafId = window.requestAnimationFrame(() => {
      if (dyingGenRef.current !== paintGen) return;
      const paintedAt = performance.now();
      let stamped = false;
      for (const item of dyingEnemiesRef.current) {
        if (item.firstPaintedAt === null) {
          item.firstPaintedAt = paintedAt;
          const paintedFloor = paintedAt + Math.min(item.holdMs, 220);
          item.expiresAt = Math.max(
            paintedFloor,
            Math.min(
              item.spawnedAt + item.holdMs + 260,
              Math.max(item.expiresAt, paintedAt + item.holdMs)
            )
          );
          const el = document.querySelector<HTMLElement>(
            `.dying-enemy-ghost[data-dead-instance="${item.deadInstanceId}"]`
          );
          if (el) {
            el.style.animationPlayState = 'running';
          }
          stamped = true;
        }
      }
      if (stamped) {
        schedulePrune();
      }
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [dyingEnemies, schedulePrune]);

  const armIncomingRevealGate = useCallback(() => {
    if (incomingHideTimerRef.current !== null) {
      window.clearTimeout(incomingHideTimerRef.current);
      incomingHideTimerRef.current = null;
    }
    const nowTs = performance.now();
    const maxRemainingMs = dyingEnemiesRef.current.reduce(
      (mx, d) => Math.max(mx, d.expiresAt - nowTs),
      0
    );
    const hideGen = dyingGenRef.current;
    if (maxRemainingMs > fadeLeadMs) {
      queueMicrotask(() => {
        if (dyingGenRef.current !== hideGen) return;
        incomingHideActiveRef.current = true;
        setIncomingHideActive(true);
      });
      const waitMs = Math.max(16, Math.round(maxRemainingMs - fadeLeadMs));
      incomingHideTimerRef.current = window.setTimeout(() => {
        incomingHideTimerRef.current = null;
        if (dyingGenRef.current !== hideGen) return;
        incomingHideActiveRef.current = false;
        setIncomingHideActive(false);
        if (enemyAliveRef.current) {
          setRevealedLiveInstanceId(liveEnemyInstanceIdRef.current);
          if (enemySpawnStartTimerRef.current !== null) {
            window.clearTimeout(enemySpawnStartTimerRef.current);
            enemySpawnStartTimerRef.current = null;
          }
          if (enemySpawnTimerRef.current !== null) {
            window.clearTimeout(enemySpawnTimerRef.current);
            enemySpawnTimerRef.current = null;
          }
          setEnemySpawnActive(true);
          enemySpawnTimerRef.current = window.setTimeout(() => {
            enemySpawnTimerRef.current = null;
            setEnemySpawnActive(false);
          }, 110);
        }
      }, waitMs);
    } else {
      queueMicrotask(() => {
        if (dyingGenRef.current !== hideGen) return;
        incomingHideActiveRef.current = false;
        setIncomingHideActive(false);
        if (enemyAliveRef.current) {
          setRevealedLiveInstanceId(liveEnemyInstanceIdRef.current);
        }
      });
    }
  }, [fadeLeadMs]);

  const [syncedEnemyHitId, setSyncedEnemyHitId] = useState(0);
  const lastScheduledEnemyHitIdRef = useRef(0);
  const lastEnemyHitModeRef = useRef<BattleState['mode']>(battle.mode);
  const enemyHitTimersRef = useRef<Set<number>>(new Set());

  const [revealedEnemyFloaters, setRevealedEnemyFloaters] = useState<
    Array<{ floater: FloatingText; targetInstanceId: number; retiring: boolean }>
  >([]);
  const seenEnemyFloaterIdsRef = useRef<Set<number>>(new Set());
  const lastEnemyFloaterIdRef = useRef(0);
  const lastFloaterModeRef = useRef<BattleState['mode']>(battle.mode);
  const enemyFloaterBufferRef = useRef<
    Array<{
      floater: FloatingText;
      targetInstanceId: number;
      revealAt: number;
      expireAt: number;
      retiring?: boolean;
    }>
  >([]);
  const floaterTimersRef = useRef<Set<number>>(new Set());

  const flushEnemyFloaters = useCallback(() => {
    const now = performance.now();
    enemyFloaterBufferRef.current = enemyFloaterBufferRef.current.filter(
      (item) => now < item.expireAt
    );
    const revealed = enemyFloaterBufferRef.current
      .filter((item) => now >= item.revealAt && now < item.expireAt)
      .map((item) => ({
        floater: item.floater,
        targetInstanceId: item.targetInstanceId,
        retiring: Boolean(item.retiring),
      }));
    setRevealedEnemyFloaters((prev) => {
      if (
        prev.length === revealed.length &&
        prev.every(
          (p, idx) =>
            p.floater.id === revealed[idx]?.floater.id &&
            p.floater.text === revealed[idx]?.floater.text &&
            p.targetInstanceId === revealed[idx]?.targetInstanceId &&
            p.retiring === revealed[idx]?.retiring
        )
      ) {
        return prev;
      }
      return revealed;
    });
  }, []);

  const scheduleFloaterFlush = useCallback(
    (delayMs: number) => {
      const timerId = window.setTimeout(() => {
        floaterTimersRef.current.delete(timerId);
        flushEnemyFloaters();
      }, Math.max(0, delayMs));
      floaterTimersRef.current.add(timerId);
    },
    [flushEnemyFloaters]
  );

  useEffect(() => {
    const floaterTimers = floaterTimersRef.current;
    const enemyHitTimers = enemyHitTimersRef.current;
    return () => {
      if (strikerCameoTimerRef.current !== null) {
        window.clearTimeout(strikerCameoTimerRef.current);
      }
      if (strikerCalloutTimerRef.current !== null) {
        window.clearTimeout(strikerCalloutTimerRef.current);
      }
      if (bossCalloutTimerRef.current !== null) {
        window.clearTimeout(bossCalloutTimerRef.current);
      }
      if (heroVignetteTimerRef.current !== null) {
        window.clearTimeout(heroVignetteTimerRef.current);
      }
      if (allyCalloutOnsetTimerRef.current !== null) {
        window.clearTimeout(allyCalloutOnsetTimerRef.current);
      }
      if (allyCalloutClearTimerRef.current !== null) {
        window.clearTimeout(allyCalloutClearTimerRef.current);
      }
      dyingGenRef.current += 1;
      if (dyingPruneTimerRef.current !== null) {
        window.clearTimeout(dyingPruneTimerRef.current);
      }
      if (incomingHideTimerRef.current !== null) {
        window.clearTimeout(incomingHideTimerRef.current);
      }
      if (enemySpawnStartTimerRef.current !== null) {
        window.clearTimeout(enemySpawnStartTimerRef.current);
      }
      if (enemySpawnTimerRef.current !== null) {
        window.clearTimeout(enemySpawnTimerRef.current);
      }
      floaterTimers.forEach((id) => window.clearTimeout(id));
      floaterTimers.clear();
      enemyHitTimers.forEach((id) => window.clearTimeout(id));
      enemyHitTimers.clear();
    };
  }, []);

  useEffect(() => {
    enemyAliveRef.current = battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated';
  }, [battle.enemy.hp, battle.enemyAnim]);

  useEffect(() => {
    const clearCalloutTimers = () => {
      if (allyCalloutOnsetTimerRef.current !== null) {
        window.clearTimeout(allyCalloutOnsetTimerRef.current);
        allyCalloutOnsetTimerRef.current = null;
      }
      if (allyCalloutClearTimerRef.current !== null) {
        window.clearTimeout(allyCalloutClearTimerRef.current);
        allyCalloutClearTimerRef.current = null;
      }
    };

    if (stageVisualPaused || activeOriginForCap) {
      if (stageVisualPaused && latchedAllyVfx) {
        lastAllyCalloutIdRef.current = latchedAllyVfx.id;
      }
      clearCalloutTimers();
      allyCalloutClearTimerRef.current = window.setTimeout(() => {
        allyCalloutClearTimerRef.current = null;
        setShowAllyCallout(false);
        setAllyCalloutVfx(null);
      }, 0);
      return;
    }

    if (
      !latchedAllyVfx ||
      latchedAllyVfx.caster === 'enemy' ||
      latchedAllyVfx.caster === 'pet' ||
      latchedAllyVfx.caster === 'subPet' ||
      latchedAllyVfx.caster === 'striker' ||
      !latchedAllyVfx.spellName
    ) {
      return;
    }

    const rawLv = latchedAllyVfx.spellLevel ?? 1;
    const tier = latchedAllyVfx.spellTier ?? 1;
    if (rawLv < 20 && tier < 2) {
      return;
    }

    if (latchedAllyVfx.id === lastAllyCalloutIdRef.current) {
      return;
    }
    lastAllyCalloutIdRef.current = latchedAllyVfx.id;

    clearCalloutTimers();
    const isHeroSupport =
      latchedAllyVfx.target !== 'enemy' ||
      latchedAllyVfx.style === 'shield_aura' ||
      latchedAllyVfx.style === 'heal_aura' ||
      latchedAllyVfx.style === 'buff_aura';
    const onsetDelayMs = isHeroSupport
      ? 0
      : Math.round(
          (latchedAllyVfx.style === 'lightning_strike' ? 140 : 208) / stageSpeedDiv
        );
    const showDurationMs = Math.round(860 / stageSpeedDiv);
    const targetVfx = latchedAllyVfx;

    allyCalloutOnsetTimerRef.current = window.setTimeout(() => {
      allyCalloutOnsetTimerRef.current = null;
      setAllyCalloutVfx(targetVfx);
      setShowAllyCallout(true);
      allyCalloutClearTimerRef.current = window.setTimeout(() => {
        allyCalloutClearTimerRef.current = null;
        setAllyCalloutVfx((curr) => (curr?.id === targetVfx.id ? null : curr));
        setShowAllyCallout(false);
      }, showDurationMs);
    }, onsetDelayMs);
  }, [latchedAllyVfx, activeOriginForCap, stageVisualPaused, stageSpeedDiv]);

  useEffect(() => {
    const baseChanged = enemySpawnBaseKey !== prevEnemySpawnBaseKeyRef.current;
    const revivedFromDefeat =
      prevEnemyAnimRef.current === 'defeated' &&
      battle.enemyAnim !== 'defeated' &&
      battle.enemy.hp >= battle.enemy.maxHp;

    prevEnemySpawnBaseKeyRef.current = enemySpawnBaseKey;
    prevEnemyAnimRef.current = battle.enemyAnim;

    if (!baseChanged && !revivedFromDefeat) return;

    enemySpawnGenRef.current += 1;
    enemySpawnKeyRef.current = `${enemySpawnBaseKey}|${enemySpawnGenRef.current}`;

    if (stageVisualPaused) return;
    if (enemySpawnStartTimerRef.current !== null) {
      window.clearTimeout(enemySpawnStartTimerRef.current);
      enemySpawnStartTimerRef.current = null;
    }
    if (enemySpawnTimerRef.current !== null) {
      window.clearTimeout(enemySpawnTimerRef.current);
      enemySpawnTimerRef.current = null;
    }
    enemySpawnStartTimerRef.current = window.setTimeout(() => {
      enemySpawnStartTimerRef.current = null;
      setEnemySpawnActive(true);
      enemySpawnTimerRef.current = window.setTimeout(() => {
        enemySpawnTimerRef.current = null;
        setEnemySpawnActive(false);
      }, 130);
    }, 0);
  }, [enemySpawnBaseKey, battle.enemyAnim, battle.enemy.hp, battle.enemy.maxHp, stageVisualPaused]);

  const heroCastId =
    allyVfxCandidate && allyVfxCandidate.caster === 'hero' ? allyVfxCandidate.id : 0;
  const petCastId =
    allyVfxCandidate && allyVfxCandidate.caster === 'pet' ? allyVfxCandidate.id : 0;
  const subPetCastId =
    allyVfxCandidate && allyVfxCandidate.caster === 'subPet' ? allyVfxCandidate.id : 0;
  const enemyCastId = enemyVfxCandidate?.id ?? 0;
  const allyEnemyHitId =
    allyVfxCandidate && allyVfxCandidate.target === 'enemy' ? allyVfxCandidate.id : 0;
  const strikerEnemyHitId =
    strikerVfxCandidate && strikerVfxCandidate.target === 'enemy'
      ? strikerVfxCandidate.id
      : 0;
  const enemyHitId =
    battle.enemy.hp > 0 ? Math.max(allyEnemyHitId, strikerEnemyHitId) : 0;
  const enemyHitIsStriker = strikerEnemyHitId > 0 && strikerEnemyHitId === enemyHitId;
  const enemyHitIsOrigin =
    !enemyHitIsStriker &&
    Boolean(
      activeOriginForCap ||
        (allyVfxCandidate &&
          allyVfxCandidate.id === enemyHitId &&
          (allyVfxCandidate.spellTier ?? 1) >= 5 &&
          allyVfxCandidate.originHitIndex)
    );
  const enemyHitIsLightning =
    !enemyHitIsStriker &&
    !enemyHitIsOrigin &&
    Boolean(
      allyVfxCandidate &&
        allyVfxCandidate.id === enemyHitId &&
        allyVfxCandidate.caster === 'hero' &&
        allyVfxCandidate.style === 'lightning_strike'
    );

  useEffect(() => {
    const modeChanged = battle.mode !== lastEnemyHitModeRef.current;
    if (modeChanged) {
      lastEnemyHitModeRef.current = battle.mode;
    }
    if (
      (modeChanged && (enemyHitId === 0 || enemyHitId < lastScheduledEnemyHitIdRef.current)) ||
      (enemyHitId > 0 && enemyHitId < lastScheduledEnemyHitIdRef.current)
    ) {
      enemyHitTimersRef.current.forEach((id) => window.clearTimeout(id));
      enemyHitTimersRef.current.clear();
      lastScheduledEnemyHitIdRef.current = 0;
      const resetId = window.setTimeout(() => {
        enemyHitTimersRef.current.delete(resetId);
        setSyncedEnemyHitId(0);
      }, 0);
      enemyHitTimersRef.current.add(resetId);
    }
    if (stageVisualPaused) {
      if (enemyHitId > lastScheduledEnemyHitIdRef.current) {
        lastScheduledEnemyHitIdRef.current = enemyHitId;
      }
      return;
    }
    if (enemyHitId === 0 || enemyHitId === lastScheduledEnemyHitIdRef.current) {
      return;
    }
    lastScheduledEnemyHitIdRef.current = enemyHitId;
    const hitDelayMs = enemyHitIsOrigin
      ? 0
      : enemyHitIsStriker
        ? Math.round(145 / stageSpeedDiv)
        : enemyHitIsLightning
          ? Math.round(140 / stageSpeedDiv)
          : Math.round(208 / stageSpeedDiv);
    const targetHitId = enemyHitId;
    const scheduledSpawnKey = enemySpawnKeyRef.current;
    const timerId = window.setTimeout(() => {
      enemyHitTimersRef.current.delete(timerId);
      if (!enemyAliveRef.current || enemySpawnKeyRef.current !== scheduledSpawnKey) return;
      setSyncedEnemyHitId((prev) => Math.max(prev, targetHitId));
    }, hitDelayMs);
    enemyHitTimersRef.current.add(timerId);
  }, [
    battle.mode,
    enemyHitId,
    enemyHitIsOrigin,
    enemyHitIsStriker,
    enemyHitIsLightning,
    stageSpeedDiv,
    stageVisualPaused,
  ]);

  useEffect(() => {
    const incomingEnemy = battle.floatingTexts.filter((f) => f.target === 'enemy');
    const maxIncomingId = incomingEnemy.reduce((maxId, f) => (f.id > maxId ? f.id : maxId), 0);

    const modeChanged = battle.mode !== lastFloaterModeRef.current;
    if (modeChanged) {
      lastFloaterModeRef.current = battle.mode;
      floaterTimersRef.current.forEach((id) => window.clearTimeout(id));
      floaterTimersRef.current.clear();
      enemyFloaterBufferRef.current = [];
      if (maxIncomingId < lastEnemyFloaterIdRef.current || incomingEnemy.length === 0) {
        seenEnemyFloaterIdsRef.current.clear();
        lastEnemyFloaterIdRef.current = 0;
      }
      scheduleFloaterFlush(0);
    } else if (maxIncomingId > 0 && maxIncomingId < lastEnemyFloaterIdRef.current) {
      floaterTimersRef.current.forEach((id) => window.clearTimeout(id));
      floaterTimersRef.current.clear();
      enemyFloaterBufferRef.current = [];
      seenEnemyFloaterIdsRef.current.clear();
      lastEnemyFloaterIdRef.current = 0;
      scheduleFloaterFlush(0);
    }

    const now = performance.now();
    const hadExpired = enemyFloaterBufferRef.current.some((item) => now >= item.expireAt);
    if (stageVisualPaused) {
      if (hadExpired) {
        scheduleFloaterFlush(0);
      }
      return;
    }

    if (hadExpired) {
      enemyFloaterBufferRef.current = enemyFloaterBufferRef.current.filter(
        (item) => now < item.expireAt
      );
    }

    const isNowAlive = battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated';
    const targetInstanceId =
      !isNowAlive ||
      (prevAliveEnemyRef.current !== null &&
        enemySpawnBaseKey !== prevAliveEnemyRef.current.spawnBaseKey)
        ? (prevAliveEnemyRef.current?.instanceId ?? liveEnemyInstanceIdRef.current)
        : liveEnemyInstanceIdRef.current;

    let added = false;
    const wakeupDelays = new Set<number>();

    for (const f of incomingEnemy) {
      if (seenEnemyFloaterIdsRef.current.has(f.id)) continue;
      seenEnemyFloaterIdsRef.current.add(f.id);
      if (f.id > lastEnemyFloaterIdRef.current) {
        lastEnemyFloaterIdRef.current = f.id;
      }

      const travelBeatMs =
        activeOriginForCap ||
        f.kind === 'origin_hit' ||
        f.kind === 'origin_finisher' ||
        f.kind === 'status'
          ? 0
          : f.kind === 'striker_damage'
            ? Math.round(145 / stageSpeedDiv)
            : f.kind === 'pet_damage'
              ? Math.round(135 / stageSpeedDiv)
              : heroLightningActive
                ? Math.round(140 / stageSpeedDiv)
                : Math.round(208 / stageSpeedDiv);

      const lifeDurMs = f.kind === 'origin_finisher' ? finisherFloaterDurMs : floaterDurMs;
      const revealAt = now + travelBeatMs;
      const expireAt = revealAt + lifeDurMs;
      enemyFloaterBufferRef.current.push({
        floater: f,
        targetInstanceId,
        revealAt,
        expireAt,
      });
      added = true;
      wakeupDelays.add(travelBeatMs);
      wakeupDelays.add(travelBeatMs + lifeDurMs);
    }

    if (seenEnemyFloaterIdsRef.current.size > 240) {
      const keepIds = new Set(incomingEnemy.map((f) => f.id));
      for (const item of enemyFloaterBufferRef.current) {
        keepIds.add(item.floater.id);
      }
      seenEnemyFloaterIdsRef.current = keepIds;
    }

    if (added) {
      if (enemyFloaterBufferRef.current.length > 12) {
        enemyFloaterBufferRef.current = enemyFloaterBufferRef.current.slice(-12);
      }
      wakeupDelays.forEach((delay) => scheduleFloaterFlush(delay));
    } else if (hadExpired) {
      scheduleFloaterFlush(0);
    }
  }, [
    battle.floatingTexts,
    battle.mode,
    battle.enemy.hp,
    battle.enemyAnim,
    enemySpawnBaseKey,
    activeOriginForCap,
    heroLightningActive,
    stageSpeedDiv,
    floaterDurMs,
    finisherFloaterDurMs,
    stageVisualPaused,
    scheduleFloaterFlush,
  ]);

  useEffect(() => {
    if (
      revealedLiveInstanceId <= 0 ||
      revealedLiveInstanceId === prevRevealedLiveInstanceIdRef.current
    ) {
      return;
    }
    prevRevealedLiveInstanceIdRef.current = revealedLiveInstanceId;
    const now = performance.now();
    let changed = false;
    const nextBuffer = enemyFloaterBufferRef.current.map((item) => {
      if (item.targetInstanceId !== revealedLiveInstanceId && !item.retiring) {
        changed = true;
        return {
          ...item,
          retiring: true,
          expireAt: item.revealAt > now ? now : Math.min(item.expireAt, now + 115),
        };
      }
      return item;
    });
    if (changed) {
      enemyFloaterBufferRef.current = nextBuffer;
      scheduleFloaterFlush(0);
      scheduleFloaterFlush(120);
    }
  }, [revealedLiveInstanceId, scheduleFloaterFlush]);

  const petSheetSrc = battle.pet ? getActorSheetSrc(battle.pet.sprite) : '';
  const subPetSheetSrc = battle.subPet ? getActorSheetSrc(battle.subPet.sprite) : '';
  const enemySheetSrc = getActorSheetSrc(battle.enemy.sprite);

  const zone = ZONE_MAP[battle.zoneId] ?? ZONE_MAP.hill_trail;
  const [displayedBgSrc, setDisplayedBgSrc] = useState(zone.background);

  useEffect(() => {
    const zoneMonsters = MONSTERS.filter((m) => m.zoneId === battle.zoneId).map((m) =>
      getActorSheetSrc(m.sprite)
    );
    const monsterSheetSrcs = enemySheetSrc ? [enemySheetSrc, ...zoneMonsters] : zoneMonsters;
    const petSheetSrcs = [petSheetSrc, subPetSheetSrc].filter(Boolean);
    const strikerSpriteSrc = battle.activeStrikerId
      ? CLASSMATES[battle.activeStrikerId]?.actionSprite ?? null
      : null;
    warmupZoneStageAssets({
      zoneBackgroundSrc: zone.background,
      monsterSheetSrcs,
      heroSheetSrc: getHeroCastSheetSrc(battle.skinGrade, battle.hero.element),
      petSheetSrcs,
      strikerSpriteSrc,
    });
  }, [
    battle.zoneId,
    zone.background,
    enemySheetSrc,
    battle.skinGrade,
    battle.hero.element,
    petSheetSrc,
    subPetSheetSrc,
    battle.activeStrikerId,
  ]);

  useEffect(() => {
    const targetSrc = zone.background;
    let active = true;
    let fallbackTimer: number | null = null;
    const commitBg = () => {
      if (!active) return;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      setDisplayedBgSrc((prev) => (prev === targetSrc ? prev : targetSrc));
    };
    if (isStageAssetDecoded(targetSrc)) {
      queueMicrotask(commitBg);
      return () => {
        active = false;
      };
    }
    fallbackTimer = window.setTimeout(commitBg, 160);
    prewarmStageAsset(`bg:${targetSrc}`, targetSrc, commitBg);
    return () => {
      active = false;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [zone.background]);

  const heroHpRatio = Math.max(0, Math.min(1, battle.hero.hp / Math.max(1, battle.hero.maxHp)));
  const heroShieldRatio = Math.max(
    0,
    Math.min(1, battle.hero.shield / Math.max(1, battle.hero.maxHp))
  );
  const heroMpRatio = Math.max(0, Math.min(1, battle.hero.mp / Math.max(1, battle.hero.maxMp)));
  const heroAtbRatio = Math.max(0, Math.min(1, battle.hero.atb / 100));
  const enemyHpRatio = Math.max(0, Math.min(1, battle.enemy.hp / Math.max(1, battle.enemy.maxHp)));
  const enemyShieldRatio = Math.max(
    0,
    Math.min(1, battle.enemy.shield / Math.max(1, battle.enemy.maxHp))
  );
  const enemyAtbRatio = Math.max(0, Math.min(1, battle.enemy.atb / 100));
  const enemyElem = ELEMENTS[battle.enemy.element];
  const heroElem = ELEMENTS[battle.hero.element];

  const heroFloaters = battle.floatingTexts.filter((f) => f.target === 'hero').slice(-4);
  const enemyFloaters = revealedEnemyFloaters.slice(activeOriginForCap ? -7 : -5);
  const isSpecialRun =
    battle.mode === 'exam' ||
    battle.mode === 'mock' ||
    battle.mode === 'tower' ||
    battle.mode === 'boss_rush';

  const latestStrikerFloaterId = battle.floatingTexts.reduce(
    (maxId, f) => (f.kind === 'striker_damage' && f.id > maxId ? f.id : maxId),
    0
  );
  const lastStrikerFloaterIdRef = useRef(0);
  useEffect(() => {
    if (latestStrikerFloaterId < lastStrikerFloaterIdRef.current) {
      lastStrikerFloaterIdRef.current = 0;
    }
    if (latestStrikerFloaterId === 0) return;
    if (stageVisualPaused) {
      lastStrikerFloaterIdRef.current = latestStrikerFloaterId;
      return;
    }
    if (latestStrikerFloaterId === lastStrikerFloaterIdRef.current) return;
    lastStrikerFloaterIdRef.current = latestStrikerFloaterId;
    if (battle.activeStrikerId && CLASSMATES[battle.activeStrikerId]) {
      soundEngine.playStrikerAssist(CLASSMATES[battle.activeStrikerId].element);
    }
  }, [latestStrikerFloaterId, battle.activeStrikerId, stageVisualPaused]);

  const originGaugeExact = Math.max(0, Math.min(100, battle.originGauge ?? 0));
  const originGaugePct = Math.floor(originGaugeExact);
  const originCharged =
    originUnlocked &&
    Boolean(originSpell) &&
    originGaugePct >= 100 &&
    battle.hero.hp > 0;
  const activeOriginSeq = battle.originSequence;
  const originAppliedHits = activeOriginSeq
    ? activeOriginSeq.hits.filter((h) => h.applied).length
    : 0;
  const originTotalHits = activeOriginSeq ? activeOriginSeq.hits.length : 0;
  const originDomainClosing = Boolean(
    activeOriginSeq && activeOriginSeq.elapsedRealMs >= activeOriginSeq.durationRealMs - 260
  );

  const originCanTap = originCharged && !paused && !activeOriginSeq;
  const originStabilizing =
    originUnlocked &&
    !activeOriginSeq &&
    originGaugePct === 0 &&
    (battle.originLockoutMs ?? 0) > 0;
  const enemyBound = battle.enemy.statuses.some(
    (s) => s.id === 'astral_bind' && s.turns > 0
  );

  const zoneAtmoClass = getZoneAtmosphereClass(battle.zoneId);
  const isFloatingEnemy = FLOATING_ENEMY_IDS.has(battle.enemy.monsterId);

  useEffect(() => {
    const clearQueueTimers = () => {
      if (dyingPruneTimerRef.current !== null) {
        window.clearTimeout(dyingPruneTimerRef.current);
        dyingPruneTimerRef.current = null;
      }
      if (incomingHideTimerRef.current !== null) {
        window.clearTimeout(incomingHideTimerRef.current);
        incomingHideTimerRef.current = null;
      }
    };

    const isNowAlive = battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated';
    const prevAlive = prevAliveEnemyRef.current;

    const updatePrevAlive = () => {
      prevAliveEnemyRef.current = {
        instanceId: liveEnemyInstanceIdRef.current,
        spawnBaseKey: enemySpawnBaseKey,
        monsterId: battle.enemy.monsterId,
        name: battle.enemy.name,
        element: battle.enemy.element,
        isBoss: Boolean(battle.enemy.isBoss),
        isFloating: isFloatingEnemy,
        sheetSrc: enemySheetSrc,
        zoneId: battle.zoneId,
        mode: battle.mode,
      };
    };

    const isManualZoneOrModeSwitch =
      prevAlive !== null &&
      (prevAlive.mode !== battle.mode ||
        (battle.mode === 'farm' && prevAlive.zoneId !== battle.zoneId));

    if (stageVisualPaused || isManualZoneOrModeSwitch) {
      const hadDying = dyingEnemiesRef.current.length > 0;
      dyingGenRef.current += 1;
      const clearGen = dyingGenRef.current;
      clearQueueTimers();
      dyingEnemiesRef.current = [];
      activeAllyImpactUntilRef.current = 0;
      lastLethalAtRef.current = 0;
      lastLethalDeadInstanceIdRef.current = 0;
      heroReleaseHoldUntilRef.current = 0;
      const enemyActuallyChanged =
        isManualZoneOrModeSwitch ||
        prevAlive === null ||
        prevAlive.spawnBaseKey !== enemySpawnBaseKey ||
        (!prevEnemyAliveRef.current && isNowAlive);
      prevEnemyAliveRef.current = isNowAlive;
      if (isNowAlive) {
        if (enemyActuallyChanged) {
          liveEnemyInstanceIdRef.current += 1;
        }
        updatePrevAlive();
      } else {
        prevAliveEnemyRef.current = null;
      }
      const nextRevealedId =
        isManualZoneOrModeSwitch && isNowAlive ? liveEnemyInstanceIdRef.current : 0;
      if (hadDying || nextRevealedId > 0 || incomingHideActiveRef.current) {
        incomingHideActiveRef.current = false;
        queueMicrotask(() => {
          if (dyingGenRef.current !== clearGen) return;
          setIncomingHideActive((prev) => (prev ? false : prev));
          setDyingEnemies((prev) => (prev.length === 0 ? prev : []));
          if (nextRevealedId > 0) {
            setRevealedLiveInstanceId((prev) => (prev === nextRevealedId ? prev : nextRevealedId));
          }
        });
      }
      return;
    }

    const revivedOrSwapped =
      (prevEnemyAliveRef.current === false && isNowAlive) ||
      (isNowAlive && prevAlive !== null && enemySpawnBaseKey !== prevAlive.spawnBaseKey);
    const justDied = prevEnemyAliveRef.current === true && !isNowAlive;

    if (revivedOrSwapped) {
      liveEnemyInstanceIdRef.current += 1;
    }

    let pushedCorpseNow = false;
    if (
      (justDied || revivedOrSwapped) &&
      prevAlive !== null &&
      !pushedDeadInstanceIdsRef.current.has(prevAlive.instanceId)
    ) {
      pushedDeadInstanceIdsRef.current.add(prevAlive.instanceId);
      if (pushedDeadInstanceIdsRef.current.size > 24) {
        pushedDeadInstanceIdsRef.current = new Set(
          Array.from(pushedDeadInstanceIdsRef.current).slice(-16)
        );
      }
      const now = performance.now();
      lastLethalAtRef.current = now;
      lastLethalDeadInstanceIdRef.current = prevAlive.instanceId;
      const baseExpiresAt = now + baseHoldMs;
      const cappedMaxExpiresAt = now + maxCorpseHoldMs;
      const expiresAt = Math.min(
        cappedMaxExpiresAt,
        Math.max(baseExpiresAt, activeAllyImpactUntilRef.current)
      );
      const holdMs = Math.round(expiresAt - now);
      const entry: DyingEnemyEntry = {
        deadInstanceId: prevAlive.instanceId,
        key: `dying-${prevAlive.instanceId}-${prevAlive.monsterId}`,
        sheetSrc: prevAlive.sheetSrc,
        isBoss: prevAlive.isBoss,
        isFloating: prevAlive.isFloating,
        element: prevAlive.element,
        holdMs,
        spawnedAt: now,
        expiresAt,
        firstPaintedAt: null,
        mode: prevAlive.mode,
        zoneId: prevAlive.zoneId,
      };
      dyingEnemiesRef.current = [...dyingEnemiesRef.current, entry].slice(-2);
      pushedCorpseNow = true;
      const enqueueGen = dyingGenRef.current;
      queueMicrotask(() => {
        if (dyingGenRef.current !== enqueueGen) return;
        setDyingEnemies(dyingEnemiesRef.current);
      });
      schedulePrune();
    }

    const hasLiveCorpse =
      pushedCorpseNow || dyingEnemiesRef.current.some((d) => d.expiresAt > performance.now());
    if (revivedOrSwapped) {
      if (hasLiveCorpse) {
        armIncomingRevealGate();
      } else {
        const revealGen = dyingGenRef.current;
        const nextLiveId = liveEnemyInstanceIdRef.current;
        queueMicrotask(() => {
          if (dyingGenRef.current !== revealGen) return;
          setRevealedLiveInstanceId((prev) => (prev === nextLiveId ? prev : nextLiveId));
        });
      }
    }

    prevEnemyAliveRef.current = isNowAlive;
    if (isNowAlive) {
      updatePrevAlive();
    }
  }, [
    enemySpawnBaseKey,
    battle.enemyAnim,
    battle.enemy.hp,
    battle.enemy.monsterId,
    battle.enemy.name,
    battle.enemy.element,
    battle.enemy.isBoss,
    battle.zoneId,
    battle.mode,
    isFloatingEnemy,
    enemySheetSrc,
    baseHoldMs,
    maxCorpseHoldMs,
    stageVisualPaused,
    schedulePrune,
    armIncomingRevealGate,
  ]);

  useEffect(() => {
    if (stageVisualPaused) {
      if (allyVfxCandidate && allyVfxCandidate.caster !== 'enemy' && allyVfxCandidate.target === 'enemy') {
        lastTrackedAllyImpactVfxIdRef.current = allyVfxCandidate.id;
      }
      if (
        strikerVfxCandidate &&
        strikerVfxCandidate.caster !== 'enemy' &&
        strikerVfxCandidate.target === 'enemy'
      ) {
        lastTrackedStrikerImpactVfxIdRef.current = strikerVfxCandidate.id;
      }
      return;
    }
    const now = performance.now();
    const isEnemyAlive = battle.enemy.hp > 0 && battle.enemyAnim !== 'defeated';
    const inFollowUpGrace =
      lastLethalDeadInstanceIdRef.current > 0 &&
      now - lastLethalAtRef.current <= followUpGraceMs;

    let extendedAny = false;
    let shouldExtendCorpse = false;

    const trackIncoming = (vfx: BattleVfx | null, idRef: React.MutableRefObject<number>) => {
      if (!vfx || vfx.caster === 'enemy' || vfx.target !== 'enemy') return;
      if (vfx.id === idRef.current) return;
      idRef.current = vfx.id;
      if (!isEnemyAlive && !inFollowUpGrace) return;

      const timing = computeSpellVfxTimingMs(
        vfx,
        vfx.caster === 'striker' ? 'striker' : 'ally',
        battleSpeed
      );
      const impactWindowMs =
        vfx.caster === 'hero' || vfx.caster === 'striker'
          ? Math.min(maxCorpseHoldMs, Math.round(timing.f16PeakEndMs))
          : Math.round(300 / stageSpeedDiv);
      activeAllyImpactUntilRef.current = Math.max(
        activeAllyImpactUntilRef.current,
        now + impactWindowMs
      );
      if (vfx.caster === 'hero') {
        heroReleaseHoldUntilRef.current = Math.max(
          heroReleaseHoldUntilRef.current,
          now + Math.min(Math.round(500 / stageSpeedDiv), Math.round(timing.f14EndMs))
        );
      }
      if (inFollowUpGrace) {
        shouldExtendCorpse = true;
      }
    };

    trackIncoming(allyVfxCandidate, lastTrackedAllyImpactVfxIdRef);
    trackIncoming(strikerVfxCandidate, lastTrackedStrikerImpactVfxIdRef);

    if (shouldExtendCorpse) {
      const targetDeadId = lastLethalDeadInstanceIdRef.current;
      const nextList = dyingEnemiesRef.current.map((entry) => {
        if (entry.deadInstanceId !== targetDeadId) return entry;
        const maxExp = entry.spawnedAt + maxCorpseHoldMs;
        const nextExp = Math.min(
          maxExp,
          Math.max(entry.expiresAt, activeAllyImpactUntilRef.current)
        );
        if (nextExp > entry.expiresAt + 4) {
          extendedAny = true;
          return {
            ...entry,
            expiresAt: nextExp,
            holdMs: Math.round(nextExp - entry.spawnedAt),
          };
        }
        return entry;
      });
      if (extendedAny) {
        dyingEnemiesRef.current = nextList;
        const extendGen = dyingGenRef.current;
        queueMicrotask(() => {
          if (dyingGenRef.current !== extendGen) return;
          setDyingEnemies(dyingEnemiesRef.current);
        });
        schedulePrune();
        if (isEnemyAlive || incomingHideTimerRef.current !== null) {
          armIncomingRevealGate();
        }
      }
    }
  }, [
    allyVfxCandidate,
    strikerVfxCandidate,
    battle.enemy.hp,
    battle.enemyAnim,
    battleSpeed,
    stageSpeedDiv,
    maxCorpseHoldMs,
    followUpGraceMs,
    stageVisualPaused,
    schedulePrune,
    armIncomingRevealGate,
  ]);

  const activeDyingEnemies = !stageVisualPaused
    ? dyingEnemies.filter(
        (d) => d.mode === battle.mode && (battle.mode !== 'farm' || d.zoneId === battle.zoneId)
      )
    : [];
  const defeatedGhost = activeDyingEnemies[activeDyingEnemies.length - 1] ?? null;
  const hideLiveEnemy = Boolean(
    (activeDyingEnemies.length > 0 && battle.enemy.hp <= 0) ||
      (activeDyingEnemies.length > 0 && battle.enemyAnim === 'defeated') ||
      (Boolean(defeatedGhost) && incomingHideActive && battle.enemy.hp > 0)
  );

  const hasOriginDock = Boolean(originUnlocked && originSpell);
  const bossLaneActive = Boolean(
    latchedBossCallout || ((battle.enemy.chargeTurns ?? 0) > 0 && !activeOriginSeq)
  );
  const crownBase = (hasOriginDock ? 14 : -14) + (bossLaneActive ? 20 : 0);
  const heroVisibleStatuses = battle.hero.statuses.filter((s) => s.id !== 'shield');
  const heroTagCount = heroVisibleStatuses.length;
  const enemyVisibleStatuses = battle.enemy.statuses.filter((s) => s.id !== 'shield');
  const enemyTagCount = enemyVisibleStatuses.length;
  const enemyCharging: EnemyChargingVisualState = {
    active: (battle.enemy.chargeTurns ?? 0) > 0 && battle.enemy.hp > 0,
    isAstral: Boolean(battle.enemy.isAstralCharge),
    element: battle.enemy.element,
    bossPattern: battle.enemy.bossPattern,
    bossMonsterId: battle.enemy.monsterId,
  };

  return (
    <section
      className={`battle-stage zone-mood-${battle.zoneId} ${zoneAtmoClass} ${
        hasOriginDock ? 'has-origin-dock' : ''
      } ${
        (battle.enemy.chargeTurns ?? 0) > 0 && !activeOriginSeq ? 'has-boss-charge' : ''
      } ${
        activeOriginSeq ? `origin-domain-active elem-${activeOriginSeq.element}` : ''
      }`}
      data-canvas-sleep={stageVisualPaused ? 'true' : 'false'}
      aria-label="실시간 자동 전투 스테이지"
    >
      {/* Dedicated softened watercolor backdrop layer */}
      <div
        className="stage-bg-layer"
        style={{ backgroundImage: `url(${displayedBgSrc})` }}
      />

      {/* 1.9s Full-Screen 2005-Watercolor Mythic Origin Domain Backdrop (NO hero face cut-in, ZERO screen shake!) */}
      {activeOriginSeq && (
        <div
          key={`origin-domain-${activeOriginSeq.spellId}`}
          className={`stage-origin-domain-layer ${originDomainClosing ? 'closing' : ''}`}
          style={{
            backgroundImage: `url(${getOriginDomainBgSrc(activeOriginSeq.element)})`,
          }}
          aria-hidden="true"
        />
      )}

      {/* 1. Top Zone, Audio & Speed Bar */}
      <div className="stage-top-bar">
        <div className="stage-top-left">
          <div ref={zonePickerRef} style={{ position: 'relative', minWidth: 0 }}>
            <button
              type="button"
              className={`zone-badge ${
                battle.mode === 'exam' || battle.mode === 'mock' || battle.mode === 'boss_rush'
                  ? 'boss-mode'
                  : battle.mode === 'tower'
                    ? 'tower-mode'
                    : ''
              }`}
              onClick={() => {
                if (isSpecialRun) {
                  onRetreatExam?.();
                } else {
                  setZoneMenuOpen((open) => !open);
                }
              }}
            >
              <span>
                {battle.mode === 'exam'
                  ? '🎓 시험 보스전'
                  : battle.mode === 'mock'
                    ? '⚔️ 모의 보스전'
                    : battle.mode === 'boss_rush'
                      ? `⚔️ 보스 러시 W${battle.bossRushWave ?? 1}/${BOSS_RUSH_MAX_WAVE}`
                      : battle.mode === 'tower'
                        ? `⏳ 무한 시계탑 ${battle.towerFloor ?? 1}층`
                        : `🗺️ ${zone.name}`}
              </span>
              {!isSpecialRun && <span>{zoneMenuOpen ? '▴' : '▾'}</span>}
            </button>

            {zoneMenuOpen && battle.mode === 'farm' && (
              <div className="zone-popover" role="menu">
                {ZONES.map((z) => {
                  const unlocked = unlockedZoneIds.includes(z.id);
                  const active = z.id === battle.zoneId;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      className={`zone-popover-item ${active ? 'active' : ''}`}
                      disabled={!unlocked}
                      onClick={() => {
                        onSelectZone(z.id);
                        setZoneMenuOpen(false);
                      }}
                    >
                      <span>
                        {unlocked ? z.name : `🔒 ${z.name.split('. ')[0]} 잠김`}
                      </span>
                      <span className="zone-popover-meta">
                        Lv.{z.recommendedLv}{' '}
                        {z.dominantElements.map((e) => ELEMENTS[e].emoji).join('')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isSpecialRun && onRetreatExam && (
            <button
              type="button"
              className="retreat-pill-btn"
              onClick={onRetreatExam}
              aria-label="도전 종료하고 사냥터로 나가기"
            >
              🚪 나가기
            </button>
          )}
        </div>

        <div className="stage-controls">
          <button
            type="button"
            className="speed-pill"
            onClick={onToggleSound}
            aria-label={soundOn ? '소리 끄기' : '소리 켜기'}
            title={soundOn ? 'BGM·효과음 끄기' : 'BGM·효과음 켜기'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
          <button type="button" className="speed-pill" onClick={onCycleSpeed}>
            ⏩ {battleSpeed}x
          </button>
        </div>
      </div>

      {/* 1.5. Active Infinite Clocktower Constellation Trial Banner (11F+) */}
      {battle.mode === 'tower' && battle.towerTrial && (
        <div className="stage-trial-strip">
          <span
            className="stage-trial-badge"
            style={{ background: battle.towerTrial.accentColor }}
          >
            {battle.towerTrial.badge}
          </span>
          <span className="stage-trial-rule">{battle.towerTrial.shortRule}</span>
        </div>
      )}

      {/* 2. Sleek Top Dual-HUD (60/120fps GPU scaleX bars + console-RPG damage after-bar) */}
      <div className="stage-hud-row">
        <div className="unit-hud compact hero-hud-card">
          <div className="unit-hud-top">
            <span className="unit-name">
              {heroElem.emoji} {battle.hero.name}
            </span>
            <span className="unit-hud-nums">
              {battle.hero.shield > 0 && (
                <span className="hud-shield-badge">
                  🛡️{formatCombatNumber(battle.hero.shield)}
                </span>
              )}
              <span>
                {battle.hero.shield > 0
                  ? formatCombatNumber(battle.hero.hp)
                  : `${formatCombatNumber(battle.hero.hp)}/${formatCombatNumber(battle.hero.maxHp)}`}
              </span>
            </span>
          </div>
          <div className="bar-track">
            <div
              className="bar-fill-ghost"
              style={{ transform: `scaleX(${heroHpRatio})` }}
              aria-hidden="true"
            />
            <div
              className="bar-fill hp"
              style={{ transform: `scaleX(${heroHpRatio})` }}
            />
            <div
              className="bar-fill-shield"
              style={{
                transform: `scaleX(${heroShieldRatio})`,
                opacity: battle.hero.shield > 0 ? 0.88 : 0,
              }}
              aria-hidden="true"
            />
          </div>
          <div className="bar-track thin" style={{ marginBottom: 2 }}>
            <div
              className="bar-fill mp"
              style={{ transform: `scaleX(${heroMpRatio})` }}
            />
          </div>
          <div className="bar-track thin">
            <div
              className="bar-fill atb"
              style={{ transform: `scaleX(${heroAtbRatio})` }}
            />
          </div>
          <div className="status-row" aria-live="off">
            {heroVisibleStatuses.map((s) => (
              <span
                key={s.id}
                className="status-tag"
                style={{ background: STATUS_META[s.id].color }}
                title={STATUS_META[s.id].label}
              >
                {STATUS_META[s.id].badge}
                {heroTagCount <= 2 ? STATUS_META[s.id].label : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="unit-hud compact enemy-hud-card">
          <div className="unit-hud-top">
            <span className="unit-name">
              {enemyElem.emoji} {battle.enemy.name}
              {(battle.enemy.bossPhase ?? 1) >= 2 && (
                <span style={{ color: '#ffcb6b', marginLeft: 3 }}>
                  {battle.enemy.bossPhase}P
                </span>
              )}
            </span>
            <span className="unit-hud-nums">
              {battle.enemy.shield > 0 && (
                <span className="hud-shield-badge">
                  🛡️{formatCombatNumber(battle.enemy.shield)}
                </span>
              )}
              <span>
                {battle.enemy.shield > 0
                  ? formatCombatNumber(battle.enemy.hp)
                  : `${formatCombatNumber(battle.enemy.hp)}/${formatCombatNumber(battle.enemy.maxHp)}`}
              </span>
            </span>
          </div>
          <div
            key={`ehp-${battle.enemy.monsterId}-${battle.enemy.maxHp}`}
            className="bar-track"
          >
            <div
              className="bar-fill-ghost"
              style={{ transform: `scaleX(${enemyHpRatio})` }}
              aria-hidden="true"
            />
            <div
              className="bar-fill hp"
              style={{ transform: `scaleX(${enemyHpRatio})` }}
            />
            <div
              className="bar-fill-shield"
              style={{
                transform: `scaleX(${enemyShieldRatio})`,
                opacity: battle.enemy.shield > 0 ? 0.88 : 0,
              }}
              aria-hidden="true"
            />
          </div>
          <div className="bar-track thin">
            <div
              className="bar-fill atb"
              style={{ transform: `scaleX(${enemyAtbRatio})` }}
            />
          </div>
          <div className="status-row" aria-live="off">
            {enemyVisibleStatuses.map((s) => (
              <span
                key={s.id}
                className="status-tag"
                style={{ background: STATUS_META[s.id].color }}
                title={STATUS_META[s.id].label}
              >
                {STATUS_META[s.id].badge}
                {enemyTagCount <= 2 ? STATUS_META[s.id].label : ''}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sleek Top Arcana Hit-Combo Ribbon during 1.9s Origin Domain (NO hero face cut-in!) */}
      {activeOriginSeq && (
        <div className={`origin-domain-ribbon elem-${activeOriginSeq.element}`} role="status">
          <span className="origin-ribbon-title">
            🌟 {ELEMENTS[activeOriginSeq.element].emoji} {activeOriginSeq.spellName} Lv.
            {activeOriginSeq.spellLevel}
          </span>
          <span
            className={`origin-ribbon-combo ${
              originAppliedHits >= originTotalHits ? 'finisher' : ''
            }`}
          >
            {originAppliedHits}/{originTotalHits} HIT
            {originAppliedHits >= originTotalHits ? ' · FINISHER!' : '!'}
          </span>
        </div>
      )}

      {/* Boss Charging Warning Banner */}
      {!activeOriginSeq && (battle.enemy.chargeTurns ?? 0) > 0 && (
        <div className={`boss-charge-banner ${battle.enemy.isAstralCharge ? 'astral' : ''}`}>
          {battle.enemy.isAstralCharge
            ? `🌟 성좌 초월 결계 차징! (${battle.enemy.chargeTurns}턴 · 빙결 면역) — [🌟 T5 오리진] 수동 파쇄!`
            : battle.enemy.bossPattern === 'astra_dragon'
              ? `✦ [${enemyElem.emoji}${enemyElem.label}] 별빛 성좌 브레스 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
              : battle.enemy.bossPattern === 'mirror_archmage'
                ? `🪞 수경 프리즘 대폭발 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                : battle.enemy.bossPattern === 'marionette_queen'
                  ? `🎭 태엽 그랑 피날레 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                  : battle.enemy.bossPattern === 'cult_lucian'
                    ? `📖 금서 환영 일식 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결로 차징 캔슬!`
                    : battle.enemy.bossPattern === 'cult_gideon'
                      ? `⚖️ 이단 심판의 흑염창 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결로 차징 캔슬!`
                        : battle.enemy.bossPattern === 'archbishop_malakai'
                          ? `🌑 대주교 칠흑 성식진 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬!`
                          : battle.enemy.bossPattern === 'pharos_keeper'
                            ? `🏮 은하 등대 성광포 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                            : battle.enemy.bossPattern === 'siren_lorelei'
                              ? `🐚 별바다 해류 아리아 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                                : battle.enemy.bossPattern === 'sphinx_aion'
                                  ? `⏳ 무중력 모래시계 정지 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                                  : battle.enemy.bossPattern === 'manannan_ferry'
                                    ? `🌊 은안개 대나룻 해일 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                                    : battle.enemy.bossPattern === 'oberon_spore'
                                      ? `🍄 달빛 환몽 포자 폭풍 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                                      : battle.enemy.bossPattern === 'duchess_mab'
                                        ? `🫖 홍차 폭주 만찬회 차징! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`
                                        : `⚡ 과부하 방출 준비 중! (${battle.enemy.chargeTurns}턴) · ❄️빙결·🌟오리진 캔슬`}
        </div>
      )}

      {/* v15.3 Hoisted Hero Spell Callout Pill (positioned in .battle-stage root coordinate space, never overlaps striker badge) */}
      {!activeOriginSeq && !stageVisualPaused && showAllyCallout && allyCalloutVfx && (() => {
        const calloutTier = allyCalloutVfx.spellTier ?? 1;
        const calloutLv = allyCalloutVfx.spellLevel ?? 1;
        const calloutDurationMs = Math.round(860 / stageSpeedDiv);
        return (
          <div
            key={`callout-${allyCalloutVfx.id}`}
            className={`spell-callout-pill elem-${allyCalloutVfx.element} ${
              calloutTier >= 5
                ? 'tier-5-banner'
                : calloutTier >= 4
                  ? 'tier-4-banner'
                  : calloutTier >= 3
                    ? 'tier-3-banner'
                    : calloutTier >= 2
                      ? 'tier-2-banner'
                      : ''
            }`}
            style={{ animationDuration: `${calloutDurationMs}ms` }}
            aria-hidden="true"
          >
            {calloutTier >= 5
              ? '🌟 T5 오리진 · '
              : calloutTier >= 4
                ? '✦ T4 각성 · '
                : calloutTier >= 3
                  ? '✦ 궁극 · '
                  : calloutTier >= 2
                    ? '✦ 비기 · '
                    : '✨ '}
            {ELEMENTS[allyCalloutVfx.element].emoji} {allyCalloutVfx.spellName} Lv.{calloutLv}!
          </div>
        );
      })()}

      {/* v13.0 Independent Boss Signature/Ultimate Callout Pill (never collides with .spell-callout-pill) */}
      {!activeOriginSeq && latchedBossCallout && (
        <div
          key={`boss-callout-${latchedBossCallout.id}`}
          className={`boss-attack-callout-pill elem-${latchedBossCallout.element} rank-${latchedBossCallout.rank}`}
          aria-hidden="true"
        >
          {latchedBossCallout.rank === 'ultimate' ? '⚠️ 보스 궁극 · ' : '⚠️ 보스 비기 · '}
          {ELEMENTS[latchedBossCallout.element].emoji} {latchedBossCallout.spellName}!
        </div>
      )}

      {/* v14.0 Independent Striker Joint-Skill Callout Pill (never collides with hero/boss banners) */}
      {!activeOriginSeq &&
        showStrikerCallout &&
        activeStrikerVfx?.strikerId &&
        CLASSMATES[activeStrikerVfx.strikerId] && (
          <div
            key={`striker-callout-${activeStrikerVfx.id}`}
            className={`striker-callout-pill elem-${activeStrikerVfx.element}`}
            aria-hidden="true"
          >
            🤝 {CLASSMATES[activeStrikerVfx.strikerId].name} 합동 오의 ·{' '}
            {CLASSMATES[activeStrikerVfx.strikerId].strikerSkill.name}!
          </div>
        )}

      {/* 3. Grounded Foreground Watercolor Arena */}
      <div className="stage-arena grounded">
        {/* v14.0 On-Stage Striker Dash-In Cameo (position: absolute, GPU translate3d + opacity only) */}
        {!activeOriginSeq &&
          showStrikerCameo &&
          activeStrikerVfx?.strikerId &&
          CLASSMATES[activeStrikerVfx.strikerId] && (
            <div
              key={`striker-cameo-${activeStrikerVfx.id}`}
              className={`striker-cameo-layer elem-${activeStrikerVfx.element}`}
              style={
                {
                  '--striker-cameo-ms': `${strikerCameoDurationMs}ms`,
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <img
                src={CLASSMATES[activeStrikerVfx.strikerId].actionSprite}
                alt=""
                className="striker-cameo-img"
              />
            </div>
          )}
        <div className={`hero-group grounded-actors ${battle.subPet ? 'has-subpet' : ''}`}>
          {battle.subPet && (
            <div className="subpet-sprite-wrap">
              <div className="ground-shadow-ambient subpet-shadow-wide" />
              <div className="ground-shadow subpet-shadow" />
              <ActorSprite24f
                sheetSrc={subPetSheetSrc}
                cellSize={180}
                castTriggerId={subPetCastId}
                actorRole="pet"
                battleSpeed={battleSpeed}
                baseClass="subpet-anim-frame"
                idleClass="pet-idle-bob"
                paused={stageVisualPaused}
                ariaLabel={`${battle.subPet.name} (보조 펫)`}
              />
            </div>
          )}

          <div className="hero-sprite-wrap">
            <div className="ground-shadow-ambient hero-shadow-wide" />
            <div className="ground-shadow hero-shadow" />
            <HeroSprite24f
              skinGrade={battle.skinGrade}
              element={battle.hero.element}
              castTriggerId={heroCastId}
              shieldBlockTriggerId={shieldBlockTriggerId}
              heavyHitTriggerId={heavyHitTriggerId}
              battleSpeed={battleSpeed}
              isHit={battle.heroAnim === 'hit'}
              paused={stageVisualPaused}
              holdReleaseUntilRef={heroReleaseHoldUntilRef}
              allyVfxPhaseRef={allyVfxPhaseRef}
            />
          </div>

          {battle.pet && (
            <div className="pet-sprite-wrap">
              <div className="ground-shadow-ambient pet-shadow-wide" />
              <div className="ground-shadow pet-shadow" />
              <ActorSprite24f
                sheetSrc={petSheetSrc}
                cellSize={180}
                castTriggerId={petCastId}
                actorRole="pet"
                battleSpeed={battleSpeed}
                baseClass="pet-anim-frame"
                idleClass="pet-idle-bob"
                paused={stageVisualPaused}
                ariaLabel={battle.pet.name}
              />
            </div>
          )}
        </div>

        <div className={`enemy-sprite-wrap ${isFloatingEnemy ? 'is-floating' : ''}`}>
          <div
            className={`ground-shadow-ambient ${
              battle.enemy.isBoss ? 'boss-shadow-wide' : 'enemy-shadow-wide'
            }`}
          />
          <div
            className={`ground-shadow ${
              battle.enemy.isBoss ? 'boss-shadow' : 'enemy-shadow'
            }`}
          />
          {activeDyingEnemies.map((d) => (
            <div
              key={d.key}
              data-dead-instance={d.deadInstanceId}
              className={`enemy-defeat-ghost-wrap dying-enemy-ghost ${d.deadInstanceId % 2 === 0 ? 'corpse-tilt-even' : 'corpse-tilt-odd'} ${d.isBoss ? 'is-boss' : ''} ${d.isFloating ? 'is-floating' : ''}`}
              style={
                {
                  '--corpse-hold-ms': `${d.holdMs}ms`,
                  '--defeat-hold-ms': `${d.holdMs}ms`,
                  animationPlayState: d.firstPaintedAt === null ? 'paused' : 'running',
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <div
                className={`enemy-defeat-ghost-sprite elem-${d.element}`}
                style={{ backgroundImage: `url(${d.sheetSrc})` }}
              />
            </div>
          ))}
          <div
            className={
              hideLiveEnemy
                ? 'enemy-live-incoming-hidden'
                : 'enemy-live-slot'
            }
            style={{
              opacity: hideLiveEnemy ? 0 : 1,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              position: 'relative',
              zIndex: 2,
            }}
          >
            <ActorSprite24f
              sheetSrc={enemySheetSrc}
              cellSize={battle.enemy.isBoss ? 280 : 220}
              castTriggerId={enemyCastId}
              hitTriggerId={syncedEnemyHitId}
              actorRole="enemy"
              isBoss={battle.enemy.isBoss}
              attackRank={enemyVfxCandidate?.bossSkillRank ?? latchedEnemyVfx?.bossSkillRank}
              element={battle.enemy.element}
              battleSpeed={battleSpeed}
              baseClass={`enemy-anim-frame ${battle.enemy.isBoss ? 'is-boss' : ''}`}
              idleClass={isFloatingEnemy ? 'enemy-idle-float' : 'enemy-idle-breath'}
              stateClass={
                battle.enemyAnim === 'defeated'
                  ? 'anim-defeated'
                  : battle.enemyAnim === 'hit'
                    ? 'anim-hit'
                    : enemySpawnActive && !hideLiveEnemy
                      ? 'anim-spawn-in'
                      : ''
              }
              paused={stageVisualPaused}
              ariaLabel={battle.enemy.name}
            />
          </div>
        </div>

        {/* High-DPI 480x480 60fps tri-channel sub-frame cross-dissolved watercolor spell VFX cores */}
        <SpellVfx24f
          channel="ally"
          vfx={latchedAllyVfx}
          battleSpeed={battleSpeed}
          suppressTopBanner={Boolean(activeOriginSeq)}
          paused={stageVisualPaused}
          livePhaseRef={allyVfxPhaseRef}
        />
        <SpellVfx24f
          channel="striker"
          vfx={latchedStrikerVfx}
          battleSpeed={battleSpeed}
          suppressTopBanner
          paused={stageVisualPaused}
        />
        <SpellVfx24f
          channel="enemy"
          vfx={latchedEnemyVfx}
          battleSpeed={battleSpeed}
          hasSubPet={Boolean(battle.subPet)}
          suppressTopBanner
          paused={stageVisualPaused}
        />
      </div>

      {/* Subtle foreground ground-bounce veil */}
      <div className="stage-ground-veil" aria-hidden="true" />

      {/* v13.0 Left-edge crimson-gold opacity pulse on unblocked boss signature/ultimate hit */}
      {heroHitVignetteId > 0 && (
        <div
          key={`hero-vignette-${heroHitVignetteId}`}
          className="stage-hero-hit-vignette"
          aria-hidden="true"
        />
      )}

      {/* Retina 60fps Multi-Layer 32-Spell Choreography, Magic Circles, Reactions & Tier-5 Zodiac Domain */}
      <BattleCanvasFx
        zoneId={battle.zoneId}
        activeVfx={battle.activeVfx}
        strikerActiveVfx={latchedStrikerVfx}
        enemyActiveVfx={latchedEnemyVfx}
        battleSpeed={battleSpeed}
        originSequence={activeOriginSeq}
        enemyBound={enemyBound}
        enemyCharging={enemyCharging}
        hasOriginDock={hasOriginDock}
        hasSubPet={Boolean(battle.subPet)}
        paused={stageVisualPaused}
        lowPowerOverlay={lowPowerOverlay}
      />

      {/* v15.4 Elevated Floating Combat Text Layer (paints strictly above BattleCanvasFx & SpellVfx24f) */}
      <div
        className={`stage-floating-arena ${battle.subPet ? 'has-subpet' : ''}`}
        aria-hidden="true"
      >
        <div className="hero-floating-anchor">
          <div className="floating-layer">
            {heroFloaters.map((f) => {
              const lane = f.id % 3;
              const topPx = f.kind === 'heal' ? 28 + lane * 12 : 34 + lane * 12;
              const leftPct = 50 + (lane === 0 ? 0 : lane === 1 ? -9 : 9);
              return (
                <div
                  key={f.id}
                  className={`floating-text ${f.kind}`}
                  style={
                    {
                      top: `${topPx}px`,
                      left: `${leftPct}%`,
                      '--floater-dur-ms': `${floaterDurMs}ms`,
                    } as React.CSSProperties
                  }
                >
                  {f.text}
                </div>
              );
            })}
          </div>
        </div>

        <div className="enemy-floating-anchor">
          <div className="floating-layer">
            {enemyFloaters.map((item) => {
              const f = item.floater;
              const itemDurMs =
                f.kind === 'origin_finisher' ? finisherFloaterDurMs : floaterDurMs;
              const isOriginHit =
                f.kind === 'origin_hit' || f.kind === 'origin_finisher';
              const slot = f.hitSlot ?? f.id;
              const lane = f.id % 3;
              const petLane = f.id % 2;
              const strikerLane = f.id % 2;
              const topPx =
                f.kind === 'origin_finisher'
                  ? hasOriginDock
                    ? 12
                    : -16
                  : isOriginHit
                    ? (hasOriginDock ? 14 : -12) + (slot % 5) * 12
                    : f.kind === 'reaction'
                      ? crownBase - 2
                      : f.kind === 'striker_damage'
                        ? crownBase + 8 + strikerLane * 12
                        : f.kind === 'pet_damage'
                          ? crownBase + 22 + petLane * 12
                          : f.kind === 'status'
                            ? crownBase + 36
                            : crownBase + lane * 12;
              const leftPct =
                f.kind === 'origin_finisher' || f.kind === 'reaction'
                  ? 52
                  : isOriginHit
                    ? 50 + (slot % 2 === 0 ? -11 : 11)
                    : f.kind === 'striker_damage'
                      ? 32 + strikerLane * 8
                      : f.kind === 'pet_damage'
                        ? 64 + petLane * 6
                        : 54 + (lane === 0 ? 0 : lane === 1 ? -9 : 9);
              return (
                <div
                  key={f.id}
                  data-target-instance={item.targetInstanceId}
                  className={`floating-text ${f.kind}${item.retiring ? ' floater-retiring' : ''}`}
                  style={
                    {
                      top: `${topPx}px`,
                      left: `${leftPct}%`,
                      '--floater-dur-ms': `${itemDurMs}ms`,
                    } as React.CSSProperties
                  }
                >
                  {f.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* v7.0 Classmate Striker Mini-Badge (position: absolute, pointer-events: none, hidden during Origin / boss charge) */}
      {battle.activeStrikerId &&
        CLASSMATES[battle.activeStrikerId] &&
        !activeOriginSeq &&
        (battle.enemy.chargeTurns ?? 0) <= 0 &&
        (() => {
          const striker = CLASSMATES[battle.activeStrikerId];
          const cd = Math.max(0, battle.strikerCooldownTurns ?? 0);
          const isReady = cd === 0;
          return (
            <div
              className={`striker-hud-badge ${isReady ? 'ready' : ''}`}
              style={{ borderColor: striker.accentColor }}
              aria-hidden="true"
            >
              <img
                src={getClassmateSprite(battle.activeStrikerId, battle.skinGrade >= 4)}
                alt=""
                className="striker-hud-portrait"
              />
              <div className="striker-hud-meta">
                <span className="striker-hud-name">
                  {ELEMENTS[striker.element].emoji} {striker.name}
                </span>
                <span className={`striker-hud-cd ${isReady ? 'ready' : ''}`}>
                  {isReady ? 'READY!' : `합동 ${cd}턴`}
                </span>
              </div>
            </div>
          );
        })()}

      {/* 3.8. MANUAL-ONLY Tier-5 Origin Skill Activation Dock */}
      {originUnlocked && originSpell && (
        <div className="origin-manual-dock">
          <button
            type="button"
            className={`origin-trigger-btn ${
              originCharged ? (originQueued ? 'ready queued' : 'ready') : 'charging'
            }`}
            disabled={!originCanTap}
            onClick={() => {
              if (originCanTap) onTriggerOrigin?.();
            }}
            aria-label={
              originCharged
                ? originQueued
                  ? `Tier-5 오리진 ${originSpell.name} 다음 마물 등장 시 발동 예약됨`
                  : `Tier-5 오리진 ${originSpell.name} 수동 발동`
                : `Tier-5 오리진 게이지 충전 중 ${originGaugePct}%`
            }
          >
            <div
              className="origin-gauge-fill"
              style={{ transform: `scaleX(${originGaugeExact / 100})` }}
              aria-hidden="true"
            />
            <img
              src={originSpell.icon}
              alt={originSpell.name}
              className="origin-btn-icon"
            />
            <span className="origin-btn-label">
              {activeOriginSeq
                ? `🌟 ${activeOriginSeq.spellName.replace('오리진 : ', '')} · ${originAppliedHits}/${originTotalHits}연타 시전 중!`
                : originCharged
                  ? originQueued
                    ? `🌟 발동 예약됨! · 다음 마물 조우 즉시 시전 (터치 취소)`
                    : `🌟 오리진 발동! · ${originSpell.name.replace('오리진 : ', '')} Lv.${originSpellLv}`
                  : originStabilizing
                    ? `🌟 ${originSpell.name.replace('오리진 : ', '')} · 성좌 잔향 안정화 중…`
                    : `🌟 ${originSpell.name.replace('오리진 : ', '')} · ${originGaugePct}% (수동)`}
            </span>
          </button>
        </div>
      )}

      {/* 4. Bottom Action Ticker */}
      <div className="stage-ticker">
        <span className="stage-ticker-text">{battle.lastActionText}</span>
        <span style={{ opacity: 0.9, flexShrink: 0 }}>
          약점 {ELEMENTS[enemyElem.weakTo].emoji}
          {ELEMENTS[enemyElem.weakTo].label}
        </span>
      </div>

      {/* 5. Framed Watercolor Boss Intro Cut-in Overlay */}
      {showBossCutin && battle.enemy.artbook && (
        <div
          key={bossEncounterKey}
          className="boss-cutin-overlay"
          role="status"
          onClick={() => setDismissedCutinKey(bossEncounterKey)}
        >
          <div className="boss-cutin-card">
            <img
              src={battle.enemy.artbook}
              alt={`${battle.enemy.name} 원화 컷인`}
              className="boss-cutin-thumb"
            />
            <div className="boss-cutin-info">
              <div className="boss-cutin-eyebrow">
                ⚔️ BOSS ENCOUNTER · {enemyElem.emoji} {enemyElem.label}
              </div>
              <div className="boss-cutin-name">{battle.enemy.name}</div>
              <div className="boss-cutin-sub">
                {battle.enemy.bossTitle ?? '강력한 수호 보스 출현'}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
