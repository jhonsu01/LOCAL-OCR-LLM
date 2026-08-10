"""
setup_keystore.py - Genera el keystore de firma para el APK de release.

Ni el keystore (`.keystore/release.jks`) ni sus credenciales
(`mobile/android/keystore.properties`) se versionan: ambos estan en
.gitignore. Quien clone el repositorio debe ejecutar este script una vez
para poder compilar un APK firmado.

IMPORTANTE: guarda una copia de seguridad del .jks y de la contrasena. Android
exige que todas las actualizaciones de una app se firmen con la MISMA clave;
si se pierde, no se puede publicar una actualizacion sobre la instalada.

Uso:
    python scripts/setup_keystore.py
    python scripts/setup_keystore.py --password "mi-clave" --force
"""
from __future__ import annotations

import argparse
import os
import secrets
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEYSTORE_DIR = ROOT / ".keystore"
KEYSTORE = KEYSTORE_DIR / "release.jks"
PROPS = ROOT / "mobile" / "android" / "keystore.properties"
ALIAS = "localocrllm"


def find_keytool() -> str:
    exe = shutil.which("keytool")
    if exe:
        return exe
    java_home = os.environ.get("JAVA_HOME")
    if java_home:
        candidate = Path(java_home) / "bin" / "keytool.exe"
        if candidate.exists():
            return str(candidate)
    for base in (Path("C:/Program Files/Eclipse Adoptium"), Path("C:/Program Files/Java")):
        if base.exists():
            for jdk in sorted(base.iterdir(), reverse=True):
                candidate = jdk / "bin" / "keytool.exe"
                if candidate.exists():
                    return str(candidate)
    raise SystemExit("No se encontro keytool. Instala un JDK o define JAVA_HOME.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--password", help="contrasena del keystore (si se omite, se genera una aleatoria)")
    parser.add_argument("--cn", default="jhonsu01", help="Common Name del certificado")
    parser.add_argument("--force", action="store_true", help="sobrescribe un keystore existente")
    args = parser.parse_args()

    if KEYSTORE.exists() and not args.force:
        print(f"Ya existe {KEYSTORE.relative_to(ROOT)}.")
        print("No se toca (usa --force para regenerarlo).")
        print("\nATENCION: regenerar el keystore rompe la continuidad de firma:")
        print("los usuarios con la app instalada no podran actualizarla.")
        return 0

    password = args.password or secrets.token_urlsafe(24)
    KEYSTORE_DIR.mkdir(parents=True, exist_ok=True)

    if KEYSTORE.exists():
        KEYSTORE.unlink()

    keytool = find_keytool()
    cmd = [
        keytool, "-genkeypair", "-v",
        "-keystore", str(KEYSTORE),
        "-alias", ALIAS,
        "-keyalg", "RSA", "-keysize", "4096",
        "-validity", "10950",  # 30 anos
        "-storepass", password,
        "-keypass", password,
        "-dname", f"CN={args.cn}, OU=Local OCR LLM, O={args.cn}, C=CO",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, errors="replace")
    if proc.returncode != 0:
        raise SystemExit(f"keytool fallo:\n{proc.stdout}\n{proc.stderr}")

    PROPS.parent.mkdir(parents=True, exist_ok=True)
    PROPS.write_text(
        "storeFile=../../.keystore/release.jks\n"
        f"storePassword={password}\n"
        f"keyAlias={ALIAS}\n"
        f"keyPassword={password}\n",
        encoding="utf-8",
    )

    print(f"Keystore creado : {KEYSTORE.relative_to(ROOT)}")
    print(f"Credenciales    : {PROPS.relative_to(ROOT)}")
    print(f"Alias           : {ALIAS}")
    if not args.password:
        print(f"\nContrasena generada: {password}")
        print("Guardala en un gestor de contrasenas: sin ella no podras firmar")
        print("futuras actualizaciones de la aplicacion.")
    print("\nAmbos archivos estan en .gitignore y NO se subiran al repositorio.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
