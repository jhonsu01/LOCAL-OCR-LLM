"""
generate_icons.py - Genera todos los iconos de Local OCR LLM.

Un unico icono maestro se renderiza a los tamanos que exige cada plataforma:

  Chrome     : 16, 32, 48, 128 PNG
  Windows    : .ico multi-resolucion (16..256) + PNGs para Tauri
  Android    : mipmap-{m,h,xh,xxh,xxxh}dpi launcher + round + adaptive
               (foreground con zona de seguridad del 66 %) + banner Play 512

Diseno: cuadrado redondeado azul (#3b82f6), texto "OCR" blanco y una barra
verde (#10b981) que evoca una linea de documento reconocida.

Uso:
    python scripts/generate_icons.py
    python scripts/generate_icons.py --only android
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent

BLUE = (59, 130, 246, 255)
GREEN = (16, 185, 129, 255)
WHITE = (255, 255, 255, 255)
DEEP = (15, 23, 42, 255)  # fondo adaptive de Android

FONT_CANDIDATES = [
    "C:/Windows/Fonts/segoeuib.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/calibrib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def draw_glyph(img: Image.Image, size: int, *, text_scale: float = 0.34) -> None:
    """Dibuja el texto OCR y la barra verde centrados sobre `img`."""
    draw = ImageDraw.Draw(img)

    font = load_font(max(8, int(size * text_scale)))
    text = "OCR"
    box = draw.textbbox((0, 0), text, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    x = (size - tw) // 2 - box[0]
    y = (size - th) // 2 - box[1] - max(1, int(size * 0.055))
    draw.text((x, y), text, fill=WHITE, font=font)

    bar_h = max(1, int(size * 0.062))
    margin = int(size * 0.26)
    bar_y = int(size * 0.70)
    draw.rounded_rectangle(
        (margin, bar_y, size - margin, bar_y + bar_h),
        radius=bar_h // 2,
        fill=GREEN,
    )


def make_icon(size: int, *, bg=BLUE, rounded: bool = True, circle: bool = False,
              text_scale: float = 0.34) -> Image.Image:
    """Icono completo con fondo."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if circle:
        draw.ellipse((0, 0, size - 1, size - 1), fill=bg)
    elif rounded:
        draw.rounded_rectangle(
            (0, 0, size - 1, size - 1), radius=max(2, size // 5), fill=bg
        )
    else:
        draw.rectangle((0, 0, size - 1, size - 1), fill=bg)
    draw_glyph(img, size, text_scale=text_scale)
    return img


def make_adaptive_foreground(size: int) -> Image.Image:
    """
    Capa frontal de un adaptive icon de Android.

    Android recorta el icono con formas variables (circulo, squircle...) y solo
    garantiza visible el 66 % central. El glifo se dibuja en ese area segura.
    """
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    safe = int(size * 0.66)
    layer = Image.new("RGBA", (safe, safe), (0, 0, 0, 0))
    draw_glyph(layer, safe, text_scale=0.40)
    img.paste(layer, ((size - safe) // 2, (size - safe) // 2), layer)
    return img


def make_adaptive_background(size: int) -> Image.Image:
    return Image.new("RGBA", (size, size), BLUE)


def save(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, format="PNG")
    print(f"  {path.relative_to(ROOT)}  ({img.width}x{img.height})")


# --------------------------------------------------------------------------- #
# Generadores por plataforma
# --------------------------------------------------------------------------- #

def gen_master() -> None:
    print("Master:")
    save(make_icon(1024), ROOT / "assets" / "icon-master.png")


def gen_chrome() -> None:
    print("Chrome:")
    out = ROOT / "extension" / "icons"
    for s in (16, 32, 48, 128):
        save(make_icon(s), out / f"icon{s}.png")


def gen_windows() -> None:
    print("Windows / Tauri:")
    out = ROOT / "desktop" / "src-tauri" / "icons"
    for s in (32, 128, 256, 512):
        name = "128x128@2x.png" if s == 256 else f"{s}x{s}.png"
        save(make_icon(s), out / name)

    save(make_icon(512), out / "icon.png")

    # .ico multi-resolucion: Windows elige el tamano segun el contexto.
    ico_path = out / "icon.ico"
    sizes = [16, 24, 32, 48, 64, 128, 256]
    base = make_icon(256)
    ico_path.parent.mkdir(parents=True, exist_ok=True)
    base.save(ico_path, format="ICO", sizes=[(s, s) for s in sizes])
    print(f"  {ico_path.relative_to(ROOT)}  (multi: {sizes})")


ANDROID_DENSITIES = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}
# Los adaptive icons se disenan sobre un lienzo de 108dp.
ANDROID_ADAPTIVE = {
    "mdpi": 108,
    "hdpi": 162,
    "xhdpi": 216,
    "xxhdpi": 324,
    "xxxhdpi": 432,
}


def gen_android() -> None:
    print("Android:")
    res = ROOT / "mobile" / "android" / "app" / "src" / "main" / "res"

    for density, size in ANDROID_DENSITIES.items():
        folder = res / f"mipmap-{density}"
        save(make_icon(size), folder / "ic_launcher.png")
        save(make_icon(size, circle=True), folder / "ic_launcher_round.png")

    for density, size in ANDROID_ADAPTIVE.items():
        folder = res / f"mipmap-{density}"
        save(make_adaptive_foreground(size), folder / "ic_launcher_foreground.png")
        save(make_adaptive_background(size), folder / "ic_launcher_background.png")

    # Icono para la ficha de Google Play / instalador
    save(make_icon(512), ROOT / "assets" / "play-icon-512.png")

    # Splash screen (fondo solido con el glifo centrado)
    splash = Image.new("RGBA", (1280, 1280), DEEP)
    glyph = make_icon(420)
    splash.paste(glyph, ((1280 - 420) // 2, (1280 - 420) // 2), glyph)
    save(splash, res / "drawable" / "splash.png")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--only",
        choices=["master", "chrome", "windows", "android"],
        help="genera solo una plataforma",
    )
    args = parser.parse_args()

    targets = {
        "master": gen_master,
        "chrome": gen_chrome,
        "windows": gen_windows,
        "android": gen_android,
    }
    for name, fn in targets.items():
        if args.only in (None, name):
            fn()

    print("\nIconos generados correctamente.")


if __name__ == "__main__":
    main()
