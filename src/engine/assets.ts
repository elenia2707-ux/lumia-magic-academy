import type { ElementType, HeroSkinGrade } from '../types/game';

/**
 * Centralized hero & VFX asset path resolver.
 * Supports Grade 1 (14yo Freshman) / Grade 2 (16yo Senior) / Grade 3 (18yo Honors) /
 * Grade 4 (20yo Graduate Archmage Expedition Regalia) portraits, 24f cast sheets, and artbooks.
 */
export function getHeroPortraitSrc(
  skinGrade: HeroSkinGrade,
  element: ElementType | null | undefined
): string {
  const el: ElementType = element ?? 'ice';
  if (skinGrade >= 4) {
    return `./assets/hero/hero_grade4_${el}.webp`;
  }
  if (skinGrade === 3) {
    return `./assets/hero/hero_grade3_${el}.webp`;
  }
  if (skinGrade === 2) {
    return `./assets/hero/hero_grade2_${el}.webp`;
  }
  return `./assets/hero/hero_grade1_${el}.webp`;
}

export function getHeroCastSheetSrc(
  skinGrade: HeroSkinGrade,
  element: ElementType | null | undefined
): string {
  const el: ElementType = element ?? 'ice';
  if (skinGrade >= 4) {
    return `./assets/hero/hero_cast_g4_24f_${el}.webp`;
  }
  if (skinGrade === 3) {
    return `./assets/hero/hero_cast_g3_24f_${el}.webp`;
  }
  if (skinGrade === 2) {
    return `./assets/hero/hero_cast_g2_24f_${el}.webp`;
  }
  return `./assets/hero/hero_cast_24f_${el}.webp`;
}

export function getSpellVfxSheetSrc(
  element: ElementType,
  tier: number = 1
): string {
  if (tier >= 5) {
    return `./assets/vfx/vfx_${element}_origin_24f_sheet.webp`;
  }
  if (tier === 4) {
    return `./assets/vfx/vfx_${element}_t4_24f_sheet.webp`;
  }
  if (tier === 3) {
    return `./assets/vfx/vfx_${element}_t3_24f_sheet.webp`;
  }
  if (tier === 2) {
    return `./assets/vfx/vfx_${element}_t2_24f_sheet.webp`;
  }
  return `./assets/vfx/vfx_${element}_24f_sheet.webp`;
}

export function getOriginDomainBgSrc(element: ElementType): string {
  return `./assets/backgrounds/origin_domain_${element}.webp`;
}

export function getActorSheetSrc(spritePath: string): string {
  return spritePath.replace('.webp', '_24f_sheet.webp');
}

export function getHeroArtbookSrc(skinGrade: HeroSkinGrade): string {
  if (skinGrade >= 4) {
    return './assets/artbook/hero_grade4.webp';
  }
  if (skinGrade === 3) {
    return './assets/artbook/hero_grade3.webp';
  }
  if (skinGrade === 2) {
    return './assets/artbook/hero_grade2.webp';
  }
  return './assets/artbook/hero_grade1.webp';
}
