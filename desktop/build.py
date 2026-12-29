"""Build portable Electron bundles from pinned, verified official release archives."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
import zipfile

ROOT=Path(__file__).resolve().parents[1]
VERSION="v45.6.0"
APP_VERSION=json.loads((ROOT/"desktop"/"package.json").read_text())["version"]
SHA256={"linux":"eff2a0a09060c5ab97420a0bcc00d23c43e704553f13d5d4407a42ffad6ac772",
        "win32":"db3d574a51ccedc5b113002b364a9f5d89def2764dc42f9c3bbcf4fb49759ce9"}
SITE_FILES=(ROOT/"scripts"/"runtime-assets.txt").read_text().splitlines()
def archive_for(platform,cache):
    name=f"electron-{VERSION}-{platform}-x64.zip"
    archive=cache/name
    if not archive.exists():
        with tempfile.NamedTemporaryFile(dir=cache,delete=False,suffix=".part") as fd:
            partial=Path(fd.name)
        try:
            subprocess.run(["curl","--fail","--location","--retry","2","--max-time","240",
                f"https://github.com/electron/electron/releases/download/{VERSION}/{name}","--output",str(partial)],check=True)
            verify(partial,platform)
            os.replace(partial,archive)
        finally:
            partial.unlink(missing_ok=True)
    verify(archive,platform)
    return archive
def verify(archive,platform):
    with archive.open("rb") as f:
        if hashlib.file_digest(f,"sha256").hexdigest()!=SHA256[platform]:
            raise ValueError(f"Electron archive SHA256 mismatch: {archive}")
def build(platform,cache,out):
    archive=archive_for(platform,cache)
    with tempfile.TemporaryDirectory(prefix="guanxiang-build-") as tmp:
        base=Path(tmp)/"Guanxiang";base.mkdir()
        with zipfile.ZipFile(archive) as runtime:
            runtime.extractall(base)
            if platform=="linux":
                for m in runtime.infolist():
                    mode=(m.external_attr>>16)&0o777
                    if mode:(base/m.filename).chmod(mode)
        appdir=base/"resources"/"app"
        appdir.mkdir()
        for name in ["package.json","main.cjs"]:shutil.copy2(ROOT/"desktop"/name,appdir/name)
        site=appdir/"site";site.mkdir()
        for name in SITE_FILES:
            destination=site/name
            destination.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(ROOT/name,destination)
        # A private checkout may have 0600 files. The installed system app runs
        # as an ordinary desktop user, so its public runtime must be readable.
        for entry in appdir.rglob("*"):
            entry.chmod(0o755 if entry.is_dir() else 0o644)
        (base/"resources"/"default_app.asar").unlink(missing_ok=True)
        if platform=="linux":
            (base/"electron").rename(base/"guanxiang-bin")
            (base/"chrome-sandbox").rename(base/"chrome-sandbox.official")
            shutil.copy2(ROOT/"desktop"/"launch-linux.sh",base/"guanxiang")
            (base/"guanxiang").chmod(0o755)
            target=out/"Guanxiang-linux-x64.tar.gz"
            with tempfile.NamedTemporaryFile(dir=out,delete=False) as fd: stage=Path(fd.name)
            try:
                with tarfile.open(stage,"w:gz",compresslevel=5) as tar:tar.add(base,arcname="Guanxiang")
                os.replace(stage,target)
            finally:stage.unlink(missing_ok=True)
        else:
            (base/"electron.exe").rename(base/"Guanxiang.exe")
            target=out/"Guanxiang-windows-x64.zip"
            with tempfile.NamedTemporaryFile(dir=out,delete=False) as fd: stage=Path(fd.name)
            try:
                with zipfile.ZipFile(stage,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
                    for f in sorted(base.rglob("*")):
                        if f.is_file():z.write(f,f.relative_to(base.parent))
                os.replace(stage,target)
            finally:stage.unlink(missing_ok=True)
        if platform=="linux" and shutil.which("dpkg-deb"):
            pkg=Path(tmp)/"debroot";(pkg/"opt").mkdir(parents=True)
            app=pkg/"opt"/"guanxiang";shutil.move(base,app)
            (app/"chrome-sandbox.official").chmod(0o4755)
            controls=pkg/"DEBIAN";controls.mkdir()
            (controls/"control").write_text(f"Package: guanxiang-studio\nVersion: {APP_VERSION}\nSection: utils\nPriority: optional\nArchitecture: amd64\nMaintainer: Guanxiang Studio <maintainer@localhost>\nDepends: libgtk-3-0 | libgtk-3-0t64, libnss3, libasound2 | libasound2t64, libx11-6, libgbm1\nDescription: Guanxiang offline chart studio\n")
            apps=pkg/"usr/share/applications";apps.mkdir(parents=True)
            (apps/"guanxiang.desktop").write_text("[Desktop Entry]\nType=Application\nName=观象\nName[en]=Guanxiang Studio\nExec=/opt/guanxiang/guanxiang\nTerminal=false\nCategories=Education;Utility;\n")
            package=out/"Guanxiang-linux-amd64.deb"
            subprocess.run(["dpkg-deb","-Zgzip","-z4","--root-owner-group","--build",str(pkg),str(package)],check=True)
            print(package,flush=True)
        target.chmod(0o644)
        print(target,flush=True)
if __name__=="__main__":
    # Stage public distributions inside a private temporary directory.
    os.umask(0o022)
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--platform",choices=["linux","win32","all"],default="all")
    cli.add_argument("--cache-dir",type=Path,default=Path.home()/".cache"/"guanxiang-electron")
    cli.add_argument("--output-dir",type=Path,default=ROOT/"dist")
    args=cli.parse_args()
    args.cache_dir.mkdir(parents=True,exist_ok=True)
    args.output_dir.mkdir(parents=True,exist_ok=True)
    for platform in SHA256 if args.platform=="all" else [args.platform]:
        build(platform,args.cache_dir,args.output_dir)
