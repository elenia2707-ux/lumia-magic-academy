import { ZONE_MAP, ZONES } from '../data/monsters';
import type { PlayerSaveState } from '../types/game';

export const MAX_HERO_LEVEL = 100;

/**
 * 해당 사냥터 및 그보다 order가 높거나 같은 모든 상위 사냥터의 누적 처치 수 합산
 * (자동 이동 이후 하위 사냥터로 역행해야 하는 데드락을 근본 차단)
 */
export function getEffectiveZoneKills(
  save: Pick<PlayerSaveState, 'zoneKills'>,
  requiredZoneId: string
): number {
  const reqZone = ZONE_MAP[requiredZoneId];
  if (!reqZone) {
    return save.zoneKills[requiredZoneId] ?? 0;
  }
  let total = 0;
  for (const z of ZONES) {
    if (z.order >= reqZone.order) {
      total += save.zoneKills[z.id] ?? 0;
    }
  }
  return total;
}

/**
 * 학년별 권장 레벨 상한
 */
export function getGradeLevelCap(grade: number): number {
  return grade <= 1 ? 22 : grade === 2 ? 42 : grade === 3 ? 62 : MAX_HERO_LEVEL;
}

/**
 * 기존 과레벨 세이브를 손실 없이 보존하는 유효 레벨 상한
 */
export function getEffectiveLevelCap(
  save: Pick<PlayerSaveState, 'level' | 'grade'>
): number {
  return Math.max(save.level, getGradeLevelCap(save.grade));
}
