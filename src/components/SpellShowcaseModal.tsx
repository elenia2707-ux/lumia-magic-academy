import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CLASSMATES, type ClassmateData } from '../data/classmates';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import { ZONE_MAP } from '../data/monsters';
import { SPELL_MAP } from '../data/spells';
import {
  getBossVfxSheetSrc,
  getHeroCastSheetSrc,
  getHeroPortraitSrc,
  getSpellVfxSheetSrc,
  getStrikerVfxSheetSrc,
} from '../engine/assets';
import { getBossSignatureVisualSpec } from '../engine/bossSignatureSpecs';
import { loadBossVfxChoreography } from '../engine/bossVfxLoader';
import { soundEngine } from '../engine/sound';
import { acquireVfxSheet, warmupActiveCombatSheets } from '../engine/vfxTexturePool';
import type {
  BattleVfx,
  BattleVfxStyle,
  BossPatternId,
  BossSkillRank,
  ClassmateId,
  ElementType,
  EnemyChargingVisualState,
  MonsterData,
  OriginSequenceState,
  SpellData,
} from '../types/game';
import { BattleCanvasFx, computeSpellGradeVisualProfile } from './BattleCanvasFx';

export interface SpellShowcaseModalProps {
  spellId?: string | null;
  previewBoss?: MonsterData | null;
  previewClassmateId?: ClassmateId | null;
  initialGrade: 1 | 2 | 3 | 4;
  spellLevel?: number;
  bonusProjectiles?: number;
  hasMeteorKeystone?: boolean;
  onClose: () => void;
}

const SHEET_COLS = 6;
const SHEET_ROWS = 4;
const HERO_CELL_W = 320;
const HERO_CELL_H = 280;
const HERO_CAST_FRAME_DURATIONS_MS = [
  0, 11, 11, 12, 12, 12, 12, 12, 38, 38, 36, 36, 34, 34, 28, 28, 27, 26, 26, 25, 25, 24, 24, 23,
];
const HERO_CAST_FRAME_TIMESTAMPS_MS: number[] = (() => {
  const out: number[] = [0];
  let acc = 0;
  for (let i = 1; i < HERO_CAST_FRAME_DURATIONS_MS.length; i += 1) {
    acc += HERO_CAST_FRAME_DURATIONS_MS[i];
    out.push(acc);
  }
  return out;
})();
const HERO_TOTAL_CAST_MS =
  HERO_CAST_FRAME_TIMESTAMPS_MS[HERO_CAST_FRAME_TIMESTAMPS_MS.length - 1] + 24;

const HeroShowcaseSprite24f: React.FC<{
  grade: 1 | 2 | 3 | 4;
  element: ElementType;
  castTriggerId: number;
  alt: string;
}> = ({ grade, element, castTriggerId, alt }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const lastTriggerRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);

  const drawFrame = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current;
    const img = sheetRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clamped = Math.max(0, Math.min(23, frameIdx));
    lastFrameRef.current = clamped;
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
    const img = new Image();
    img.src = getHeroCastSheetSrc(grade, element);
    img.onload = () => {
      if (!active) return;
      sheetRef.current = img;
      drawFrame(lastFrameRef.current);
    };
    if (img.complete && img.naturalWidth > 0) {
      sheetRef.current = img;
      drawFrame(lastFrameRef.current);
    }
    return () => {
      active = false;
    };
  }, [grade, element, drawFrame]);

  useEffect(() => {
    if (castTriggerId === 0 || castTriggerId === lastTriggerRef.current) return;
    lastTriggerRef.current = castTriggerId;

    const startTime = performance.now();
    let rafId = 0;
    let lastDrawn = -1;

    const resetTransform = () => {
      if (canvasRef.current) {
        canvasRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= HERO_TOTAL_CAST_MS) {
        resetTransform();
        drawFrame(0);
        return;
      }

      let frameIdx = 1;
      for (let i = HERO_CAST_FRAME_TIMESTAMPS_MS.length - 1; i >= 1; i -= 1) {
        if (elapsed >= HERO_CAST_FRAME_TIMESTAMPS_MS[i - 1]) {
          frameIdx = i;
          break;
        }
      }

      if (frameIdx !== lastDrawn) {
        lastDrawn = frameIdx;
        drawFrame(frameIdx);
      }

      if (canvasRef.current) {
        const norm = Math.max(0, Math.min(1, elapsed / HERO_TOTAL_CAST_MS));
        let dx = 0;
        if (norm < 0.14) {
          dx = -2.0 * Math.sin((norm / 0.14) * (Math.PI * 0.5));
        } else if (norm < 0.28) {
          dx = -2.0 + 6.5 * Math.sin(((norm - 0.14) / 0.14) * (Math.PI * 0.5));
        } else {
          dx = 4.5 * 0.5 * (1 + Math.cos(((norm - 0.28) / 0.72) * Math.PI));
        }
        canvasRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      resetTransform();
    };
  }, [castTriggerId, drawFrame]);

  return (
    <canvas
      ref={canvasRef}
      width={HERO_CELL_W}
      height={HERO_CELL_H}
      role="img"
      aria-label={alt}
      style={{
        position: 'absolute',
        left: '7%',
        bottom: '16%',
        width: 128,
        height: 112,
        zIndex: 3,
        filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
        transform: 'translate3d(0, 0, 0)',
        willChange: 'transform',
        pointerEvents: 'none',
      }}
    />
  );
};

const GRADE_TABS: Array<{ grade: 1 | 2 | 3 | 4; label: string }> = [
  { grade: 1, label: '1학년 견습' },
  { grade: 2, label: '2학년 상급' },
  { grade: 3, label: '3학년 수석' },
  { grade: 4, label: '👑 졸업 대마도사' },
];

const BOSS_RANK_TABS: Array<{ rank: BossSkillRank; label: string }> = [
  { rank: 'normal', label: '일반 공격' },
  { rank: 'signature', label: '⚡ 3턴 시그니처' },
  { rank: 'ultimate', label: '🌋 2턴 차징 필살기' },
];

const ASTRAL_BOSS_PATTERNS = new Set<BossPatternId>([
  'chronos_archivist',
  'eclipse_leviathan',
  'founder_echo',
  'glacier_wyrm',
  'archduke_balor',
  'demon_king_malleus',
  'archbishop_malakai',
  'nebula_castor',
  'ark_tiamat',
  'dawn_lumiere',
  'ogma_chronicler',
  'cernunnos_root',
  'queen_titania',
]);

const ELEMENT_SHIFTING_BOSS_IDS = new Set<string>([
  'boss_astra_dragon',
  'boss_demon_king_malleus',
  'boss_mirror_archmage',
  'boss_archbishop_malakai',
  'boss_starsea_dawn_creator_lumiere',
  'boss_tirnanog_autumn_chronicler_ogma',
  'boss_tirnanog_seasons_queen_titania',
]);

function resolveSpellVfxStyle(spell: SpellData): BattleVfxStyle {
  if (spell.kind === 'heal') return 'heal_aura';
  if (spell.kind === 'shield') return 'shield_aura';
  if (spell.kind === 'buff') return 'buff_aura';
  if (spell.element === 'fire') return 'fire_projectile';
  if (spell.element === 'ice') return 'ice_lance';
  if (spell.element === 'earth') return 'earth_rise';
  return 'lightning_strike';
}

export const SpellShowcaseModal: React.FC<SpellShowcaseModalProps> = ({
  spellId = null,
  previewBoss = null,
  previewClassmateId = null,
  initialGrade,
  spellLevel = 1,
  bonusProjectiles = 0,
  hasMeteorKeystone = false,
  onClose,
}) => {
  const strikerClassmate: ClassmateData | null = previewClassmateId
    ? CLASSMATES[previewClassmateId] ?? null
    : null;
  const boss = !strikerClassmate && previewBoss?.isBoss ? previewBoss : null;
  const spell = !strikerClassmate && !boss && spellId ? SPELL_MAP[spellId] ?? null : null;

  // Prop-keyed Hero spell state
  const gradeKey = `${spellId ?? ''}:${initialGrade}`;
  const [gradeOverride, setGradeOverride] = useState<{
    key: string;
    grade: 1 | 2 | 3 | 4;
  } | null>(null);
  const previewGrade: 1 | 2 | 3 | 4 =
    gradeOverride?.key === gradeKey ? gradeOverride.grade : initialGrade;
  const [critCombo, setCritCombo] = useState<boolean>(false);
  const [activeVfx, setActiveVfx] = useState<BattleVfx | null>(null);
  const [originSequence, setOriginSequence] = useState<OriginSequenceState | undefined>(undefined);

  // Prop-keyed Classmate Striker cameo showcase state
  const strikerKey = strikerClassmate?.id ?? '';
  const [strikerVfxState, setStrikerVfxState] = useState<{
    key: string;
    vfx: BattleVfx;
  } | null>(null);
  const strikerActiveVfx = strikerVfxState?.key === strikerKey ? strikerVfxState.vfx : null;
  const [strikerTargetHit, setStrikerTargetHit] = useState<boolean>(false);
  const [strikerCalloutVisible, setStrikerCalloutVisible] = useState<boolean>(false);

  // Prop-keyed Boss pattern state
  const bossKey = boss ? `${boss.id}:${boss.element}` : '';
  const [bossRankOverride, setBossRankOverride] = useState<{
    key: string;
    rank: BossSkillRank;
  } | null>(null);
  const selectedRank: BossSkillRank =
    bossRankOverride?.key === bossKey ? bossRankOverride.rank : 'ultimate';

  const [bossElemOverride, setBossElemOverride] = useState<{
    key: string;
    element: ElementType;
  } | null>(null);
  const previewElement: ElementType =
    boss && bossElemOverride?.key === bossKey
      ? bossElemOverride.element
      : boss?.element ?? 'fire';

  const [chargeAuraOverride, setChargeAuraOverride] = useState<{
    key: string;
    on: boolean;
  } | null>(null);
  const chargeAuraOn =
    chargeAuraOverride?.key === bossKey ? chargeAuraOverride.on : true;

  const [bossVfxState, setBossVfxState] = useState<{
    key: string;
    vfx: BattleVfx;
  } | null>(null);
  const bossActiveVfx = bossVfxState?.key === bossKey ? bossVfxState.vfx : null;

  const [castPulse, setCastPulse] = useState<boolean>(false);
  const [dummyHitPulse, setDummyHitPulse] = useState<boolean>(false);
  const [heroHitPulse, setHeroHitPulse] = useState<boolean>(false);
  const [heroCastTriggerId, setHeroCastTriggerId] = useState<number>(0);
  const heroCastCounterRef = useRef<number>(1);
  const vfxIdRef = useRef<number>(1);
  const timersRef = useRef<number[]>([]);
  const bossSpriteRef = useRef<HTMLImageElement | null>(null);
  const bossImpactCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strikerSpriteRef = useRef<HTMLImageElement | null>(null);
  const strikerImpactCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bossLungeRafRef = useRef<number>(0);
  const bossImpactRafRef = useRef<number>(0);
  const strikerDashRafRef = useRef<number>(0);
  const strikerImpactRafRef = useRef<number>(0);

  useEffect(() => {
    if (boss) {
      void loadBossVfxChoreography().catch(() => undefined);
      warmupActiveCombatSheets({
        deckElements: [],
        heroElement: previewElement,
        isBossEncounter: true,
        bossElement: previewElement,
      });
    } else if (strikerClassmate) {
      acquireVfxSheet(
        `striker_${strikerClassmate.id}`,
        getStrikerVfxSheetSrc(strikerClassmate.id)
      );
    } else if (spell) {
      const clampedTier = Math.max(1, Math.min(5, spell.tier ?? 1));
      acquireVfxSheet(
        `${spell.element}_t${clampedTier}`,
        getSpellVfxSheetSrc(spell.element, spell.tier ?? 1)
      );
    }
  }, [boss, previewElement, strikerClassmate, spell]);

  const isAstralBoss = Boolean(
    boss?.bossPattern && ASTRAL_BOSS_PATTERNS.has(boss.bossPattern)
  );
  const isElementShiftingBoss = Boolean(boss && ELEMENT_SHIFTING_BOSS_IDS.has(boss.id));

  const bossSpec = useMemo(() => {
    if (!boss) return null;
    return getBossSignatureVisualSpec(boss.id, selectedRank);
  }, [boss, selectedRank]);

  const enemyCharging = useMemo<EnemyChargingVisualState>(
    () => ({
      active: chargeAuraOn,
      isAstral: isAstralBoss,
      element: previewElement,
      bossPattern: boss?.bossPattern,
      bossMonsterId: boss?.id,
    }),
    [chargeAuraOn, isAstralBoss, previewElement, boss?.bossPattern, boss?.id]
  );

  const clearTimers = useCallback(() => {
    for (const tid of timersRef.current) {
      window.clearTimeout(tid);
    }
    timersRef.current = [];
    if (bossLungeRafRef.current) {
      window.cancelAnimationFrame(bossLungeRafRef.current);
      bossLungeRafRef.current = 0;
    }
    if (bossImpactRafRef.current) {
      window.cancelAnimationFrame(bossImpactRafRef.current);
      bossImpactRafRef.current = 0;
    }
    if (strikerDashRafRef.current) {
      window.cancelAnimationFrame(strikerDashRafRef.current);
      strikerDashRafRef.current = 0;
    }
    if (strikerImpactRafRef.current) {
      window.cancelAnimationFrame(strikerImpactRafRef.current);
      strikerImpactRafRef.current = 0;
    }
    if (bossSpriteRef.current) {
      bossSpriteRef.current.style.transform = 'translateX(0px) scale(1)';
    }
    if (strikerSpriteRef.current) {
      strikerSpriteRef.current.style.transform = 'translateX(-42px) scale(0.86)';
      strikerSpriteRef.current.style.opacity = '0';
    }
    const impactCanvas = bossImpactCanvasRef.current;
    if (impactCanvas) {
      const ctx = impactCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, impactCanvas.width, impactCanvas.height);
    }
    const sImpactCanvas = strikerImpactCanvasRef.current;
    if (sImpactCanvas) {
      const ctx = sImpactCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, sImpactCanvas.width, sImpactCanvas.height);
    }
  }, []);

  useEffect(() => {
    if (!spell && !boss && !strikerClassmate) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const onVis = () => {
      if (document.hidden) {
        clearTimers();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [spell, boss, strikerClassmate, onClose, clearTimers]);

  const fireShowcase = useCallback(
    (targetSpell: SpellData, grade: 1 | 2 | 3 | 4, comboOn: boolean) => {
      clearTimers();
      const tier = targetSpell.tier ?? 1;
      const isSupport =
        targetSpell.kind === 'heal' ||
        targetSpell.kind === 'shield' ||
        targetSpell.kind === 'buff';
      const style = resolveSpellVfxStyle(targetSpell);
      const target: BattleVfx['target'] = isSupport ? 'hero' : 'enemy';

      setCastPulse(true);
      setDummyHitPulse(false);
      const nextCastTrigger = heroCastCounterRef.current;
      heroCastCounterRef.current += 1;
      setHeroCastTriggerId(nextCastTrigger);
      timersRef.current.push(
        window.setTimeout(() => {
          setCastPulse(false);
        }, 340)
      );
      if (!isSupport) {
        timersRef.current.push(
          window.setTimeout(() => {
            setDummyHitPulse(true);
            timersRef.current.push(
              window.setTimeout(() => {
                setDummyHitPulse(false);
              }, 260)
            );
          }, 165)
        );
      }

      if (tier >= 5) {
        const totalHits = Math.max(5, targetSpell.hits ?? 5);
        const now = Date.now();
        setOriginSequence({
          spellId: targetSpell.id,
          spellName: targetSpell.name,
          spellLevel,
          element: targetSpell.element,
          elapsedRealMs: 0,
          durationRealMs: totalHits * 230 + 380,
          hits: [],
        });

        for (let hitIdx = 1; hitIdx <= totalHits; hitIdx += 1) {
          const isFinisher = hitIdx === totalHits;
          const delayMs = (hitIdx - 1) * 230;
          const tid = window.setTimeout(() => {
            const nextId = vfxIdRef.current;
            vfxIdRef.current += 1;
            setActiveVfx({
              id: nextId,
              element: targetSpell.element,
              caster: 'hero',
              target,
              style,
              spellId: targetSpell.id,
              spellLevel,
              spellTier: tier,
              spellName: targetSpell.name,
              hits: totalHits,
              heroGrade: grade,
              bonusProjectiles: hitIdx === 1 ? bonusProjectiles : 0,
              astralMeteorFollowup: isFinisher && hasMeteorKeystone && comboOn,
              isCrit: comboOn,
              reactionLabel: comboOn && isFinisher ? '증폭' : undefined,
              originHitIndex: hitIdx,
              originTotalHits: totalHits,
              isOriginFinisher: isFinisher,
              createdAt: now + delayMs,
            });
          }, delayMs);
          timersRef.current.push(tid);
        }

        timersRef.current.push(
          window.setTimeout(() => {
            setOriginSequence(undefined);
          }, totalHits * 230 + 380)
        );
        return;
      }

      setOriginSequence(undefined);
      const nextId = vfxIdRef.current;
      vfxIdRef.current += 1;
      setActiveVfx({
        id: nextId,
        element: targetSpell.element,
        caster: 'hero',
        target,
        style,
        spellId: targetSpell.id,
        spellLevel,
        spellTier: tier,
        spellName: targetSpell.name,
        hits: targetSpell.hits,
        heroGrade: grade,
        bonusProjectiles,
        astralMeteorFollowup: hasMeteorKeystone && comboOn,
        isCrit: comboOn,
        reactionLabel: comboOn ? '증폭' : undefined,
        createdAt: Date.now(),
      });
    },
    [bonusProjectiles, clearTimers, hasMeteorKeystone, spellLevel]
  );

  const fireBossShowcase = useCallback(
    (
      targetBoss: MonsterData,
      rank: BossSkillRank,
      element: ElementType,
      isAstral: boolean
    ) => {
      clearTimers();
      const spec = getBossSignatureVisualSpec(targetBoss.id, rank);
      const nextKey = `${targetBoss.id}:${targetBoss.element}`;

      setCastPulse(true);
      setHeroHitPulse(false);
      timersRef.current.push(
        window.setTimeout(() => {
          setCastPulse(false);
        }, rank === 'ultimate' ? 540 : rank === 'signature' ? 460 : 380)
      );

      // 60fps 3-phase leftward lunge matching live combat (+13px wind-up -> strike -> cosine settle)
      const lungeDuration = rank === 'ultimate' ? 540 : rank === 'signature' ? 460 : 380;
      const peakX = rank === 'ultimate' ? -38 : rank === 'signature' ? -28 : -16;
      const lungeStart = performance.now();
      const tickLunge = (now: number) => {
        const el = bossSpriteRef.current;
        if (!el) return;
        const p = Math.min(1, (now - lungeStart) / lungeDuration);
        let tx = 0;
        let sc = 1;
        if (p < 0.24) {
          const u = p / 0.24;
          const ease = u * u * (3 - 2 * u);
          tx = 13 * ease;
          sc = 1 + 0.05 * ease;
        } else if (p < 0.46) {
          const u = (p - 0.24) / 0.22;
          const ease = 1 - Math.pow(1 - u, 3);
          tx = 13 + (peakX - 13) * ease;
          sc = 1.05 + 0.04 * ease;
        } else {
          const u = (p - 0.46) / 0.54;
          const settle = 0.5 * (1 + Math.cos(u * Math.PI));
          tx = peakX * settle;
          sc = 1 + 0.09 * settle;
        }
        el.style.transform = `translateX(${tx.toFixed(2)}px) scale(${sc.toFixed(3)})`;
        if (p < 1) {
          bossLungeRafRef.current = window.requestAnimationFrame(tickLunge);
        } else {
          el.style.transform = 'translateX(0px) scale(1)';
          bossLungeRafRef.current = 0;
        }
      };
      bossLungeRafRef.current = window.requestAnimationFrame(tickLunge);

      // Delayed hero recoil + 24-frame boss watercolor impact sheet at ~120ms
      const impactDelayMs = 120;
      const totalImpactMs = rank === 'ultimate' ? 880 : rank === 'signature' ? 760 : 620;
      timersRef.current.push(
        window.setTimeout(() => {
          setHeroHitPulse(true);
          timersRef.current.push(
            window.setTimeout(() => setHeroHitPulse(false), 260)
          );

          const canvas = bossImpactCanvasRef.current;
          if (!canvas || document.hidden) return;
          const primaryKey =
            rank === 'ultimate'
              ? `boss_${element}_ultimate`
              : rank === 'signature'
                ? `boss_${element}_signature`
                : `${element}_t2`;
          const primarySrc =
            rank === 'ultimate' || rank === 'signature'
              ? getBossVfxSheetSrc(element, rank)
              : getSpellVfxSheetSrc(element, 2);
          const fallbackKey = `${element}_t2`;
          const primaryImg = acquireVfxSheet(primaryKey, primarySrc);
          const fallbackImg =
            primaryKey === fallbackKey
              ? primaryImg
              : acquireVfxSheet(fallbackKey, getSpellVfxSheetSrc(element, 2));
          const impactStart = performance.now();
          const tickImpact = (now: number) => {
            const elapsed = now - impactStart;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            if (document.hidden || elapsed >= totalImpactMs) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              bossImpactRafRef.current = 0;
              return;
            }
            const img =
              primaryImg && primaryImg.complete && primaryImg.naturalWidth > 0
                ? primaryImg
                : fallbackImg;
            if (img && img.complete && img.naturalWidth > 0) {
              const cellW = img.naturalWidth / SHEET_COLS;
              const cellH = img.naturalHeight / SHEET_ROWS;
              const prog = Math.max(0, Math.min(0.9999, elapsed / totalImpactMs));
              const exactF = prog * 23.99;
              const f0 = Math.min(23, Math.floor(exactF));
              const f1 = Math.min(23, f0 + 1);
              const frac = exactF - f0;
              const smoothFrac = frac * frac * (3 - 2 * frac);
              const dynScale = 0.88 + 0.16 * Math.sin(Math.min(1, prog * 1.25) * Math.PI);
              const fadeOut = prog > 0.82 ? Math.max(0, (1 - prog) / 0.18) : 1;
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
              ctx.drawImage(img, c0 * cellW, r0 * cellH, cellW, cellH, dx, dy, dw, dh);
              if (f1 !== f0 && smoothFrac > 0.01) {
                const c1 = f1 % SHEET_COLS;
                const r1 = Math.floor(f1 / SHEET_COLS);
                ctx.globalAlpha = smoothFrac * fadeOut;
                ctx.drawImage(img, c1 * cellW, r1 * cellH, cellW, cellH, dx, dy, dw, dh);
              }
              const glowAlpha = Math.sin(prog * Math.PI) * (rank === 'ultimate' ? 0.3 : 0.2) * fadeOut;
              if (glowAlpha > 0.02) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = glowAlpha;
                ctx.drawImage(img, c0 * cellW, r0 * cellH, cellW, cellH, dx, dy, dw, dh);
              }
            }
            bossImpactRafRef.current = window.requestAnimationFrame(tickImpact);
          };
          bossImpactRafRef.current = window.requestAnimationFrame(tickImpact);
        }, impactDelayMs)
      );

      if (rank === 'signature' || rank === 'ultimate') {
        soundEngine.playBossUltimateSfx(element, rank, isAstral);
      }

      const nextId = vfxIdRef.current;
      vfxIdRef.current += 1;
      setBossVfxState({
        key: nextKey,
        vfx: {
          id: nextId,
          element,
          caster: 'enemy',
          target: 'hero',
          style: 'enemy_bolt',
          bossMonsterId: targetBoss.id,
          bossPattern: targetBoss.bossPattern,
          bossSkillRank: rank,
          isAstralBarrierUnleash: rank === 'ultimate' && isAstral,
          spellTier: rank === 'ultimate' ? 3 : rank === 'signature' ? 2 : 1,
          spellName: spec.title,
          createdAt: Date.now(),
        },
      });
    },
    [clearTimers]
  );

  const fireStrikerShowcase = useCallback(
    (cm: ClassmateData) => {
      clearTimers();
      setStrikerTargetHit(false);
      setStrikerCalloutVisible(true);
      soundEngine.playStrikerAssist(cm.element);

      // 60fps cameo dash-in for cm.actionSprite (112x112 crisp cutout)
      const dashDuration = 820;
      const dashStart = performance.now();
      const tickDash = (now: number) => {
        const el = strikerSpriteRef.current;
        if (!el) return;
        const p = Math.min(1, (now - dashStart) / dashDuration);
        let tx = 0;
        let sc = 1;
        let op = 1;
        if (p < 0.22) {
          const u = p / 0.22;
          const ease = 1 - Math.pow(1 - u, 3);
          tx = -42 + 48 * ease;
          sc = 0.86 + 0.2 * ease;
          op = ease;
        } else if (p < 0.72) {
          const u = (p - 0.22) / 0.5;
          tx = 6 - 6 * Math.sin(u * Math.PI * 0.5);
          sc = 1.06 - 0.06 * u;
          op = 1;
        } else {
          const u = (p - 0.72) / 0.28;
          tx = -10 * u;
          sc = 1 - 0.05 * u;
          op = Math.max(0.28, 1 - 0.65 * u);
        }
        el.style.transform = `translateX(${tx.toFixed(2)}px) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        if (p < 1) {
          strikerDashRafRef.current = window.requestAnimationFrame(tickDash);
        } else {
          strikerDashRafRef.current = 0;
        }
      };
      strikerDashRafRef.current = window.requestAnimationFrame(tickDash);

      // Emit strikerActiveVfx so BattleCanvasFx launches rightward STRIKER_PROJECTILE_SPRITES[cm.id]
      const nextId = vfxIdRef.current;
      vfxIdRef.current += 1;
      setStrikerVfxState({
        key: cm.id,
        vfx: {
          id: nextId,
          element: cm.element,
          caster: 'striker',
          target: 'enemy',
          style: 'pet_orb',
          strikerId: cm.id,
          spellTier: 3,
          spellName: cm.strikerSkill.name,
          createdAt: Date.now(),
        },
      });

      // Target hit recoil + 24-frame striker watercolor impact explosion at arrival (~240ms)
      const impactDelayMs = 240;
      const totalImpactMs = 780;
      timersRef.current.push(
        window.setTimeout(() => {
          setStrikerTargetHit(true);
          timersRef.current.push(
            window.setTimeout(() => setStrikerTargetHit(false), 280)
          );

          const canvas = strikerImpactCanvasRef.current;
          if (!canvas || document.hidden) return;
          const primaryImg = acquireVfxSheet(
            `striker_${cm.id}`,
            getStrikerVfxSheetSrc(cm.id)
          );
          const fallbackImg = acquireVfxSheet(
            `${cm.element}_t2`,
            getSpellVfxSheetSrc(cm.element, 2)
          );
          const impactStart = performance.now();
          const tickImpact = (now: number) => {
            const elapsed = now - impactStart;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            if (document.hidden || elapsed >= totalImpactMs) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              strikerImpactRafRef.current = 0;
              return;
            }
            const img =
              primaryImg && primaryImg.complete && primaryImg.naturalWidth > 0
                ? primaryImg
                : fallbackImg;
            if (img && img.complete && img.naturalWidth > 0) {
              const cellW = img.naturalWidth / SHEET_COLS;
              const cellH = img.naturalHeight / SHEET_ROWS;
              const prog = Math.max(0, Math.min(0.9999, elapsed / totalImpactMs));
              const exactF = prog * 23.99;
              const f0 = Math.min(23, Math.floor(exactF));
              const f1 = Math.min(23, f0 + 1);
              const frac = exactF - f0;
              const smoothFrac = frac * frac * (3 - 2 * frac);
              const dynScale = 0.88 + 0.18 * Math.sin(Math.min(1, prog * 1.25) * Math.PI);
              const fadeOut = prog > 0.8 ? Math.max(0, (1 - prog) / 0.2) : 1;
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
              ctx.drawImage(img, c0 * cellW, r0 * cellH, cellW, cellH, dx, dy, dw, dh);
              if (f1 !== f0 && smoothFrac > 0.01) {
                const c1 = f1 % SHEET_COLS;
                const r1 = Math.floor(f1 / SHEET_COLS);
                ctx.globalAlpha = smoothFrac * fadeOut;
                ctx.drawImage(img, c1 * cellW, r1 * cellH, cellW, cellH, dx, dy, dw, dh);
              }
              const glowAlpha = Math.sin(prog * Math.PI) * 0.28 * fadeOut;
              if (glowAlpha > 0.02) {
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = glowAlpha;
                ctx.drawImage(img, c0 * cellW, r0 * cellH, cellW, cellH, dx, dy, dw, dh);
              }
            }
            strikerImpactRafRef.current = window.requestAnimationFrame(tickImpact);
          };
          strikerImpactRafRef.current = window.requestAnimationFrame(tickImpact);
        }, impactDelayMs)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          setStrikerCalloutVisible(false);
        }, 1450)
      );
    },
    [clearTimers]
  );

  useEffect(() => {
    if (!strikerClassmate) return undefined;
    const tid = window.setTimeout(() => {
      fireStrikerShowcase(strikerClassmate);
    }, 60);
    return () => {
      window.clearTimeout(tid);
      clearTimers();
    };
  }, [strikerClassmate, fireStrikerShowcase, clearTimers]);

  useEffect(() => {
    if (!spell) return undefined;
    const tid = window.setTimeout(() => {
      fireShowcase(spell, previewGrade, critCombo);
    }, 60);
    return () => {
      window.clearTimeout(tid);
      clearTimers();
    };
  }, [spell, previewGrade, critCombo, fireShowcase, clearTimers]);

  useEffect(() => {
    if (!boss) return undefined;
    const tid = window.setTimeout(() => {
      fireBossShowcase(boss, selectedRank, previewElement, isAstralBoss);
    }, 60);
    return () => {
      window.clearTimeout(tid);
      clearTimers();
    };
  }, [boss, selectedRank, previewElement, isAstralBoss, fireBossShowcase, clearTimers]);

  const profile = useMemo(() => {
    if (!spell) return null;
    return computeSpellGradeVisualProfile(
      spell.id,
      spell.tier ?? 1,
      previewGrade,
      spellLevel,
      bonusProjectiles
    );
  }, [spell, previewGrade, spellLevel, bonusProjectiles]);

  if (strikerClassmate) {
    const cm = strikerClassmate;
    const elem = ELEMENTS[cm.element];
    const heroPortrait = getHeroPortraitSrc(initialGrade, cm.element);
    const isGrad = initialGrade >= 4;
    const strikerChips = [
      { label: `${elem.emoji} ${elem.label}`, highlight: elem.softBg },
      { label: `쿨타임 ${cm.strikerSkill.cooldownHeroTurns}턴`, highlight: '#f3d286' },
      { label: `기본 위력 ${Math.round(cm.strikerSkill.basePower * 100)}%`, highlight: '#fce6dc' },
      { label: `${cm.strikerSkill.hits}연타 합동`, highlight: '#d8e8f8' },
    ];

    return (
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label={`${cm.name} 합동 오의 시연장`}
        onClick={onClose}
      >
        <div
          className="dialog-card"
          style={{ maxWidth: 420, padding: 14 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Striker Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <img
                src={isGrad ? cm.gradSprite : cm.sprite}
                alt={cm.name}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  border: `1.5px solid ${elem.borderColor}`,
                  background: elem.softBg,
                  objectFit: 'contain',
                  objectPosition: 'top center',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 15,
                      fontWeight: 700,
                      color: cm.accentColor,
                    }}
                  >
                    {cm.name}
                  </span>
                  <span className="grade-pill">🤝 동기 합동 오의 시연장</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    flexWrap: 'wrap',
                    fontSize: 11,
                    color: 'var(--ink-secondary)',
                    marginTop: 2,
                  }}
                >
                  <span
                    className="elem-pill"
                    style={{
                      background: elem.softBg,
                      color: elem.color,
                      borderColor: elem.borderColor,
                    }}
                  >
                    {elem.emoji} {elem.label}
                  </span>
                  <span style={{ fontWeight: 700 }}>{cm.strikerSkill.name}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 9px', fontSize: 11.5, flexShrink: 0 }}
              onClick={onClose}
            >
              닫기
            </button>
          </div>

          {/* 210px Live 60fps Classmate Striker Joint Attack Arena */}
          <div
            style={{
              position: 'relative',
              height: 210,
              borderRadius: 12,
              overflow: 'hidden',
              border: '2px solid var(--brass)',
              backgroundImage: "url('./assets/backgrounds/bg_starlight_observatory.webp')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              boxShadow: 'inset 0 0 24px rgba(12, 9, 22, 0.55)',
              marginBottom: 9,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(16, 12, 30, 0.24) 0%, rgba(16, 12, 30, 0.06) 58%, rgba(16, 12, 30, 0.44) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Striker Callout Pill */}
            {strikerCalloutVisible && (
              <div
                className="striker-callout-pill"
                style={{
                  position: 'absolute',
                  top: 30,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 9,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'rgba(28, 19, 14, 0.88)',
                  color: '#fff3c4',
                  fontSize: 11,
                  fontWeight: 800,
                  border: `1.5px solid ${elem.borderColor}`,
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.42)',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                {`🤝 ${cm.name} 합동 오의 · ${cm.strikerSkill.name}!`}
              </div>
            )}

            {/* Hero Unit (left) */}
            <img
              src={heroPortrait}
              alt={`주인공 ${initialGrade}학년`}
              style={{
                position: 'absolute',
                left: '6%',
                bottom: '16%',
                width: 78,
                height: 108,
                objectFit: 'contain',
                zIndex: 2,
                filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
                pointerEvents: 'none',
              }}
            />

            {/* Classmate Action Cutout (112x112 crisp dash-in cameo) */}
            <img
              ref={strikerSpriteRef}
              src={cm.actionSprite}
              alt={`${cm.name} 합동 오의`}
              style={{
                position: 'absolute',
                left: '14%',
                bottom: '15%',
                width: 112,
                height: 112,
                objectFit: 'contain',
                zIndex: 4,
                opacity: 0,
                transform: 'translateX(-42px) scale(0.86)',
                willChange: 'transform, opacity',
                filter: `drop-shadow(0 0 10px ${cm.accentColor}aa) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))`,
                pointerEvents: 'none',
              }}
            />

            {/* Target Dummy / Boss (right) */}
            <img
              src="./assets/monsters/boss_scarecrow_golem.webp"
              alt="연습용 허수아비 골렘"
              style={{
                position: 'absolute',
                right: '10%',
                bottom: '16%',
                width: 92,
                height: 116,
                objectFit: 'contain',
                zIndex: 3,
                filter: strikerTargetHit
                  ? 'brightness(1.38) drop-shadow(0 4px 10px rgba(255, 224, 130, 0.72))'
                  : 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
                transform: strikerTargetHit
                  ? 'translateX(6px) scale(0.95)'
                  : 'translateX(0) scale(1)',
                transition: 'transform 140ms ease-out, filter 160ms ease-out',
                pointerEvents: 'none',
              }}
            />

            {/* 24-Frame Watercolor Striker Impact Explosion over Target */}
            <canvas
              ref={strikerImpactCanvasRef}
              width={240}
              height={240}
              aria-hidden="true"
              style={{
                position: 'absolute',
                right: '2%',
                bottom: '4%',
                width: 156,
                height: 156,
                zIndex: 6,
                pointerEvents: 'none',
              }}
            />

            {/* Live 60fps Canvas VFX Layer (strikerActiveVfx drives rightward sprite projectile) */}
            <BattleCanvasFx
              zoneId="cherry_clock_promenade"
              activeVfx={null}
              strikerActiveVfx={strikerActiveVfx}
              battleSpeed={1}
            />

            <div
              style={{
                position: 'absolute',
                top: 7,
                left: 8,
                zIndex: 8,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(28, 19, 14, 0.74)',
                color: '#f8e6bd',
                fontSize: 10,
                fontWeight: 700,
                border: '1px solid rgba(224, 184, 98, 0.5)',
                pointerEvents: 'none',
              }}
            >
              합동 오의 · 실시간 60fps
            </div>
          </div>

          {/* Replay Control */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
              onClick={() => fireStrikerShowcase(cm)}
            >
              ⚡ 합동 오의 재시전
            </button>
          </div>

          {/* Skill Summary Box */}
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: cm.accentColor,
              background: elem.softBg,
              border: `1px solid ${elem.borderColor}`,
              borderRadius: 8,
              padding: '5px 9px',
              marginBottom: 8,
              textAlign: 'center',
            }}
          >
            {cm.strikerSkill.summary}
          </div>

          {/* Chips */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 5,
              marginBottom: 8,
            }}
          >
            {strikerChips.map((chip) => (
              <span
                key={chip.label}
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 999,
                  border: '1px solid #c29b50',
                  background: chip.highlight,
                  color: '#2b1c0e',
                }}
              >
                ✦ {chip.label}
              </span>
            ))}
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 11.5,
              color: 'var(--ink-secondary)',
              lineHeight: 1.45,
            }}
          >
            {isGrad ? cm.gradLore : cm.lore}
          </p>
        </div>
      </div>
    );
  }

  if (boss && bossSpec) {
    const elem = ELEMENTS[previewElement];
    const zone = ZONE_MAP[boss.zoneId];
    const arenaBg = zone?.background ?? './assets/backgrounds/bg_ancient_altar.webp';
    const heroPortrait = getHeroPortraitSrc(initialGrade, previewElement);
    const chargeHint = isAstralBoss
      ? '초월 결계 · Tier-5 오리진 파쇄'
      : '일반 차징 · ❄️빙결 캔슬';

    const bossChips: Array<{ label: string; active: boolean; highlight: string }> = [
      { label: `패턴: ${bossSpec.title}`, active: true, highlight: '#f3d286' },
      { label: `광선 ${bossSpec.beamCount}`, active: bossSpec.beamCount > 0, highlight: '#fce6dc' },
      { label: `투사체 ${bossSpec.projectileCount}`, active: bossSpec.projectileCount > 0, highlight: '#d8e8f8' },
      { label: `기둥 ${bossSpec.spireCount}`, active: bossSpec.spireCount > 0, highlight: '#e3f1df' },
      { label: `충격링 ${bossSpec.ringCount}`, active: bossSpec.ringCount > 0, highlight: '#f5e2c6' },
    ];
    if (bossSpec.hasEclipseCorona) {
      bossChips.push({
        label: '개기일식 코로나',
        active: true,
        highlight: '#ebd9fa',
      });
    }

    return (
      <div
        className="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label={`${boss.name} 고유 패턴 시연장`}
        onClick={onClose}
      >
        <div
          className="dialog-card"
          style={{ maxWidth: 420, padding: 14 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Boss Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <img
                src={boss.sprite}
                alt={boss.name}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  border: `1.5px solid ${elem.borderColor}`,
                  background: elem.softBg,
                  objectFit: 'contain',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 15,
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {boss.name}
                  </span>
                  <span className="grade-pill">👹 보스 고유 패턴 시연장</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    flexWrap: 'wrap',
                    fontSize: 11,
                    color: 'var(--ink-secondary)',
                    marginTop: 2,
                  }}
                >
                  <span
                    className="elem-pill"
                    style={{
                      background: elem.softBg,
                      color: elem.color,
                      borderColor: elem.borderColor,
                    }}
                  >
                    {elem.emoji} {elem.label}
                  </span>
                  {boss.bossTitle && <span>{boss.bossTitle}</span>}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 9px', fontSize: 11.5, flexShrink: 0 }}
              onClick={onClose}
            >
              닫기
            </button>
          </div>

          {/* 3-Rank Pattern Tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 5,
              marginBottom: 8,
            }}
          >
            {BOSS_RANK_TABS.map((tab) => {
              const active = selectedRank === tab.rank;
              return (
                <button
                  key={tab.rank}
                  type="button"
                  onClick={() => setBossRankOverride({ key: bossKey, rank: tab.rank })}
                  style={{
                    padding: '6px 4px',
                    fontSize: 10.5,
                    fontWeight: active ? 700 : 600,
                    borderRadius: 9,
                    border: active ? '1.5px solid #c9973b' : '1px solid #cbb796',
                    background: active
                      ? 'linear-gradient(180deg, #f3d792 0%, #d4a64a 100%)'
                      : '#f4ecdc',
                    color: active ? '#281809' : '#5f4d38',
                    cursor: 'pointer',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Element-Shifting Boss Selector Pills */}
          {isElementShiftingBoss && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 5,
                marginBottom: 8,
              }}
            >
              {ELEMENT_ORDER.map((el) => {
                const elMeta = ELEMENTS[el];
                const active = previewElement === el;
                return (
                  <button
                    key={el}
                    type="button"
                    aria-label={`${elMeta.label} 원소 전환`}
                    onClick={() => setBossElemOverride({ key: bossKey, element: el })}
                    style={{
                      padding: '4px 6px',
                      fontSize: 10.5,
                      fontWeight: active ? 700 : 600,
                      borderRadius: 999,
                      border: active
                        ? `1.5px solid ${elMeta.borderColor}`
                        : '1px solid #cbb796',
                      background: active ? elMeta.softBg : '#f7f1e5',
                      color: active ? elMeta.color : '#685742',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {elMeta.emoji} {elMeta.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* 210px Live 60fps Mini Boss Arena */}
          <div
            style={{
              position: 'relative',
              height: 210,
              borderRadius: 12,
              overflow: 'hidden',
              border: '2px solid var(--brass)',
              backgroundImage: `url('${arenaBg}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              boxShadow: 'inset 0 0 24px rgba(12, 9, 22, 0.55)',
              marginBottom: 9,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(16, 12, 30, 0.28) 0%, rgba(16, 12, 30, 0.08) 58%, rgba(16, 12, 30, 0.46) 100%)',
                pointerEvents: 'none',
              }}
            />

            {/* Hero Target (left) */}
            <img
              src={heroPortrait}
              alt={`주인공 ${initialGrade}학년`}
              style={{
                position: 'absolute',
                left: '11%',
                bottom: '16%',
                width: 82,
                height: 112,
                objectFit: 'contain',
                zIndex: 3,
                filter: heroHitPulse
                  ? 'brightness(1.32) drop-shadow(0 4px 10px rgba(255, 180, 118, 0.72))'
                  : 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
                transform: heroHitPulse
                  ? 'translateX(-7px) scale(0.96)'
                  : 'translateX(0) scale(1)',
                transition: 'transform 140ms ease-out, filter 160ms ease-out',
                pointerEvents: 'none',
              }}
            />

            {/* 24-Frame Watercolor Boss Impact Explosion over Hero */}
            <canvas
              ref={bossImpactCanvasRef}
              width={240}
              height={240}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '2%',
                bottom: '4%',
                width: 150,
                height: 150,
                zIndex: 5,
                pointerEvents: 'none',
              }}
            />

            {/* Boss Sprite (right) — driven by 60fps 3-phase leftward lunge rAF */}
            <img
              ref={bossSpriteRef}
              src={boss.sprite}
              alt={boss.name}
              style={{
                position: 'absolute',
                right: '10%',
                bottom: '14%',
                width: 104,
                height: 124,
                objectFit: 'contain',
                zIndex: 3,
                willChange: 'transform',
                filter: castPulse
                  ? isAstralBoss
                    ? 'drop-shadow(0 0 12px rgba(186, 126, 255, 0.78)) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))'
                    : 'drop-shadow(0 0 10px rgba(255, 198, 108, 0.7)) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))'
                  : 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.48))',
                transform: 'translateX(0px) scale(1)',
                transition: 'filter 160ms ease-out',
                pointerEvents: 'none',
              }}
            />

            {/* Live 60fps Canvas VFX Layer (enemyActiveVfx drives boss projectiles cleanly) */}
            <BattleCanvasFx
              zoneId={boss.zoneId}
              activeVfx={null}
              enemyActiveVfx={bossActiveVfx}
              enemyCharging={enemyCharging}
              battleSpeed={1}
            />

            {/* Stage Corner Badge */}
            <div
              style={{
                position: 'absolute',
                top: 7,
                left: 8,
                zIndex: 8,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(28, 19, 14, 0.74)',
                color: '#f8e6bd',
                fontSize: 10,
                fontWeight: 700,
                border: '1px solid rgba(224, 184, 98, 0.5)',
                pointerEvents: 'none',
              }}
            >
              {zone?.name ?? '고대 제단'} · 실시간 60fps
            </div>

            {chargeAuraOn && (
              <div
                style={{
                  position: 'absolute',
                  top: 7,
                  right: 8,
                  zIndex: 8,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: isAstralBoss
                    ? 'rgba(72, 28, 118, 0.88)'
                    : 'rgba(130, 44, 24, 0.86)',
                  color: '#fff1bf',
                  fontSize: 9.5,
                  fontWeight: 700,
                  border: isAstralBoss
                    ? '1px solid rgba(214, 168, 255, 0.78)'
                    : '1px solid rgba(255, 206, 102, 0.72)',
                  pointerEvents: 'none',
                }}
              >
                {chargeHint}
              </div>
            )}
          </div>

          {/* Boss Playback Controls */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 0.9, padding: '8px 10px', fontSize: 12 }}
              onClick={() =>
                fireBossShowcase(boss, selectedRank, previewElement, isAstralBoss)
              }
            >
              ⚡ 재시전
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{
                flex: 1.55,
                padding: '8px 10px',
                fontSize: 11,
                fontWeight: 700,
                borderColor: chargeAuraOn
                  ? isAstralBoss
                    ? '#8a52c4'
                    : '#c86030'
                  : undefined,
                background: chargeAuraOn
                  ? isAstralBoss
                    ? '#f1e4fc'
                    : '#fce6dc'
                  : undefined,
                color: chargeAuraOn
                  ? isAstralBoss
                    ? '#4b1f78'
                    : '#7e2514'
                  : undefined,
              }}
              onClick={() =>
                setChargeAuraOverride({ key: bossKey, on: !chargeAuraOn })
              }
            >
              🌀 차징 기 모으기 오라 {chargeAuraOn ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Charging Mechanic Hint */}
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: isAstralBoss ? '#5b2b8e' : '#7a3b1f',
              background: isAstralBoss ? '#f4ebfc' : '#fbf0e4',
              border: isAstralBoss ? '1px solid #c9a7e8' : '1px solid #dfc19d',
              borderRadius: 8,
              padding: '4px 8px',
              marginBottom: 8,
              textAlign: 'center',
            }}
          >
            {chargeHint}
            {isElementShiftingBoss ? ' · 원소 전환 가능' : ''}
          </div>

          {/* Boss Visual Spec Chips */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 5,
              marginBottom: 8,
            }}
          >
            {bossChips.map((chip) => (
              <span
                key={chip.label}
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 999,
                  border: chip.active ? '1px solid #c29b50' : '1px solid #cfc4b2',
                  background: chip.active ? chip.highlight : '#ece6dc',
                  color: chip.active ? '#2b1c0e' : '#8b7e6d',
                  opacity: chip.active ? 1 : 0.65,
                }}
              >
                {chip.active ? '✦ ' : ''}
                {chip.label}
              </span>
            ))}
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 11.5,
              color: 'var(--ink-secondary)',
              lineHeight: 1.45,
            }}
          >
            {boss.lore}
          </p>
        </div>
      </div>
    );
  }

  if (!spell || !profile) {
    return null;
  }

  const elem = ELEMENTS[spell.element];
  const tier = spell.tier ?? 1;
  const isSupport =
    spell.kind === 'heal' || spell.kind === 'shield' || spell.kind === 'buff';

  const statusChips: Array<{ label: string; active: boolean; highlight: string }> = [
    { label: `마법진 ${profile.sigilRings}중`, active: true, highlight: '#f3d286' },
    { label: `투사체 ${profile.projectileCount}발`, active: profile.projectileCount > 0, highlight: '#d8e8f8' },
    { label: `기둥/파동 ${profile.beamOrSpireCount}`, active: profile.beamOrSpireCount > 0, highlight: '#e3f1df' },
    { label: `파티클 ${profile.particleBudget}`, active: true, highlight: '#f5e2c6' },
    { label: '림라이트', active: profile.hasRimGlow, highlight: elem.softBg },
    { label: '성광 날개', active: profile.hasArchmageWings, highlight: '#fcedbe' },
    { label: '룬 크레이터', active: profile.hasGroundCrater, highlight: '#f3d6c8' },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${spell.name} 연출 미리보기`}
      onClick={onClose}
    >
      <div
        className="dialog-card"
        style={{ maxWidth: 420, padding: 14 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
            <img
              src={spell.icon}
              alt={spell.name}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                border: `1.5px solid ${elem.borderColor}`,
                background: elem.softBg,
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 15,
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {spell.name}
                </span>
                <span className="grade-pill">Tier-{tier}</span>
                <span
                  className="elem-pill"
                  style={{
                    background: elem.softBg,
                    color: elem.color,
                    borderColor: elem.borderColor,
                  }}
                >
                  {elem.emoji} {elem.label}
                </span>
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--ink-secondary)',
                  marginTop: 2,
                }}
              >
                Lv.{spellLevel}
                {bonusProjectiles > 0 ? ` · 추가 투사체 +${bonusProjectiles}` : ''}
                {hasMeteorKeystone ? ' · 성좌 운석 각인' : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '5px 9px', fontSize: 11.5, flexShrink: 0 }}
            onClick={onClose}
          >
            닫기
          </button>
        </div>

        {/* 4-Grade Switcher Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 5,
            marginBottom: 9,
          }}
        >
          {GRADE_TABS.map((tab) => {
            const active = previewGrade === tab.grade;
            return (
              <button
                key={tab.grade}
                type="button"
                onClick={() => setGradeOverride({ key: gradeKey, grade: tab.grade })}
                style={{
                  padding: '6px 4px',
                  fontSize: 10.5,
                  fontWeight: active ? 700 : 600,
                  borderRadius: 9,
                  border: active ? '1.5px solid #c9973b' : '1px solid #cbb796',
                  background: active
                    ? 'linear-gradient(180deg, #f3d792 0%, #d4a64a 100%)'
                    : '#f4ecdc',
                  color: active ? '#281809' : '#5f4d38',
                  cursor: 'pointer',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 210px Live 60fps Mini Preview Stage */}
        <div
          style={{
            position: 'relative',
            height: 210,
            borderRadius: 12,
            overflow: 'hidden',
            border: '2px solid var(--brass)',
            backgroundImage: "url('./assets/backgrounds/bg_starlight_observatory.webp')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: 'inset 0 0 24px rgba(12, 9, 22, 0.55)',
            marginBottom: 9,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(16, 12, 30, 0.24) 0%, rgba(16, 12, 30, 0.06) 60%, rgba(16, 12, 30, 0.42) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Hero Unit (live 60fps 24f cast sheet aligned to mini-stage staff crystal) */}
          <HeroShowcaseSprite24f
            grade={previewGrade}
            element={spell.element}
            castTriggerId={heroCastTriggerId}
            alt={`주인공 ${previewGrade}학년`}
          />

          {/* Target Dummy */}
          <img
            src="./assets/monsters/boss_scarecrow_golem.webp"
            alt="연습용 허수아비 골렘"
            style={{
              position: 'absolute',
              right: '11%',
              bottom: '16%',
              width: 90,
              height: 114,
              objectFit: 'contain',
              zIndex: 3,
              filter:
                dummyHitPulse && !isSupport
                  ? 'brightness(1.38) drop-shadow(0 4px 8px rgba(255, 224, 130, 0.65))'
                  : 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
              transform:
                dummyHitPulse && !isSupport ? 'translateX(3px) scale(0.97)' : 'translateX(0) scale(1)',
              transition: 'transform 140ms ease-out, filter 160ms ease-out',
              pointerEvents: 'none',
            }}
          />

          {/* Live 60fps Canvas VFX Layer */}
          <BattleCanvasFx
            zoneId="starlight_observatory"
            activeVfx={activeVfx}
            originSequence={originSequence}
            battleSpeed={1}
          />

          {/* Subtle corner stage tag */}
          <div
            style={{
              position: 'absolute',
              top: 7,
              left: 8,
              zIndex: 8,
              padding: '2px 8px',
              borderRadius: 999,
              background: 'rgba(28, 19, 14, 0.72)',
              color: '#f8e6bd',
              fontSize: 10,
              fontWeight: 700,
              border: '1px solid rgba(224, 184, 98, 0.5)',
              pointerEvents: 'none',
            }}
          >
            별빛 천문대 · 실시간 60fps
          </div>
          {critCombo && (
            <div
              style={{
                position: 'absolute',
                top: 7,
                right: 8,
                zIndex: 8,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(130, 44, 24, 0.85)',
                color: '#fff1bf',
                fontSize: 10,
                fontWeight: 700,
                border: '1px solid rgba(255, 206, 102, 0.7)',
                pointerEvents: 'none',
              }}
            >
              치명타 · 증폭 ON
            </div>
          )}
        </div>

        {/* Playback Controls */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          <button
            type="button"
            className="btn-primary"
            style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
            onClick={() => fireShowcase(spell, previewGrade, critCombo)}
          >
            ⚡ 재시전
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{
              flex: 1.35,
              padding: '8px 10px',
              fontSize: 11.5,
              fontWeight: 700,
              borderColor: critCombo ? '#c86030' : undefined,
              background: critCombo ? '#fce6dc' : undefined,
              color: critCombo ? '#7e2514' : undefined,
            }}
            onClick={() => setCritCombo((prev) => !prev)}
          >
            💥 치명타 &amp; 원소연쇄 {critCombo ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Crisp Visual Profile Summary Badges */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 5,
            marginBottom: 8,
          }}
        >
          {statusChips.map((chip) => (
            <span
              key={chip.label}
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                border: chip.active ? '1px solid #c29b50' : '1px solid #cfc4b2',
                background: chip.active ? chip.highlight : '#ece6dc',
                color: chip.active ? '#2b1c0e' : '#8b7e6d',
                opacity: chip.active ? 1 : 0.65,
              }}
            >
              {chip.active ? '✦ ' : ''}
              {chip.label}
            </span>
          ))}
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 11.5,
            color: 'var(--ink-secondary)',
            lineHeight: 1.45,
          }}
        >
          {spell.description}
        </p>
      </div>
    </div>
  );
};

export default SpellShowcaseModal;
