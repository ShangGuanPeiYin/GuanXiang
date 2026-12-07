"""Build an offline static site ZIP and verify every embedded file."""
import argparse
from pathlib import Path
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", type=Path, default=ROOT / "dist/guanxiang-web.zip")
args = parser.parse_args()
target = args.output.resolve()
target.parent.mkdir(parents=True, exist_ok=True)
files = [ROOT / name for name in (ROOT / "scripts/runtime-assets.txt").read_text().splitlines()]
with tempfile.TemporaryDirectory(dir=target.parent) as td:
    artifact = Path(td) / "site.zip"
    with ZipFile(artifact, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for file in files:
            archive.write(file, file.relative_to(ROOT))
    with ZipFile(artifact) as archive:
        if archive.testzip() is not None:
            raise RuntimeError("ZIP 校验失败")
        for file in files:
            if archive.read(str(file.relative_to(ROOT))) != file.read_bytes():
                raise RuntimeError(f"打包资源不一致：{file.name}")
    artifact.replace(target)
print(f"{target}  {len(files)} files")
