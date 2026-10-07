#!/usr/bin/env python3
"""Create a source handoff archive without local credentials or build artifacts."""

from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED


ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / "Damoim-PWA-final-2026-09-21.zip"
PREFIX = "Damoim-PWA-final-2026-09-21"


def allowed(path: Path) -> bool:
    parts = path.parts
    if parts[0] == "_handoff" or path.suffix == ".zip":
        return False
    if any(part in {".git", ".idea", ".gradle", "node_modules", "build", "dist"} for part in parts):
        return False
    name = path.name
    if name.startswith(".env") and name != ".env.example":
        return False
    if name in {"application-secret.yml", "application-local-secret.yml"}:
        return False
    return True


paths = subprocess.check_output(
    ["git", "ls-files", "-co", "--exclude-standard", "-z"], cwd=ROOT
).split(b"\0")
files = sorted({Path(raw.decode()) for raw in paths if raw and allowed(Path(raw.decode()))})

with ZipFile(ARCHIVE, "w", ZIP_DEFLATED) as archive:
    for relative in files:
        path = ROOT / relative
        if path.is_file() and not path.is_symlink():
            archive.write(path, f"{PREFIX}/{relative.as_posix()}")

print(f"Created {ARCHIVE} with {len(files)} source files")
