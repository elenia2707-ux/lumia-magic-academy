import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEMENTS } from '../data/elements';
import { SPELL_MAP } from '../data/spells';
import { getHeroPortraitSrc } from '../engine/assets';
import type {
  BattleVfx,
  BattleVfxStyle,
  OriginSequenceState,
  SpellData,
} from '../types/game';
import { BattleCanvasFx, computeSpellGradeVisualProfile } from './BattleCanvasFx';

export interface SpellShowcaseModalProps {
  spellId: string | null;
  initialGrade: 1 | 2 | 3 | 4;
  spellLevel: number;
  bonusProjectiles?: number;
  hasMeteorKeystone?: boolean;
  onClose: () => void;
}

const GRADE_TABS: Array<{ grade: 1 | 2 | 3 | 4; label: string }> = [
  { grade: 1, label: '1학년 견습' },
  { grade: 2, label: '2학년 상급' },
  { grade: 3, label: '3학년 수석' },
  { grade: 4, label: '👑 졸업 대마도사' },
];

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
  spellId,
  initialGrade,
  spellLevel,
  bonusProjectiles = 0,
  hasMeteorKeystone = false,
  onClose,
}) => {
  const spell = spellId ? SPELL_MAP[spellId] ?? null : null;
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
  const [castPulse, setCastPulse] = useState<boolean>(false);
  const vfxIdRef = useRef<number>(1);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const tid of timersRef.current) {
      window.clearTimeout(tid);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!spell) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [spell, onClose]);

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
      timersRef.current.push(
        window.setTimeout(() => {
          setCastPulse(false);
        }, 340)
      );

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

  if (!spell || !profile) {
    return null;
  }

  const elem = ELEMENTS[spell.element];
  const heroPortrait = getHeroPortraitSrc(previewGrade, spell.element);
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

          {/* Hero Unit */}
          <img
            src={heroPortrait}
            alt={`주인공 ${previewGrade}학년`}
            style={{
              position: 'absolute',
              left: '11%',
              bottom: '16%',
              width: 82,
              height: 112,
              objectFit: 'contain',
              zIndex: 3,
              filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
              transform: castPulse ? 'translateX(4px) scale(1.04)' : 'translateX(0) scale(1)',
              transition: 'transform 160ms ease-out',
              pointerEvents: 'none',
            }}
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
                castPulse && !isSupport
                  ? 'brightness(1.38) drop-shadow(0 4px 8px rgba(255, 224, 130, 0.65))'
                  : 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.45))',
              transform:
                castPulse && !isSupport ? 'translateX(3px) scale(0.97)' : 'translateX(0) scale(1)',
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
