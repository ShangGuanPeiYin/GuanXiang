"""Verify all runtime bundles against the same source tree; emit SHA256SUMS on success."""
import argparse
import hashlib
import json
from collections import Counter
import subprocess
import tarfile
import zipfile
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--dist", type=Path, default=ROOT / "dist")
cli.add_argument("--desktop-web", action="store_true", help="Verify only the three desktop packages and Web ZIP for a release without an APK.")
args = cli.parse_args()
dist = args.dist.resolve()
assets = (ROOT / "scripts/runtime-assets.txt").read_text().splitlines()
if len(set(assets)) != len(assets):
    raise ValueError("运行时白名单包含重复路径")
version = json.loads((ROOT / "desktop/package.json").read_text())["version"]
snapshot = ROOT / f"docs/runtime-sha256-{version}.txt"
source_files = {name: (ROOT / name).read_bytes() for name in assets}
source_sums = [f"{hashlib.sha256(data).hexdigest()}  {name}" for name, data in source_files.items()]
if sorted(snapshot.read_text().splitlines()) != sorted(source_sums):
    raise ValueError(f"运行资源与发行版 {version} 的冻结摘要不符：{snapshot.name}")
print(f"观象 {version}：{len(assets)} 项共享资源与冻结摘要一致", flush=True)
bundles = {
    "guanxiang-web.zip": "",
    "guanxiang-android.apk": "assets/",
    "Guanxiang-linux-x64.tar.gz": "Guanxiang/resources/app/site/",
    "Guanxiang-windows-x64.zip": "Guanxiang/resources/app/site/",
    "Guanxiang-linux-amd64.deb": "opt/guanxiang/resources/app/site/",
}
if args.desktop_web:
    if (dist / "guanxiang-android.apk").exists():
        raise ValueError("分平台校验目录中存在 APK，请对完整发行包执行默认校验")
    del bundles["guanxiang-android.apk"]
    print("仅校验桌面与 Web 四个包，未包含 Android。", flush=True)


def check_name(name, package):
    path = Path(name)
    if path.is_absolute() or ".." in path.parts or "\\" in name:
        raise ValueError(f"{package.name} 异常路径：{name}")
    blocked_parts = {"video", "videos", "私人参考", "私有参考", ".notion", ".env"}
    if any(part.lower() in blocked_parts for part in path.parts) or path.suffix.lower() in {".mp4", ".mov", ".mkv", ".webm", ".avi", ".apk"}:
        raise ValueError(f"{package.name} 包中包含视频、嵌套 APK 或私人资料路径：{name}")


def check_files(found, prefix, package):
    expected = {prefix + name for name in assets}
    actual = set(found)
    duplicates = [name for name, count in Counter(found).items() if count > 1]
    if actual != expected or duplicates:
        raise ValueError(f"{package.name} 运行资源集合不符，缺失 {sorted(expected - actual)}，多余 {sorted(actual - expected)}，重复 {duplicates}")


def verify_tar(stream, prefix, package):
    found = []
    with tarfile.open(fileobj=stream, mode="r|*") as archive:
        for member in archive:
            name = member.name.removeprefix("./")
            check_name(name, package)
            if not name.startswith(prefix) or member.isdir():
                continue
            found.append(name)
            relative = name[len(prefix):]
            if not member.isfile() or relative not in assets:
                raise ValueError(f"{package.name} 运行资源出现未授权条目：{name}")
            with archive.extractfile(member) as entry:
                if entry.read() != source_files[relative]:
                    raise ValueError(f"{package.name} 源码不匹配：{relative}")
    check_files(found, prefix, package)


digests = []
for filename, prefix in bundles.items():
    package = dist / filename
    if filename.endswith(".deb"):
        with subprocess.Popen(["dpkg-deb", "--fsys-tarfile", str(package)], stdout=subprocess.PIPE) as proc:
            verify_tar(proc.stdout, prefix, package)
            # Consume tar padding before waiting for dpkg-deb.
            for chunk in iter(lambda: proc.stdout.read(65536), b""):
                pass
            if proc.wait():
                raise ValueError(f"无法读取 {filename}")
    elif filename.endswith("tar.gz"):
        with package.open("rb") as source:
            verify_tar(source, prefix, package)
    else:
        with zipfile.ZipFile(package) as archive:
            entries = archive.infolist()
            for entry in entries:
                check_name(entry.filename, package)
            check_files([entry.filename for entry in entries if entry.filename.startswith(prefix) and not entry.is_dir()], prefix, package)
            if archive.testzip() is not None:
                raise ValueError(f"{filename} CRC 校验异常")
            for name in assets:
                if archive.read(prefix + name) != source_files[name]:
                    raise ValueError(f"{filename} 源码不匹配：{name}")
    with package.open("rb") as source:
        digests.append(f"{hashlib.file_digest(source, 'sha256').hexdigest()}  {filename}")
    print(f"{filename}: {len(assets)} 个运行资源与源码逐字节相同", flush=True)
with tempfile.NamedTemporaryFile(mode="w", dir=dist, encoding="utf-8", delete=False) as output:
    output.write("\n".join(digests) + "\n")
    staged = Path(output.name)
staged.chmod(0o644)
staged.replace(dist / "SHA256SUMS")
