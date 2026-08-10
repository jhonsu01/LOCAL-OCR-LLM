"""
release.py - Publica una release de Local OCR LLM en GitHub.

Flujo completo:
  1. (opcional) sube la version   -> scripts/bump_version.py
  2. compila los tres artefactos  -> scripts/build_all.py
  3. hace commit y push de los cambios de version
  4. crea la release y sube los artefactos con `gh release create`
  5. verifica que todos los assets se subieron
  6. BORRA las releases anteriores (politica: solo se conserva la ultima)

Los builds se hacen SIEMPRE en local: la cuota de GitHub Actions del
repositorio esta agotada, asi que no se usa CI para compilar.

POLITICA DESTRUCTIVA
--------------------
El paso 6 elimina de forma permanente todas las releases previas y sus tags.
Es intencionado y fue solicitado de forma explicita. Salvaguardas:
  - solo se ejecuta si la nueva release existe y tiene TODOS sus assets
  - nunca borra la release recien creada
  - con --keep-old se desactiva por completo

Uso:
    python scripts/release.py --bump patch
    python scripts/release.py --set 1.2.0 --notes "Corrige X"
    python scripts/release.py --dry-run
    python scripts/release.py --keep-old
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "release-artifacts"
REPO = "jhonsu01/LOCAL-OCR-LLM"


def log(msg: str = "") -> None:
    print(msg, flush=True)


def run(cmd: list[str], cwd: Path = ROOT, check: bool = True, capture: bool = True):
    proc = subprocess.run(
        cmd, cwd=cwd, capture_output=capture, text=True, errors="replace"
    )
    if check and proc.returncode != 0:
        out = (proc.stdout or "") + (proc.stderr or "")
        raise SystemExit(f"FALLO: {' '.join(cmd)}\n{out}")
    return proc


def read_version() -> str:
    return json.loads((ROOT / "version.json").read_text(encoding="utf-8"))["version"]


def ensure_gh_auth() -> str:
    proc = run(["gh", "auth", "status"], check=False)
    text = (proc.stdout or "") + (proc.stderr or "")
    if proc.returncode != 0:
        raise SystemExit("gh no esta autenticado. Ejecuta: gh auth login")
    if "workflow" not in text:
        log("  [aviso] el token no tiene el scope 'workflow';")
        log("          no podras subir cambios en .github/workflows/")
    return text


def list_releases() -> list[dict]:
    proc = run(
        ["gh", "release", "list", "--repo", REPO, "--limit", "100",
         "--json", "tagName,name,isLatest,createdAt"],
        check=False,
    )
    if proc.returncode != 0:
        return []
    try:
        return json.loads(proc.stdout or "[]")
    except json.JSONDecodeError:
        return []


def release_assets(tag: str) -> list[str]:
    proc = run(
        ["gh", "release", "view", tag, "--repo", REPO, "--json", "assets"],
        check=False,
    )
    if proc.returncode != 0:
        return []
    try:
        return [a["name"] for a in json.loads(proc.stdout or "{}").get("assets", [])]
    except json.JSONDecodeError:
        return []


def build_notes(version: str, extra: str | None) -> str:
    checksums = ""
    sums_file = OUT / "SHA256SUMS.txt"
    if sums_file.exists():
        body = [
            ln for ln in sums_file.read_text(encoding="utf-8").splitlines()
            if ln and not ln.startswith("#")
        ]
        checksums = "\n".join(body)

    return f"""## Local OCR LLM v{version}

Convierte imagenes y PDFs a Markdown con un modelo de IA **local** (LM Studio +
GLM-OCR). Cada conversion genera ademas un archivo de integridad con el
SHA-256 del original, el SHA-256 del Markdown y una marca de tiempo, todo
firmado y verificable con herramientas estandar.

{extra or ""}

### Descargas

| Plataforma | Archivo | Instalacion |
|---|---|---|
| Windows 10/11 | `LocalOcrLlm-{version}-x64.msi` | Ejecuta el instalador |
| Android 6+ | `local-ocr-llm-{version}.apk` | Permite "origenes desconocidos" e instala |
| Chrome / Edge | `local-ocr-llm-extension-{version}.zip` | Descomprime, ve a `chrome://extensions`, activa Modo desarrollador y pulsa "Cargar descomprimida" |

### Antes de empezar

1. Instala [LM Studio](https://lmstudio.ai/) y carga el modelo
   [GLM-OCR](https://huggingface.co/zai-org/GLM-OCR).
2. Activa el servidor local (pestana Developer -> Status: Running).
3. Abre la app y comprueba la conexion desde Ajustes.

> **En Android**, el endpoint **no** puede ser `127.0.0.1`: esa direccion apunta
> al propio telefono. Usa la IP del PC en tu red local, por ejemplo
> `http://192.168.1.50:1234`. La app te avisa si te equivocas.

### Verificacion de integridad (SHA-256)

```
{checksums}
```

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt
```
```powershell
# Windows
Get-FileHash LocalOcrLlm-{version}-x64.msi -Algorithm SHA256
```

Para validar un resultado generado por la app:

```bash
python scripts/verify_integrity.py salida.integrity.json \\
       --original entrada.pdf --markdown salida.md
```

---

Compilado localmente. El APK esta firmado con esquemas v1+v2+v3 (RSA-4096).
Este repositorio conserva unicamente la ultima release.
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--set", dest="set_version", help="fija la version X.Y.Z")
    group.add_argument("--bump", choices=["major", "minor", "patch"])
    parser.add_argument("--notes", help="texto extra para las notas de la release")
    parser.add_argument("--keep-old", action="store_true", help="no borra las releases anteriores")
    parser.add_argument("--skip-build", action="store_true", help="reutiliza release-artifacts/")
    parser.add_argument("--dry-run", action="store_true", help="no publica ni borra nada")
    args = parser.parse_args()

    log("=" * 62)
    log("  Local OCR LLM - publicacion de release")
    log("=" * 62)

    ensure_gh_auth()

    # 1. Version -----------------------------------------------------------
    if args.set_version or args.bump:
        cmd = [sys.executable, "scripts/bump_version.py"]
        cmd += ["--set", args.set_version] if args.set_version else ["--bump", args.bump]
        log("\n> Actualizando version")
        proc = run(cmd)
        log(proc.stdout.rstrip())

    version = read_version()
    tag = f"v{version}"
    log(f"\n> Version a publicar: {tag}")

    # 2. Build -------------------------------------------------------------
    if args.skip_build:
        log("\n> Build omitido (--skip-build)")
    else:
        log("\n> Compilando artefactos (local)")
        proc = subprocess.run([sys.executable, "scripts/build_all.py"], cwd=ROOT)
        if proc.returncode != 0:
            raise SystemExit("La compilacion fallo; no se publica nada.")

    artifacts = sorted(p for p in OUT.iterdir() if p.is_file())
    if not artifacts:
        raise SystemExit(f"No hay artefactos en {OUT}")

    log("\n> Artefactos listos:")
    for a in artifacts:
        log(f"    {a.name}  ({a.stat().st_size / 1024 / 1024:.2f} MB)")

    if args.dry_run:
        log("\n[dry-run] No se publica ni se borra nada.")
        return 0

    # 3. Commit y push -----------------------------------------------------
    log("\n> Sincronizando repositorio")
    run(["git", "add", "-A"], check=False)
    status = run(["git", "status", "--porcelain"], check=False).stdout.strip()
    if status:
        run(["git", "commit", "-m", f"release: {tag}"], check=False)
        log(f"    commit creado para {tag}")
    else:
        log("    sin cambios que commitear")
    push = run(["git", "push"], check=False)
    if push.returncode != 0:
        log("    [aviso] git push fallo:")
        log("    " + ((push.stdout or "") + (push.stderr or "")).strip()[:300])

    # 4. Crear release -----------------------------------------------------
    existing = {r["tagName"] for r in list_releases()}
    if tag in existing:
        log(f"\n> La release {tag} ya existe: se elimina para recrearla")
        run(["gh", "release", "delete", tag, "--repo", REPO, "--yes"], check=False)

    log(f"\n> Creando release {tag}")
    notes_file = ROOT / ".tmp" / "release-notes.md"
    notes_file.parent.mkdir(parents=True, exist_ok=True)
    notes_file.write_text(build_notes(version, args.notes), encoding="utf-8")

    cmd = [
        "gh", "release", "create", tag,
        "--repo", REPO,
        "--title", f"Local OCR LLM {tag}",
        "--notes-file", str(notes_file),
        "--latest",
        *[str(a) for a in artifacts],
    ]
    run(cmd, capture=False)

    # 5. Verificar ---------------------------------------------------------
    log("\n> Verificando assets publicados")
    uploaded = release_assets(tag)
    expected = {a.name for a in artifacts}
    missing = expected - set(uploaded)
    for name in sorted(expected):
        log(f"    {'OK  ' if name in uploaded else 'FALTA'}  {name}")
    if missing:
        raise SystemExit(
            f"Faltan assets en la release: {sorted(missing)}\n"
            "No se borra ninguna release anterior."
        )

    # 6. Limpieza destructiva ---------------------------------------------
    if args.keep_old:
        log("\n> Se conservan las releases anteriores (--keep-old)")
    else:
        old = [r["tagName"] for r in list_releases() if r["tagName"] != tag]
        if not old:
            log("\n> No hay releases anteriores que borrar")
        else:
            log(f"\n> Borrando {len(old)} release(s) anterior(es)")
            for t in old:
                res = run(
                    ["gh", "release", "delete", t, "--repo", REPO, "--yes", "--cleanup-tag"],
                    check=False,
                )
                log(f"    {'borrada ' if res.returncode == 0 else 'ERROR   '} {t}")

    url = f"https://github.com/{REPO}/releases/tag/{tag}"
    log("\n" + "=" * 62)
    log(f"  Release {tag} publicada")
    log(f"  {url}")
    log("=" * 62)
    return 0


if __name__ == "__main__":
    sys.exit(main())
