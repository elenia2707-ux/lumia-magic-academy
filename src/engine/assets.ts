import type { BossProjectileSpriteId, ClassmateId, ElementType, HeroSkinGrade } from '../types/game';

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

export function getBossVfxSheetSrc(
  element: ElementType,
  rank: 'signature' | 'ultimate'
): string {
  return `./assets/vfx/vfx_boss_${element}_${rank === 'ultimate' ? 'ult' : 'sig'}_24f_sheet.webp`;
}

export function getHeroAegisVfxSheetSrc(): string {
  return './assets/vfx/vfx_hero_aegis_ward_24f_sheet.webp';
}

export function getStrikerVfxSheetSrc(id: ClassmateId): string {
  return `./assets/vfx/vfx_striker_${id}_24f_sheet.webp`;
}

export const STRIKER_PROJECTILE_SPRITES: Record<ClassmateId, string> = {
  leon: './assets/vfx/proj_striker_leon.webp',
  yuna: './assets/vfx/proj_striker_yuna.webp',
  toby: './assets/vfx/proj_striker_toby.webp',
  fina: './assets/vfx/proj_striker_fina.webp',
};

export function getStrikerProjectileSpriteSrc(id: ClassmateId): string {
  return STRIKER_PROJECTILE_SPRITES[id];
}

export const PET_PROJECTILE_SPRITES: Record<ElementType, string> = {
  fire: './assets/vfx/proj_pet_fire.webp',
  ice: './assets/vfx/proj_pet_ice.webp',
  earth: './assets/vfx/proj_pet_earth.webp',
  lightning: './assets/vfx/proj_pet_lightning.webp',
};

export function getPetProjectileSpriteSrc(el: ElementType): string {
  return PET_PROJECTILE_SPRITES[el];
}

export const BOSS_PROJECTILE_SPRITES: Record<BossProjectileSpriteId, string> = {
  crimson_claw: './assets/vfx/proj_boss_crimson_claw.webp',
  frost_lance: './assets/vfx/proj_boss_frost_lance.webp',
  thorn_scythe: './assets/vfx/proj_boss_thorn_scythe.webp',
  thunder_spear: './assets/vfx/proj_boss_thunder_spear.webp',
  mirror_prism: './assets/vfx/proj_boss_mirror_prism.webp',
  clockwork_rose: './assets/vfx/proj_boss_clockwork_rose.webp',
  abyss_eclipse: './assets/vfx/proj_boss_abyss_eclipse.webp',
};

export function getBossProjectileSpriteSrc(id: BossProjectileSpriteId): string {
  return BOSS_PROJECTILE_SPRITES[id];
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
