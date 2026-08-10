"""
verify_integrity.py - Verificador independiente de firmas de Local OCR LLM.

Comprueba:
  1. La firma del propio JSON: SHA-256 del bloque canonico con signature=None.
  2. El SHA-256 del archivo original (si se pasa --original).
  3. El SHA-256 del Markdown de salida (si se pasa --markdown).

Uso:
    python verify_integrity.py documento.integrity.json
    python verify_integrity.py documento.integrity.json --original doc.pdf --markdown doc.md

Tambien acepta un JSON que contenga una LISTA de registros (modo lote,
usado por los tests de reproducibilidad).

Codigo de salida: 0 si todo verifica, 1 si algo falla, 2 en error de entrada.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path


def canonical_dumps(obj) -> bytes:
    """JSON canonico. Debe coincidir byte a byte con canonicalJsonStringify (JS)."""
    return json.dumps(
        obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False
    ).encode("utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_signature(record: dict) -> tuple[bool, str, str]:
    provided = record.get("signature")
    if not provided:
        return False, "(ausente)", ""
    stripped = dict(record)
    stripped["signature"] = None
    return provided == sha256_bytes(canonical_dumps(stripped)), provided, sha256_bytes(
        canonical_dumps(stripped)
    )


def check_record(record: dict, index: int | None = None) -> bool:
    tag = "" if index is None else f"[{index}] "
    ok, provided, expected = verify_signature(record)
    if ok:
        print(f"{tag}[OK]   firma valida  sha256={provided}")
    else:
        print(f"{tag}[FAIL] firma INVALIDA")
        print(f"{tag}       almacenada = {provided}")
        print(f"{tag}       recalculada= {expected}")
    return ok


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("integrity_file", type=Path, help="archivo .integrity.json")
    parser.add_argument("--original", type=Path, help="archivo original (pdf/imagen)")
    parser.add_argument("--markdown", type=Path, help="archivo .md generado")
    args = parser.parse_args(argv)

    if not args.integrity_file.exists():
        print(f"[ERROR] no existe {args.integrity_file}", file=sys.stderr)
        return 2

    try:
        payload = json.loads(args.integrity_file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"[ERROR] JSON invalido: {exc}", file=sys.stderr)
        return 2

    # Modo lote: lista de registros (validacion cruzada JS <-> Python)
    if isinstance(payload, list):
        print(f"Modo lote: {len(payload)} registros\n")
        all_ok = all(check_record(r, i) for i, r in enumerate(payload))
        print("\nResultado:", "OK" if all_ok else "FAIL")
        return 0 if all_ok else 1

    record = payload
    proc = record.get("processing", {})
    print(f"Registro   : {args.integrity_file.name}")
    print(f"  version  : {record.get('version')}   algoritmo: {record.get('algorithm')}")
    print(f"  timestamp: {record.get('timestamp')}")
    print(f"  original : {record.get('original', {}).get('name')}")
    print(f"  salida   : {record.get('output', {}).get('name')}")
    print(f"  modelo   : {proc.get('model')}   modo: {proc.get('mode')}")
    print(f"  plataforma: {proc.get('platform')}   app: {proc.get('appVersion')}")
    print()

    ok = check_record(record)
    print()

    for label, path, expected in (
        ("original", args.original, record.get("original", {}).get("sha256")),
        ("markdown", args.markdown, record.get("output", {}).get("sha256")),
    ):
        if path is None:
            continue
        if not path.exists():
            print(f"[FAIL] no existe {path}")
            ok = False
            continue
        actual = sha256_file(path)
        if actual == expected:
            print(f"[OK]   {label} coincide ({path.name})")
            print(f"       sha256 = {actual}")
        else:
            ok = False
            print(f"[FAIL] {label} NO coincide ({path.name})")
            print(f"       actual   = {actual}")
            print(f"       esperado = {expected}")
        print()

    print("Resultado:", "OK" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
