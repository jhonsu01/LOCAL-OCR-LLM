"""
bump_version.py - Propaga la version de version.json a todos los manifiestos.

`version.json` en la raiz es la unica fuente de verdad. Este script la escribe en:

  extension/manifest.json              -> version
  desktop/package.json                 -> version
  desktop/src-tauri/tauri.conf.json    -> version
  desktop/src-tauri/Cargo.toml         -> package.version
  mobile/package.json                  -> version
  mobile/android/app/build.gradle      -> versionName + versionCode

Uso:
    python scripts/bump_version.py                # solo propaga la actual
    python scripts/bump_version.py --set 1.2.0    # fija una version concreta
    python scripts/bump_version.py --bump patch   # 1.0.0 -> 1.0.1
    python scripts/bump_version.py --bump minor   # 1.0.3 -> 1.1.0
    python scripts/bump_version.py --bump major   # 1.4.2 -> 2.0.0

versionCode (Android) se incrementa en 1 con cada --set/--bump, ya que Google
exige que sea estrictamente creciente.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION_FILE = ROOT / "version.json"

SEMVER_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")


def read_version() -> dict:
    return json.loads(VERSION_FILE.read_text(encoding="utf-8"))


def write_version(data: dict) -> None:
    VERSION_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def bump(version: str, part: str) -> str:
    m = SEMVER_RE.match(version)
    if not m:
        raise SystemExit(f"Version no valida (se espera X.Y.Z): {version}")
    major, minor, patch = (int(g) for g in m.groups())
    if part == "major":
        major, minor, patch = major + 1, 0, 0
    elif part == "minor":
        minor, patch = minor + 1, 0
    else:
        patch += 1
    return f"{major}.{minor}.{patch}"


def patch_json(path: Path, version: str, key: str = "version") -> None:
    if not path.exists():
        print(f"  [omitido] {path.relative_to(ROOT)} no existe")
        return
    data = json.loads(path.read_text(encoding="utf-8"))
    data[key] = version
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  {path.relative_to(ROOT)} -> {version}")


def patch_cargo(path: Path, version: str) -> None:
    if not path.exists():
        print(f"  [omitido] {path.relative_to(ROOT)} no existe")
        return
    text = path.read_text(encoding="utf-8")
    # Solo la primera aparicion, que es la de [package]
    new_text, n = re.subn(
        r'^version\s*=\s*"[^"]+"', f'version = "{version}"', text, count=1, flags=re.MULTILINE
    )
    if n != 1:
        raise SystemExit(f"No se pudo actualizar la version en {path}")
    path.write_text(new_text, encoding="utf-8")
    print(f"  {path.relative_to(ROOT)} -> {version}")


def patch_gradle(path: Path, version: str, version_code: int) -> None:
    if not path.exists():
        print(f"  [omitido] {path.relative_to(ROOT)} no existe")
        return
    text = path.read_text(encoding="utf-8")
    text, n1 = re.subn(r"versionName\s+\"[^\"]+\"", f'versionName "{version}"', text, count=1)
    text, n2 = re.subn(r"versionCode\s+\d+", f"versionCode {version_code}", text, count=1)
    if n1 != 1 or n2 != 1:
        raise SystemExit(f"No se pudo actualizar versionName/versionCode en {path}")
    path.write_text(text, encoding="utf-8")
    print(f"  {path.relative_to(ROOT)} -> {version} (versionCode {version_code})")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--set", dest="set_version", help="fija una version X.Y.Z")
    group.add_argument("--bump", choices=["major", "minor", "patch"], help="incrementa la version")
    args = parser.parse_args()

    data = read_version()
    current = data["version"]
    version_code = int(data.get("versionCode", 1))

    if args.set_version:
        if not SEMVER_RE.match(args.set_version):
            raise SystemExit(f"Version no valida (se espera X.Y.Z): {args.set_version}")
        new_version = args.set_version
        version_code += 1
    elif args.bump:
        new_version = bump(current, args.bump)
        version_code += 1
    else:
        new_version = current

    data["version"] = new_version
    data["versionCode"] = version_code
    write_version(data)

    print(f"Version: {current} -> {new_version}  (versionCode {version_code})\n")
    print("Propagando a los manifiestos:")
    patch_json(ROOT / "extension" / "manifest.json", new_version)
    patch_json(ROOT / "desktop" / "package.json", new_version)
    patch_json(ROOT / "desktop" / "src-tauri" / "tauri.conf.json", new_version)
    patch_cargo(ROOT / "desktop" / "src-tauri" / "Cargo.toml", new_version)
    patch_json(ROOT / "mobile" / "package.json", new_version)
    patch_gradle(ROOT / "mobile" / "android" / "app" / "build.gradle", new_version, version_code)
    print("\nListo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
