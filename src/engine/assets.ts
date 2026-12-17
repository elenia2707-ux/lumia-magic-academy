import type { ElementType } from '../types/game';

/**
 * Centralized hero & VFX asset path resolver.
 * Keeps Grade 1 / Grade 2 uniforms, portraits, and Tier-1 / Tier-2 24f VFX single-sourced.
 */
export function getHeroPortraitSrc(
  skinGrade: 1 | 2,
  element: ElementType | null | undefined
): string {
  const el: ElementType = element ?? 'ice';
  if (skinGrade >= 2) {
    return `./assets/hero/hero_grade2_${el}.webp`;
  }
  return `./assets/hero/hero_grade1_${el}.webp`;
}

export function getHeroCastSheetSrc(
  skinGrade: 1 | 2,
  element: ElementType | null | undefined
): string {
  const el: ElementType = element ?? 'ice';
  if (skinGrade >= 2) {
    return `./assets/hero/hero_cast_g2_24f_${el}.webp`;
  }
  return `./assets/hero/hero_cast_24f_${el}.webp`;
}

export function getSpellVfxSheetSrc(
  element: ElementType,
  tier: number = 1
): string {
  if (tier >= 2) {
    return `./assets/vfx/vfx_${element}_t2_24f_sheet.webp`;
  }
  return `./assets/vfx/vfx_${element}_24f_sheet.webp`;
}

export function getActorSheetSrc(spritePath: string): string {
  return spritePath.replace('.webp', '_24f_sheet.webp');
}
