import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import {
  CARD_STAR_THRESHOLDS,
  computeMonsterCardBonuses,
  formatMonsterCardStat,
  getMonsterCardStarTier,
  MONSTER_CARD_MAP,
  MONSTER_CARDS,
} from '../data/monsterCards';
import { MONSTER_MAP, ZONE_MAP } from '../data/monsters';
import { isZoneUnlocked } from '../engine/progression';
import type { ElementType, MonsterCardData, MonsterCardSlot, PlayerSaveState } from '../types/game';

interface MonsterCardVaultSectionProps {
  save: PlayerSaveState;
  onEquipCard: (slot: MonsterCardSlot, monsterId: string | null) => void;
  onAutoEquipCards?: () => void;
  onSelectZone?: (zoneId: string) => void;
}

const SLOT_META: Array<{
  slot: MonsterCardSlot;
  emoji: string;
  label: string;
  socketTitle: string;
}> = [
  { slot: 'weapon', emoji: '🪄', label: '지팡이', socketTitle: '🪄 지팡이 카드' },
  { slot: 'armor', emoji: '🧥', label: '방어구', socketTitle: '🧥 방어구 카드' },
  { slot: 'accessory', emoji: '💍', label: '장신구', socketTitle: '💍 장신구 카드' },
];

const RARITY_STYLE: Record<
  MonsterCardData['rarity'],
  { label: string; badgeBg: string; badgeColor: string; border: string; bg: string }
> = {
  normal: {
    label: '일반',
    badgeBg: '#e8dcc3',
    badgeColor: '#5c493b',
    border: '#cbb793',
    bg: 'linear-gradient(180deg, #fdfaf2 0%, #f3ead6 100%)',
  },
  elite: {
    label: '정예',
    badgeBg: '#e6ddf4',
    badgeColor: '#4c327a',
    border: '#8f74ba',
    bg: 'linear-gradient(180deg, #fcf9ff 0%, #efe7f7 100%)',
  },
  boss: {
    label: '보스',
    badgeBg: '#f8e6b4',
    badgeColor: '#6d470e',
    border: '#c9963b',
    bg: 'linear-gradient(180deg, #fffaf0 0%, #f6e7c2 100%)',
  },
};

function renderStars(starTier: 0 | 1 | 2 | 3): string {
  if (starTier === 0) return '☆☆☆';
  return `${'★'.repeat(starTier)}${'☆'.repeat(3 - starTier)}`;
}

const CARD_ZONE_ORDER: Record<string, number> = Object.fromEntries(
  MONSTER_CARDS.map((card) => [
    card.monsterId,
    ZONE_MAP[MONSTER_MAP[card.monsterId]?.zoneId ?? '']?.order ?? 99,
  ])
);

export const MonsterCardVaultSection: React.FC<MonsterCardVaultSectionProps> = React.memo(
  ({ save, onEquipCard, onAutoEquipCards, onSelectZone }) => {
    const [slotFilter, setSlotFilter] = useState<'all' | MonsterCardSlot>('all');
    const [elementFilter, setElementFilter] = useState<'all' | ElementType>('all');
    const [regionFilter, setRegionFilter] = useState<
      'all' | 'academy' | 'abyss' | 'aetheria' | 'starsea' | 'tirnanog'
    >('all');
    const [ownedOnly, setOwnedOnly] = useState(false);

    const cardStateSlice = useMemo(
      () => ({
        ownedMonsterCards: save.ownedMonsterCards,
        equippedMonsterCards: save.equippedMonsterCards,
        monsterKills: save.monsterKills,
      }),
      [save.ownedMonsterCards, save.equippedMonsterCards, save.monsterKills]
    );

    const bonuses = useMemo(() => computeMonsterCardBonuses(cardStateSlice), [cardStateSlice]);

    const bonusChips = useMemo(() => {
      const chips: string[] = [];
      if (bonuses.matkPct > 0) chips.push(`마력 +${bonuses.matkPct}%`);
      if (bonuses.hpPct > 0) chips.push(`최대 HP +${bonuses.hpPct}%`);
      if (bonuses.defPct > 0) chips.push(`방어력 +${bonuses.defPct}%`);
      if (bonuses.spdFlat > 0) chips.push(`행동속도 +${bonuses.spdFlat}`);
      for (const el of ELEMENT_ORDER) {
        const val = bonuses.elemPct[el];
        if (val > 0) {
          chips.push(`${ELEMENTS[el].emoji} ${ELEMENTS[el].label} +${val}%`);
        }
      }
      if (bonuses.reactionPct > 0) chips.push(`원소 반응 +${bonuses.reactionPct}%`);
      if (bonuses.bossDmgPct > 0) chips.push(`보스 피해 +${bonuses.bossDmgPct}%`);
      if (bonuses.critRatePct > 0) chips.push(`치명타율 +${bonuses.critRatePct}%`);
      if (bonuses.critDmgPct > 0) chips.push(`치명타 피해 +${bonuses.critDmgPct}%`);
      if (bonuses.originChargePct > 0) chips.push(`오리진 충전 +${bonuses.originChargePct}%`);
      return chips;
    }, [bonuses]);

    const starTierMap = useMemo(() => {
      const map: Record<string, 0 | 1 | 2 | 3> = {};
      for (const card of MONSTER_CARDS) {
        map[card.monsterId] = getMonsterCardStarTier(cardStateSlice, card.monsterId);
      }
      return map;
    }, [cardStateSlice]);

    const unlockedCount = useMemo(
      () =>
        MONSTER_CARDS.reduce(
          (acc, card) => acc + ((starTierMap[card.monsterId] ?? 0) > 0 ? 1 : 0),
          0
        ),
      [starTierMap]
    );

    const filteredCards = useMemo(() => {
      const rarityRank: Record<MonsterCardData['rarity'], number> = {
        boss: 3,
        elite: 2,
        normal: 1,
      };
      return MONSTER_CARDS.filter((card) => {
        const mon = MONSTER_MAP[card.monsterId];
        if (!mon) return false;
        if (slotFilter !== 'all' && card.slot !== slotFilter) return false;
        if (elementFilter !== 'all' && mon.element !== elementFilter) return false;
        if (regionFilter === 'tirnanog' && !mon.zoneId.startsWith('tirnanog_')) return false;
        if (regionFilter === 'starsea' && !mon.zoneId.startsWith('starsea_')) return false;
        if (regionFilter === 'aetheria' && !mon.zoneId.startsWith('aetheria_')) return false;
        if (
          regionFilter === 'abyss' &&
          (mon.zoneId.startsWith('aetheria_') ||
            mon.zoneId.startsWith('starsea_') ||
            mon.zoneId.startsWith('tirnanog_') ||
            (ZONE_MAP[mon.zoneId]?.grade ?? 1) < 4)
        ) {
          return false;
        }
        if (
          regionFilter === 'academy' &&
          (mon.zoneId.startsWith('aetheria_') ||
            mon.zoneId.startsWith('starsea_') ||
            mon.zoneId.startsWith('tirnanog_') ||
            (ZONE_MAP[mon.zoneId]?.grade ?? 1) >= 4)
        ) {
          return false;
        }
        if (ownedOnly && (starTierMap[card.monsterId] ?? 0) === 0) return false;
        return true;
      }).sort((a, b) => {
        const aEquipped = cardStateSlice.equippedMonsterCards?.[a.slot] === a.monsterId ? 1 : 0;
        const bEquipped = cardStateSlice.equippedMonsterCards?.[b.slot] === b.monsterId ? 1 : 0;
        if (aEquipped !== bEquipped) return bEquipped - aEquipped;

        const aTier = starTierMap[a.monsterId] ?? 0;
        const bTier = starTierMap[b.monsterId] ?? 0;
        const aOwned = aTier > 0 ? 1 : 0;
        const bOwned = bTier > 0 ? 1 : 0;
        if (aOwned !== bOwned) return bOwned - aOwned;
        if (aTier !== bTier) return bTier - aTier;

        if (rarityRank[a.rarity] !== rarityRank[b.rarity]) {
          return rarityRank[b.rarity] - rarityRank[a.rarity];
        }
        const aOrder = CARD_ZONE_ORDER[a.monsterId] ?? 99;
        const bOrder = CARD_ZONE_ORDER[b.monsterId] ?? 99;
        return aOrder - bOrder;
      });
    }, [cardStateSlice.equippedMonsterCards, starTierMap, slotFilter, elementFilter, regionFilter, ownedOnly]);

    const cardFilterKey = `${slotFilter}:${elementFilter}:${regionFilter}:${ownedOnly ? 1 : 0}`;
    const [pageState, setPageState] = useState<{ key: string; limit: number }>({
      key: cardFilterKey,
      limit: 6,
    });
    const visibleLimit = pageState.key === cardFilterKey ? pageState.limit : 6;
    const visibleCards = useMemo(
      () => filteredCards.slice(0, visibleLimit),
      [filteredCards, visibleLimit]
    );
    const loadMoreCards = useCallback(() => {
      setPageState((prev) => ({
        key: cardFilterKey,
        limit: (prev.key === cardFilterKey ? prev.limit : 6) + 24,
      }));
    }, [cardFilterKey]);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const hasMoreCards = visibleLimit < filteredCards.length;

    useEffect(() => {
      if (!hasMoreCards) return;
      const el = sentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) {
            loadMoreCards();
          }
        },
        { root: rootEl, rootMargin: '60px 0px' }
      );
      observer.observe(el);
      const onScroll = () => {
        if (!rootEl || rootEl.scrollTop <= 4) return;
        const er = el.getBoundingClientRect(); const rr = rootEl.getBoundingClientRect(); if (er.bottom >= rr.top - 180 && er.top <= rr.bottom + 180) {
          loadMoreCards();
        }
      };
      rootEl?.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        observer.disconnect();
        rootEl?.removeEventListener('scroll', onScroll);
      };
    }, [hasMoreCards, visibleLimit, loadMoreCards]);

    return (
      <section className="section-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          className="section-heading"
          style={{ marginBottom: 0, flexWrap: 'wrap', gap: '6px 8px', alignItems: 'center' }}
        >
          <div>
            <h3 className="section-title">🃏 마물 카드 바인더</h3>
            <div className="section-sub">
              수집 {unlockedCount}/{MONSTER_CARDS.length}종 · 장착 {bonuses.equippedCount}/3 (도감 2단계 달성 시 1★ 확정)
            </div>
          </div>
          {onAutoEquipCards && unlockedCount > 0 && (
            <button
              type="button"
              className="btn-primary"
              style={{ fontSize: 10.5, padding: '5px 8px', whiteSpace: 'nowrap', flexShrink: 0 }}
              onClick={onAutoEquipCards}
            >
              ✨ 보유 카드 최적 3소켓 자동 장착
            </button>
          )}
        </div>

        {/* Top 3 Equipped Socket Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 6,
          }}
        >
          {SLOT_META.map(({ slot, socketTitle }) => {
            const equippedId = save.equippedMonsterCards?.[slot] ?? null;
            const equippedCard = equippedId ? MONSTER_CARD_MAP[equippedId] : null;
            const equippedMon = equippedId ? MONSTER_MAP[equippedId] : null;
            const starTier = equippedId ? getMonsterCardStarTier(save, equippedId) : 0;
            const isActiveFilter = slotFilter === slot;
            const hasValidCard = Boolean(equippedCard && equippedMon && starTier > 0);
            const rStyle = equippedCard ? RARITY_STYLE[equippedCard.rarity] : null;

            return (
              <div
                key={slot}
                role="button"
                tabIndex={0}
                onClick={() => setSlotFilter((prev) => (prev === slot ? 'all' : slot))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSlotFilter((prev) => (prev === slot ? 'all' : slot));
                  }
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 4,
                  padding: '7px 5px',
                  borderRadius: 10,
                  border: isActiveFilter
                    ? '1.5px solid #b58634'
                    : `1px solid ${rStyle ? rStyle.border : 'var(--parchment-border)'}`,
                  background: hasValidCard && rStyle ? rStyle.bg : 'var(--parchment-deep)',
                  boxShadow: isActiveFilter ? '0 0 0 2px rgba(201,150,59,0.22)' : undefined,
                  cursor: 'pointer',
                  minHeight: 122,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--ink-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {socketTitle}
                </div>

                {hasValidCard && equippedCard && equippedMon ? (
                  <>
                    <img
                      src={equippedMon.artbook ?? equippedMon.sprite}
                      alt={equippedCard.title}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        objectFit: 'cover',
                        border: `1px solid ${rStyle?.border ?? 'var(--parchment-border)'}`,
                        background: '#fffaf0',
                      }}
                    />
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                        lineHeight: 1.2,
                        width: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={equippedCard.title}
                    >
                      {equippedMon.name}
                    </div>
                    <div style={{ fontSize: 9.5, color: '#b87d1a', lineHeight: 1 }}>
                      {renderStars(starTier)} ({starTier}★)
                    </div>
                    <div
                      style={{
                        fontSize: 9.5,
                        fontWeight: 700,
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.2,
                      }}
                    >
                      {formatMonsterCardStat(equippedCard, starTier as 1 | 2 | 3)}
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEquipCard(slot, null);
                      }}
                      style={{
                        width: '100%',
                        padding: '3px 4px',
                        fontSize: 10,
                        borderRadius: 6,
                      }}
                    >
                      해제
                    </button>
                  </>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                      color: 'var(--ink-muted)',
                      fontSize: 10,
                    }}
                  >
                    <span style={{ fontSize: 20, opacity: 0.45 }}>＋</span>
                    <span>빈 슬롯</span>
                    <span style={{ fontSize: 9 }}>탭하여 필터</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Bonus Summary Chip Strip */}
        {bonuses.equippedCount > 0 && bonusChips.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 5,
              padding: '7px 8px',
              borderRadius: 9,
              border: '1px solid #d5b87b',
              background: 'linear-gradient(90deg, rgba(255,246,220,0.92), rgba(244,230,194,0.88))',
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: '#6b4714',
                marginRight: 2,
                alignSelf: 'center',
              }}
            >
              장착 효과
            </span>
            {bonusChips.map((chip) => (
              <span
                key={chip}
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#4a3110',
                  background: '#fffaf0',
                  border: '1px solid #d9bf82',
                  borderRadius: 999,
                  padding: '2px 7px',
                }}
              >
                {chip}
              </span>
            ))}
          </div>
        )}

        {/* Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`artbook-filter-pill${slotFilter === 'all' ? ' active' : ''}`}
              onClick={() => setSlotFilter('all')}
            >
              전체
            </button>
            {SLOT_META.map(({ slot, emoji, label }) => (
              <button
                key={slot}
                type="button"
                className={`artbook-filter-pill${slotFilter === slot ? ' active' : ''}`}
                onClick={() => setSlotFilter(slot)}
              >
                {emoji} {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(
              [
                ['all', '전 지역'],
                ['academy', '학원'],
                ['abyss', '심연·마계'],
                ['aetheria', '☁️ 에테리아'],
                ['starsea', '🌌 별바다'],
                ['tirnanog', '🧚 요정계'],
              ] as const
            ).map(([rKey, label]) => (
              <button
                key={rKey}
                type="button"
                className={`artbook-filter-pill${regionFilter === rKey ? ' active' : ''}`}
                onClick={() => setRegionFilter(rKey)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 4,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`artbook-filter-pill${elementFilter === 'all' ? ' active' : ''}`}
                onClick={() => setElementFilter('all')}
              >
                전체
              </button>
              {ELEMENT_ORDER.map((el) => (
                <button
                  key={el}
                  type="button"
                  className={`artbook-filter-pill${elementFilter === el ? ' active' : ''}`}
                  onClick={() => setElementFilter(el)}
                  aria-label={ELEMENTS[el].label}
                >
                  {ELEMENTS[el].emoji}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`btn-secondary${ownedOnly ? ' active' : ''}`}
              onClick={() => setOwnedOnly((prev) => !prev)}
              style={{ padding: '4px 8px', fontSize: 10.5, borderRadius: 999 }}
            >
              {ownedOnly ? '✓ 보유만' : '보유만'}
            </button>
          </div>
        </div>

        {/* Binder Grid */}
        {filteredCards.length === 0 ? (
          <div
            style={{
              padding: '20px 12px',
              textAlign: 'center',
              fontSize: 12,
              color: 'var(--ink-muted)',
              background: 'var(--parchment-deep)',
              borderRadius: 10,
              border: '1px dashed var(--parchment-border)',
            }}
          >
            조건에 맞는 마물 카드가 없습니다.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 8,
            }}
          >
            {visibleCards.map((card) => {
              const mon = MONSTER_MAP[card.monsterId];
              if (!mon) return null;

              const elemMeta = ELEMENTS[mon.element];
              const zoneName = ZONE_MAP[mon.zoneId]?.name ?? '미지의 구역';
              const copies = save.ownedMonsterCards?.[card.monsterId] ?? 0;
              const kills = save.monsterKills?.[card.monsterId] ?? 0;
              const starTier = starTierMap[card.monsterId] ?? 0;
              const isUnlocked = starTier > 0;
              const isPityGuaranteed = copies < 1 && starTier === 1;
              const isEquipped = save.equippedMonsterCards?.[card.slot] === card.monsterId;
              const slotInfo = SLOT_META.find((s) => s.slot === card.slot);
              const rStyle = RARITY_STYLE[card.rarity];
              const pityTarget = mon.isBoss ? 3 : 50;
              const displayTier: 1 | 2 | 3 = starTier !== 0 ? starTier : 1;

              const copyLabel =
                copies >= CARD_STAR_THRESHOLDS[2]
                  ? `보유 ${copies}장 (MAX)`
                  : copies >= CARD_STAR_THRESHOLDS[1]
                    ? `보유 ${copies}/${CARD_STAR_THRESHOLDS[2]}장`
                    : copies >= CARD_STAR_THRESHOLDS[0]
                      ? `보유 ${copies}/${CARD_STAR_THRESHOLDS[1]}장`
                      : `처치 ${kills}/${pityTarget}회`;

              return (
                <article
                  key={card.monsterId}
                  className={`monster-card-vault-item card-rarity-${card.rarity}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                    padding: 7,
                    borderRadius: 11,
                    border: isEquipped
                      ? '2px solid #b58634'
                      : `1.5px solid ${rStyle.border}`,
                    background: rStyle.bg,
                    opacity: isUnlocked ? 1 : 0.72,
                    boxShadow: isEquipped
                      ? '0 2px 8px rgba(181,134,52,0.28)'
                      : '0 1px 4px rgba(60,42,24,0.08)',
                    minWidth: 0,
                  }}
                >
                  {/* Thumbnail with badges */}
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '1 / 0.86',
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: '1px solid rgba(120,96,64,0.28)',
                      background: '#f8f0e0',
                    }}
                  >
                    <img
                      src={mon.sprite || mon.artbook}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        padding: 4,
                        opacity: isUnlocked ? 1 : 0.48,
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 4,
                        left: 4,
                        fontSize: 9.5,
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: 999,
                        background: rStyle.badgeBg,
                        color: rStyle.badgeColor,
                        border: `1px solid ${rStyle.border}`,
                      }}
                    >
                      {rStyle.label}
                    </span>
                    <span
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        fontSize: 10,
                        padding: '1px 5px',
                        borderRadius: 999,
                        background: 'rgba(255,250,240,0.9)',
                        border: '1px solid rgba(120,96,64,0.25)',
                      }}
                      title={`${elemMeta.label} · ${slotInfo?.label ?? ''}`}
                    >
                      {elemMeta.emoji} {slotInfo?.emoji}
                    </span>
                    {isEquipped && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 4,
                          right: 4,
                          fontSize: 9,
                          fontWeight: 700,
                          padding: '1px 5px',
                          borderRadius: 999,
                          background: '#34261e',
                          color: '#f9eccf',
                          border: '1px solid #c9a155',
                        }}
                      >
                        장착 중
                      </span>
                    )}
                  </div>

                  {/* Title & Stars */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={card.title}
                    >
                      {mon.name}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 4,
                        fontSize: 10,
                      }}
                    >
                      <span
                        style={{
                          color: isUnlocked ? '#b87d1a' : 'var(--ink-muted)',
                          fontWeight: 700,
                        }}
                      >
                        {isUnlocked ? `${renderStars(starTier)} ${starTier}★` : '미보유'}
                      </span>
                      <span style={{ fontSize: 9.5, color: 'var(--ink-muted)' }}>
                        {slotInfo?.label}
                      </span>
                    </div>
                  </div>

                  {/* Stat Badge */}
                  <div
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: isUnlocked ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                      background: 'rgba(255,252,244,0.82)',
                      border: '1px solid rgba(155,130,92,0.3)',
                      borderRadius: 6,
                      padding: '3px 5px',
                      textAlign: 'center',
                    }}
                  >
                    {formatMonsterCardStat(card, displayTier)}
                  </div>

                  {/* Drop Zone & Copy/Pity info */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                      fontSize: 9.5,
                      color: 'var(--ink-muted)',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={zoneName}
                    >
                      📍 {zoneName}
                    </div>
                    {isPityGuaranteed ? (
                      <div
                        style={{
                          alignSelf: 'flex-start',
                          fontSize: 9,
                          fontWeight: 700,
                          color: '#325d3a',
                          background: '#e3f1e2',
                          border: '1px solid #8ab589',
                          borderRadius: 999,
                          padding: '1px 6px',
                        }}
                      >
                        도감 2단계 확정
                      </div>
                    ) : (
                      <div>{copyLabel}</div>
                    )}
                  </div>

                  {/* Action button */}
                  {!isUnlocked &&
                  onSelectZone &&
                  ZONE_MAP[mon.zoneId] &&
                  isZoneUnlocked(save, mon.zoneId) ? (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onSelectZone(mon.zoneId)}
                      style={{
                        width: '100%',
                        padding: '5px 6px',
                        fontSize: 10.5,
                        marginTop: 'auto',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      🗺️ 출현 사냥터로 이동
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={isEquipped ? 'btn-secondary' : 'btn-primary'}
                      disabled={!isUnlocked && !isEquipped}
                      onClick={() =>
                        onEquipCard(card.slot, isEquipped ? null : card.monsterId)
                      }
                      style={{
                        width: '100%',
                        padding: '5px 8px',
                        fontSize: 11,
                        marginTop: 'auto',
                      }}
                    >
                      {isEquipped ? '해제' : isUnlocked ? '장착' : '미획득'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
        {hasMoreCards && (
          <div
            ref={sentinelRef}
            style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}
          >
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: 11.5, padding: '7px 14px' }}
              onClick={loadMoreCards}
            >
              더 보기 ({visibleLimit}/{filteredCards.length})
            </button>
          </div>
        )}
      </section>
    );
  }
);
