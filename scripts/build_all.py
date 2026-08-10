"""
build_all.py - Compila los tres artefactos de Local OCR LLM en LOCAL.

  1. Extension de Chrome  -> local-ocr-llm-extension-<v>.zip
  2. Aplicacion Windows   -> LocalOcrLlm-<v>-x64.msi
  3. Aplicacion Android   -> local-ocr-llm-<v>.apk   (firmada)

Todo se deja en `release-artifacts/` junto a un `SHA256SUMS.txt`.

Este proyecto NO usa GitHub Actions para compilar: la cuota esta agotada y
los builds se hacen siempre en la maquina del desarrollador.

Uso:
    python scripts/build_all.py                 # los tres
    python scripts/build_all.py --only extension
    python scripts/build_all.py --skip android
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "release-artifacts"
LOGS = ROOT / ".tmp" / "build-logs"

# Windows: Selector.open() de la JVM crea sockets AF_UNIX en java.io.tmpdir.
# Si esa ruta viene en formato corto 8.3 (perfil de usuario con espacios),
# connect() falla y Gradle aborta con "Unable to establish loopback connection".
GRADLE_TMP = Path("C:/gtmp")


def log(msg: str) -> None:
    print(msg, flush=True)


def read_version() -> dict:
    return json.loads((ROOT / "version.json").read_text(encoding="utf-8"))


def run(cmd: list[str] | str, cwd: Path, log_name: str, env: dict | None = None) -> None:
    """Ejecuta un comando y vuelca su salida a .tmp/build-logs/<log_name>."""
    LOGS.mkdir(parents=True, exist_ok=True)
    log_path = LOGS / log_name
    full_env = {**os.environ, **(env or {})}
    shell = isinstance(cmd, str)
    printable = cmd if shell else " ".join(cmd)
    log(f"    $ {printable}")
    with log_path.open("w", encoding="utf-8", errors="replace") as fh:
        proc = subprocess.run(
            cmd, cwd=cwd, stdout=fh, stderr=subprocess.STDOUT, shell=shell, env=full_env
        )
    if proc.returncode != 0:
        tail = log_path.read_text(encoding="utf-8", errors="replace").splitlines()[-25:]
        log("\n".join(f"      | {line}" for line in tail))
        raise SystemExit(f"FALLO ({proc.returncode}): {printable}\n  Log: {log_path}")


def sync_shared(target: str) -> None:
    run(["node", "scripts/sync_shared.mjs", target], ROOT, f"sync-{target}.log")


# --------------------------------------------------------------------------- #
# Extension de Chrome
# --------------------------------------------------------------------------- #

def build_extension(version: str) -> Path:
    log("\n[1/3] Extension de Chrome")
    sync_shared("chrome")

    src = ROOT / "extension"
    dest = OUT / f"local-ocr-llm-extension-{version}.zip"
    # `templates/` es fuente, no forma parte del paquete distribuible.
    skip_dirs = {"templates"}

    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in sorted(src.rglob("*")):
            if not path.is_file():
                continue
            rel = path.relative_to(src)
            if rel.parts[0] in skip_dirs:
                continue
            zf.write(path, rel.as_posix())

    # El manifiesto empaquetado debe declarar la version que se publica.
    with zipfile.ZipFile(dest) as zf:
        declarada = json.loads(zf.read("manifest.json").decode("utf-8"))["version"]
    if declarada != version:
        raise SystemExit(
            f"El manifest.json empaquetado declara {declarada} y se esperaba {version}."
        )
    log(f"    version del manifiesto verificada: {declarada}")
    log(f"    -> {dest.name}  ({dest.stat().st_size / 1024:.0f} KB)")
    return dest


# --------------------------------------------------------------------------- #
# Windows (Tauri / MSI)
# --------------------------------------------------------------------------- #

def build_desktop(version: str) -> Path:
    log("\n[2/3] Aplicacion Windows (Tauri)")
    sync_shared("desktop")
    desktop = ROOT / "desktop"

    if not (desktop / "node_modules").exists():
        log("    instalando dependencias npm...")
        run(["npm", "install"], desktop, "desktop-npm-install.log")

    msi_dir = desktop / "src-tauri" / "target" / "release" / "bundle" / "msi"

    # Tauri conserva los MSI de builds anteriores en esta carpeta y sus nombres
    # llevan la version. Se vacia antes de compilar para que solo pueda quedar
    # el recien generado: de lo contrario es facil empaquetar por error el de
    # una version antigua.
    if msi_dir.exists():
        viejos = list(msi_dir.glob("*.msi"))
        for p in viejos:
            p.unlink()
        if viejos:
            log(f"    limpiados {len(viejos)} MSI de builds anteriores")

    run("npm run tauri:build", desktop, "desktop-tauri-build.log")

    # Se exige el MSI de ESTA version concreta, nunca "el primero que aparezca".
    esperado = f"_{version}_x64_en-US.msi"
    candidates = [p for p in msi_dir.glob("*.msi") if p.name.endswith(esperado)]
    if not candidates:
        disponibles = sorted(p.name for p in msi_dir.glob("*.msi"))
        raise SystemExit(
            f"No se genero el MSI de la version {version} en {msi_dir}.\n"
            f"  Encontrados: {disponibles or 'ninguno'}"
        )
    if len(candidates) > 1:
        raise SystemExit(f"Hay mas de un MSI para {version}: {[p.name for p in candidates]}")

    origen = candidates[0]
    dest = OUT / f"LocalOcrLlm-{version}-x64.msi"
    shutil.copy2(origen, dest)

    verify_msi_version(dest, version)
    log(f"    -> {dest.name}  ({dest.stat().st_size / 1024 / 1024:.1f} MB)")
    return dest


def verify_msi_version(msi: Path, version: str) -> None:
    """
    Comprueba que el MSI declara la version esperada.

    Es la salvaguarda que faltaba: publicar un instalador de una version
    anterior con el nombre de la nueva es un fallo silencioso que solo se
    detecta al instalarlo.
    """
    ps = (
        "$i=New-Object -ComObject WindowsInstaller.Installer;"
        f"$d=$i.GetType().InvokeMember('OpenDatabase','InvokeMethod',$null,$i,@('{msi}',0));"
        "$v=$d.GetType().InvokeMember('OpenView','InvokeMethod',$null,$d,"
        "@(\"SELECT Value FROM Property WHERE Property='ProductVersion'\"));"
        "$v.GetType().InvokeMember('Execute','InvokeMethod',$null,$v,$null);"
        "$r=$v.GetType().InvokeMember('Fetch','InvokeMethod',$null,$v,$null);"
        "$r.GetType().InvokeMember('StringData','GetProperty',$null,$r,1)"
    )
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps],
        capture_output=True, text=True, errors="replace",
    )
    declarada = (proc.stdout or "").strip()
    if proc.returncode != 0 or not declarada:
        log("    [aviso] no se pudo leer ProductVersion del MSI; se omite la comprobacion")
        return
    if declarada != version:
        raise SystemExit(
            f"El MSI declara la version {declarada} pero se esperaba {version}. "
            "Se aborta para no publicar un instalador equivocado."
        )
    log(f"    ProductVersion del MSI verificada: {declarada}")


# --------------------------------------------------------------------------- #
# Android (Capacitor / APK)
# --------------------------------------------------------------------------- #

def build_android(version: str) -> Path:
    log("\n[3/3] Aplicacion Android (Capacitor)")
    sync_shared("mobile")
    mobile = ROOT / "mobile"
    android = mobile / "android"

    if not android.exists():
        raise SystemExit(
            "No existe mobile/android. Ejecuta primero:\n"
            "  cd mobile && npx cap add android && python scripts/generate_icons.py --only android"
        )

    keystore_props = android / "keystore.properties"
    if not keystore_props.exists():
        raise SystemExit(
            "Falta mobile/android/keystore.properties (no se versiona por seguridad).\n"
            "Genera el keystore y el archivo con:\n"
            "  python scripts/setup_keystore.py"
        )

    if not (mobile / "node_modules").exists():
        log("    instalando dependencias npm...")
        run(["npm", "install"], mobile, "mobile-npm-install.log")

    run("npm run build", mobile, "mobile-vite-build.log")
    run("npx cap sync android", mobile, "mobile-cap-sync.log")

    GRADLE_TMP.mkdir(parents=True, exist_ok=True)
    env = {"JDK_JAVA_OPTIONS": f"-Djdk.net.unixdomain.tmpdir={GRADLE_TMP}"}
    java_home = detect_java_home()
    if java_home:
        env["JAVA_HOME"] = java_home
    android_home = detect_android_home()
    if android_home:
        env["ANDROID_HOME"] = android_home
        env["ANDROID_SDK_ROOT"] = android_home

    # Ruta absoluta: con shell=True el wrapper no se resuelve desde el cwd.
    gradlew = android / ("gradlew.bat" if os.name == "nt" else "gradlew")
    run([str(gradlew), "assembleRelease", "--no-daemon"], android, "android-gradle.log", env=env)

    apk = android / "app" / "build" / "outputs" / "apk" / "release" / "app-release.apk"
    if not apk.exists():
        raise SystemExit(f"No se genero el APK en {apk}")

    verify_apk_signature(apk)
    verify_apk_version(apk, version)

    dest = OUT / f"local-ocr-llm-{version}.apk"
    shutil.copy2(apk, dest)
    log(f"    -> {dest.name}  ({dest.stat().st_size / 1024 / 1024:.1f} MB)")
    return dest


def verify_apk_version(apk: Path, version: str) -> None:
    """Comprueba el versionName declarado dentro del APK compilado."""
    sdk = detect_android_home()
    tools = sorted((Path(sdk) / "build-tools").glob("*/aapt2.exe"), reverse=True) if sdk else []
    if not tools:
        log("    [aviso] aapt2 no encontrado: se omite la comprobacion de versionName")
        return
    proc = subprocess.run(
        [str(tools[0]), "dump", "badging", str(apk)],
        capture_output=True, text=True, errors="replace",
    )
    if proc.returncode != 0:
        log("    [aviso] aapt2 fallo: se omite la comprobacion de versionName")
        return
    m = re.search(r"versionName='([^']+)'", proc.stdout)
    if not m:
        log("    [aviso] no se pudo leer versionName")
        return
    if m.group(1) != version:
        raise SystemExit(
            f"El APK declara versionName {m.group(1)} y se esperaba {version}."
        )
    log(f"    versionName del APK verificado: {m.group(1)}")


def detect_java_home() -> str | None:
    if os.environ.get("JAVA_HOME"):
        return os.environ["JAVA_HOME"]
    for base in (
        Path("C:/Program Files/Eclipse Adoptium"),
        Path("C:/Program Files/Java"),
    ):
        if base.exists():
            jdks = sorted(p for p in base.iterdir() if p.is_dir() and (p / "bin" / "javac.exe").exists())
            if jdks:
                return str(jdks[-1])
    jbr = Path("C:/Program Files/Android/Android Studio/jbr")
    return str(jbr) if (jbr / "bin" / "javac.exe").exists() else None


def detect_android_home() -> str | None:
    for key in ("ANDROID_HOME", "ANDROID_SDK_ROOT"):
        if os.environ.get(key):
            return os.environ[key]
    default = Path(os.environ.get("LOCALAPPDATA", "")) / "Android" / "Sdk"
    return str(default) if default.exists() else None


def verify_apk_signature(apk: Path) -> None:
    """Comprueba que el APK esta firmado; un APK sin firmar no se puede instalar."""
    sdk = detect_android_home()
    if not sdk:
        log("    [aviso] SDK de Android no localizado: se omite la verificacion de firma")
        return
    tools = sorted((Path(sdk) / "build-tools").glob("*/apksigner.bat"), reverse=True)
    if not tools:
        log("    [aviso] apksigner no encontrado: se omite la verificacion de firma")
        return
    proc = subprocess.run(
        [str(tools[0]), "verify", "-v", "--print-certs", str(apk)],
        capture_output=True, text=True, errors="replace",
    )
    if proc.returncode != 0:
        raise SystemExit(f"El APK NO esta firmado correctamente:\n{proc.stdout}\n{proc.stderr}")

    schemes = [
        ln.replace("Verified using ", "").split(" scheme")[0]
        for ln in proc.stdout.splitlines()
        if ln.startswith("Verified using") and ln.strip().endswith("true")
    ]
    signer = next(
        (ln.split(":", 1)[1].strip() for ln in proc.stdout.splitlines()
         if "certificate DN:" in ln),
        "desconocido",
    )
    if not schemes:
        raise SystemExit("El APK no declara ningun esquema de firma valido.")
    log(f"    firma verificada ({', '.join(schemes)}) por {signer}")


# --------------------------------------------------------------------------- #

def write_checksums(paths: list[Path], version: str) -> Path:
    """
    Escribe SHA256SUMS.txt en el formato exacto de GNU coreutils.

    Sin comentarios ni lineas en blanco: `sha256sum -c` no los admite y avisa
    con "improperly formatted". Las instrucciones de uso van en las notas de
    la release, no dentro del archivo.
    """
    dest = OUT / "SHA256SUMS.txt"
    lines: list[str] = []
    for p in sorted(paths, key=lambda x: x.name):
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        lines.append(f"{h}  {p.name}")

    # newline="\n" es obligatorio: en Windows, write_text traduce a CRLF y
    # entonces `sha256sum -c` en Linux/macOS interpreta el \r como parte del
    # nombre del archivo y falla con "No such file or directory".
    with dest.open("w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(lines) + "\n")
    return dest


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--only", choices=["extension", "desktop", "android"])
    parser.add_argument("--skip", action="append", default=[], choices=["extension", "desktop", "android"])
    args = parser.parse_args()

    version = read_version()["version"]
    log(f"Compilando Local OCR LLM v{version}")
    log(f"Salida: {OUT}")

    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        if old.is_file():
            old.unlink()

    builders = {"extension": build_extension, "desktop": build_desktop, "android": build_android}
    artifacts: list[Path] = []
    for name, fn in builders.items():
        if args.only and args.only != name:
            continue
        if name in args.skip:
            log(f"\n[omitido] {name}")
            continue
        artifacts.append(fn(version))

    if not artifacts:
        raise SystemExit("No se genero ningun artefacto.")

    sums = write_checksums(artifacts, version)
    log(f"\nSHA256SUMS.txt escrito ({len(artifacts)} artefactos)")
    log("\n" + sums.read_text(encoding="utf-8"))
    log("Compilacion completada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
