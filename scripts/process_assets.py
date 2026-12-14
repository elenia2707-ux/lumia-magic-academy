#!/usr/bin/env python3
"""
Lumia Magic Academy — Asset Processor
- Removes watercolor paper background from character/teacher/pet/monster sprites
  using edge-connected flood-fill + anti-aliased edge color decontamination.
- Optimizes 4:3 watercolor backgrounds to WebP.
- Precision-slices 4x4 RPG spell & item icon sheets into 32 individual WebP icons.
- Generates PWA app icons (apple-touch-icon.png, icon-192.png, icon-512.png).
"""

from collections import deque
from pathlib import Path
import sys
from PIL import Image, ImageDraw

SRC_DIR = Path(
    sys.argv[1]
    if len(sys.argv) > 1
    else "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9da98554-4c4f-4542-a00a-9e0d248d1caf/scratch/uploads"
)
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets"
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"

SPRITE_MAP = {
    # Hero
    "hero_grade1": ("hero", "hero_grade1.webp", 640, True),
    # Teachers
    "teacher_homeroom": ("teachers", "teacher_homeroom.webp", 640, True),
    "teacher_fire": ("teachers", "teacher_fire.webp", 640, True),
    "teacher_ice": ("teachers", "teacher_ice.webp", 640, False),  # Preserve white blouse/skirt
    "teacher_earth": ("teachers", "teacher_earth.webp", 640, True),
    "teacher_lightning": ("teachers", "teacher_lightning.webp", 640, True),
    "teacher_headmaster": ("teachers", "teacher_headmaster.webp", 640, True),
    "teacher_librarian": ("teachers", "teacher_librarian.webp", 640, True),
    # Grade 1 Pets
    "pet_fire_01": ("pets", "pet_fire_01.webp", 420, True),
    "pet_ice_01": ("pets", "pet_ice_01.webp", 420, False),  # Preserve snowy white fur
    "pet_earth_01": ("pets", "pet_earth_01.webp", 420, True),
    "pet_lightning_01": ("pets", "pet_lightning_01.webp", 420, True),
    # Grade 1 Monsters & Bosses
    "mon_crystal_slime": ("monsters", "mon_crystal_slime.webp", 420, False),
    "mon_leaf_sprite": ("monsters", "mon_leaf_sprite.webp", 420, True),
    "mon_ember_beetle": ("monsters", "mon_ember_beetle.webp", 420, True),
    "mon_spark_moth": ("monsters", "mon_spark_moth.webp", 420, True),
    "mon_frost_bat": ("monsters", "mon_frost_bat.webp", 420, False),
    "mon_rock_golem_jr": ("monsters", "mon_rock_golem_jr.webp", 420, True),
    "mon_mist_wisp": ("monsters", "mon_mist_wisp.webp", 420, False),
    "mon_thorn_wolf": ("monsters", "mon_thorn_wolf.webp", 420, True),
    "boss_scarecrow_golem": ("monsters", "boss_scarecrow_golem.webp", 620, True),
    "boss_owl_guardian": ("monsters", "boss_owl_guardian.webp", 600, True),
}

BG_NAMES = [
    "bg_classroom",
    "bg_courtyard",
    "bg_hill_trail",
    "bg_crystal_cave",
    "bg_misty_forest",
]

SPELL_ICON_NAMES = [
    # Row 1: Fire
    "fire_ball", "fire_arrow", "fire_shield", "fire_phoenix",
    # Row 2: Ice
    "ice_shard", "ice_nova", "ice_barrier", "ice_blizzard",
    # Row 3: Earth
    "earth_boulder", "earth_vine", "earth_heal", "earth_poison",
    # Row 4: Lightning
    "lightning_bolt", "lightning_chain", "lightning_storm", "lightning_haste",
]

ITEM_ICON_NAMES = [
    # Row 1: Staves
    "staff_apprentice", "staff_fire", "staff_ice", "staff_lightning",
    # Row 2: Gear
    "gear_robe", "gear_hat", "gear_boots", "gear_brooch",
    # Row 3: Consumables & Tomes
    "item_hp_potion", "item_mp_potion", "item_scroll", "item_grimoire",
    # Row 4: Materials & Treats
    "mat_crystal", "mat_herb", "mat_gold", "item_pet_treat",
]


def find_source(stem: str) -> Path:
    for ext in (".jpeg", ".jpg", ".png", ".webp"):
        p = SRC_DIR / f"{stem}{ext}"
        if p.exists():
            return p
    raise FileNotFoundError(f"Missing source asset for {stem} in {SRC_DIR}")


def color_dist(c1, c2) -> float:
    dr = c1[0] - c2[0]
    dg = c1[1] - c2[1]
    db = c1[2] - c2[2]
    return (dr * dr + dg * dg + db * db) ** 0.5


def estimate_paper_rgb(px, w: int, h: int):
    samples_r, samples_g, samples_b = [], [], []
    step = 2
    for cx, cy in [(0, 0), (w - 16, 0), (0, h - 16), (w - 16, h - 16)]:
        for y in range(max(0, cy), min(h, cy + 16), step):
            for x in range(max(0, cx), min(w, cx + 16), step):
                r, g, b, _ = px[x, y]
                samples_r.append(r)
                samples_g.append(g)
                samples_b.append(b)
    samples_r.sort()
    samples_g.sort()
    samples_b.sort()
    mid = len(samples_r) // 2
    return (samples_r[mid], samples_g[mid], samples_b[mid])


def remove_paper_background(img: Image.Image, remove_enclosed_holes: bool = True) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    paper = estimate_paper_rgb(px, w, h)

    # 1. Edge-connected flood fill to remove exterior white watercolor paper
    bg = bytearray(w * h)
    q = deque()
    outer_thresh = 30.0

    def try_seed(x: int, y: int):
        idx = y * w + x
        if bg[idx]:
            return
        r, g, b, _ = px[x, y]
        if color_dist((r, g, b), paper) <= outer_thresh:
            bg[idx] = 1
            q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not bg[idx]:
                    r, g, b, _ = px[nx, ny]
                    if color_dist((r, g, b), paper) <= outer_thresh:
                        bg[idx] = 1
                        q.append((nx, ny))

    # 2. Optional removal of large enclosed pure-paper gaps (between legs/arms/staff)
    if remove_enclosed_holes:
        visited = bytearray(bg)
        for y in range(1, h - 1):
            row_off = y * w
            for x in range(1, w - 1):
                idx = row_off + x
                if visited[idx]:
                    continue
                r, g, b, _ = px[x, y]
                if min(r, g, b) >= 242 and (max(r, g, b) - min(r, g, b)) <= 8 and color_dist((r, g, b), paper) <= 18.0:
                    comp = []
                    cq = deque([(x, y)])
                    visited[idx] = 1
                    while cq:
                        cx, cy = cq.popleft()
                        comp.append((cx, cy))
                        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                            if 0 <= nx < w and 0 <= ny < h:
                                nidx = ny * w + nx
                                if not visited[nidx]:
                                    nr, ng, nb, _ = px[nx, ny]
                                    if min(nr, ng, nb) >= 240 and (max(nr, ng, nb) - min(nr, ng, nb)) <= 10 and color_dist((nr, ng, nb), paper) <= 22.0:
                                        visited[nidx] = 1
                                        cq.append((nx, ny))
                    if len(comp) >= 120:
                        for cx, cy in comp:
                            bg[cy * w + cx] = 1

    # Apply hard transparency to background pixels
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if bg[row_off + x]:
                r, g, b, _ = px[x, y]
                px[x, y] = (r, g, b, 0)

    # 3. 3-pass anti-aliased fringe softening + aggressive paper decontamination
    #    Removes the 1px bright paper halo around hair, boots, and fur.
    pr, pg, pb = paper
    for _pass, max_soft_dist, min_cut in ((1, 92.0, 26.0), (2, 68.0, 22.0), (3, 46.0, 18.0)):
        updates = []
        for y in range(1, h - 1):
            row_off = y * w
            for x in range(1, w - 1):
                if bg[row_off + x]:
                    continue
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                touches_bg = (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                )
                if not touches_bg:
                    continue
                d = color_dist((r, g, b), paper)
                if d < max_soft_dist:
                    ratio = max(0.0, min(1.0, (d - min_cut) / (max_soft_dist - min_cut)))
                    new_a = int(a * ratio)
                    if new_a <= 24:
                        updates.append((x, y, (r, g, b, 0), True))
                    else:
                        alpha_f = max(0.28, ratio)
                        ur = int(max(0, min(255, (r - pr * (1.0 - alpha_f)) / alpha_f)))
                        ug = int(max(0, min(255, (g - pg * (1.0 - alpha_f)) / alpha_f)))
                        ub = int(max(0, min(255, (b - pb * (1.0 - alpha_f)) / alpha_f)))
                        # Gently darken remaining light edge pixels toward warm sepia ink
                        if min(ur, ug, ub) > 190:
                            ur = int(ur * 0.88)
                            ug = int(ug * 0.86)
                            ub = int(ub * 0.82)
                        updates.append((x, y, (ur, ug, ub, new_a), False))
        for x, y, val, mark_bg in updates:
            px[x, y] = val
            if mark_bg:
                bg[y * w + x] = 1

    # 4. Tight auto-crop with small margin
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > 16:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
    if max_x >= min_x and max_y >= min_y:
        pad = 6
        box = (max(0, min_x - pad), max(0, min_y - pad), min(w, max_x + 1 + pad), min(h, max_y + 1 + pad))
        rgba = rgba.crop(box)

    return rgba


def process_sprites():
    for stem, (subdir, out_name, max_dim, remove_holes) in SPRITE_MAP.items():
        src = find_source(stem)
        img = Image.open(src)
        cleaned = remove_paper_background(img, remove_enclosed_holes=remove_holes)
        cleaned.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        dest_dir = OUT_DIR / subdir
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest = dest_dir / out_name
        cleaned.save(dest, "WEBP", quality=90, method=6)
        print(f"Sprite: {stem} -> {dest.relative_to(OUT_DIR)} ({cleaned.size[0]}x{cleaned.size[1]})")


def process_backgrounds():
    dest_dir = OUT_DIR / "backgrounds"
    dest_dir.mkdir(parents=True, exist_ok=True)
    for stem in BG_NAMES:
        src = find_source(stem)
        img = Image.open(src).convert("RGB")
        img.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
        dest = dest_dir / f"{stem}.webp"
        img.save(dest, "WEBP", quality=88, method=6)
        print(f"Background: {stem} -> {dest.relative_to(OUT_DIR)} ({img.size[0]}x{img.size[1]})")


def find_bands(profile, min_len=40):
    bands = []
    in_band = False
    start = 0
    for i, active in enumerate(profile):
        if active and not in_band:
            start = i
            in_band = True
        elif not active and in_band:
            if i - start >= min_len:
                bands.append((start, i))
            in_band = False
    if in_band and len(profile) - start >= min_len:
        bands.append((start, len(profile)))
    return bands


def slice_icon_sheet(stem: str, names: list[str], subdir: str):
    src = find_source(stem)
    img = Image.open(src).convert("RGB")
    w, h = img.size
    px = img.load()

    # Project non-white pixels to find the exact 4 rows and 4 columns of framed square tiles
    col_active = []
    for x in range(w):
        dark_count = sum(1 for y in range(0, h, 2) if min(px[x, y]) < 225)
        col_active.append(dark_count > (h * 0.08))

    row_active = []
    for y in range(h):
        dark_count = sum(1 for x in range(0, w, 2) if min(px[x, y]) < 225)
        row_active.append(dark_count > (w * 0.08))

    x_bands = find_bands(col_active)
    y_bands = find_bands(row_active)

    if len(x_bands) != 4 or len(y_bands) != 4:
        raise RuntimeError(f"Expected 4x4 bands for {stem}, got {len(x_bands)}x{len(y_bands)}: {x_bands} / {y_bands}")

    dest_dir = OUT_DIR / "icons" / subdir
    dest_dir.mkdir(parents=True, exist_ok=True)

    idx = 0
    for r_idx, (y0, y1) in enumerate(y_bands):
        for c_idx, (x0, x1) in enumerate(x_bands):
            # Inset 2px to drop any faint JPEG white anti-alias fringe outside the bronze frame
            crop = img.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2))
            crop = crop.resize((160, 160), Image.Resampling.LANCZOS)
            name = names[idx]
            dest = dest_dir / f"{name}.webp"
            crop.save(dest, "WEBP", quality=92, method=6)
            idx += 1
    print(f"Sliced {stem} -> {idx} icons in icons/{subdir}/")


def generate_pwa_icons():
    """Compose crisp square iOS/PWA app icons from Lumia Academy crest + courtyard sky."""
    brooch = Image.open(OUT_DIR / "icons" / "items" / "gear_brooch.webp").convert("RGBA")
    bg = Image.open(OUT_DIR / "backgrounds" / "bg_courtyard.webp").convert("RGBA")

    # Center-crop courtyard clocktower into a square
    bw, bh = bg.size
    side = min(bw, bh)
    left = (bw - side) // 2
    top = 0
    base = bg.crop((left, top, left + side, top + side)).resize((512, 512), Image.Resampling.LANCZOS)

    # Add subtle dark warm vignette + hero upper bust for iconic RPG app tile
    hero = Image.open(OUT_DIR / "hero" / "hero_grade1.webp").convert("RGBA")
    hw, hh = hero.size
    # Take upper 60% of hero
    hero_bust = hero.crop((0, 0, hw, int(hh * 0.62)))
    scale = 450 / hero_bust.size[1]
    hero_bust = hero_bust.resize((int(hero_bust.size[0] * scale), int(hero_bust.size[1] * scale)), Image.Resampling.LANCZOS)

    # Slight warm gradient shade at bottom
    overlay = Image.new("RGBA", (512, 512), (24, 28, 44, 55))
    base = Image.alpha_composite(base, overlay)
    hx = (512 - hero_bust.size[0]) // 2 + 10
    hy = 512 - hero_bust.size[1] + 18
    base.paste(hero_bust, (hx, hy), hero_bust)

    # Antique gold border
    draw = ImageDraw.Draw(base)
    draw.rectangle([10, 10, 501, 501], outline=(216, 182, 114, 230), width=8)
    draw.rectangle([20, 20, 491, 491], outline=(78, 56, 36, 180), width=3)

    # Tiny crest badge in top-right corner
    crest = brooch.resize((112, 112), Image.Resampling.LANCZOS)
    base.paste(crest, (374, 28), crest)

    rgb = base.convert("RGB")
    rgb.save(PUBLIC_DIR / "icon-512.png", "PNG")
    rgb.resize((192, 192), Image.Resampling.LANCZOS).save(PUBLIC_DIR / "icon-192.png", "PNG")
    rgb.resize((180, 180), Image.Resampling.LANCZOS).save(PUBLIC_DIR / "apple-touch-icon.png", "PNG")
    print("Generated PWA icons: icon-512.png, icon-192.png, apple-touch-icon.png")


if __name__ == "__main__":
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    process_sprites()
    process_backgrounds()
    slice_icon_sheet("sheet_spells_16", SPELL_ICON_NAMES, "spells")
    slice_icon_sheet("sheet_items_16", ITEM_ICON_NAMES, "items")
    generate_pwa_icons()
    print("ALL ASSETS PROCESSED SUCCESSFULLY!")
