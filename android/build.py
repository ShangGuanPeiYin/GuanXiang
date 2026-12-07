"""Build and verify the self-contained APK with local Android SDK tools."""
import argparse
import fcntl
import hashlib
import os
from pathlib import Path
import re
import secrets
import subprocess
import tempfile
import zipfile

ANDROID = Path(__file__).resolve().parent
ROOT = ANDROID.parent


def run(*args, **kwargs):
    return subprocess.run([str(arg) for arg in args], check=True, **kwargs)


def signing_files():
    directory = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local/share")) / "guanxiang/signing"
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    key = directory / "local.p12"
    password = directory / "local.pass"
    with (directory / "build.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if key.exists() and password.exists():
            return key, password
        if key.exists() or password.exists():
            raise RuntimeError("本机签名文件不完整，请恢复之前的密钥和口令。")
        with tempfile.TemporaryDirectory(dir=directory) as raw:
            temp = Path(raw)
            secret = temp / "pass"
            secret.write_text(secrets.token_urlsafe(36) + "\n")
            run("keytool", "-genkeypair", "-keystore", temp / "key.p12", "-storetype", "PKCS12",
                "-alias", "guanxiang", "-storepass:file", secret, "-keyalg", "RSA", "-keysize", "3072",
                "-validity", "10000", "-dname", "CN=Guanxiang Local Build")
            for private in (secret, temp / "key.p12"):
                private.chmod(0o600)
            (temp / "key.p12").replace(key)
            secret.replace(password)
    return key, password


def assets():
    manifest=(ROOT / "scripts/runtime-assets.txt").read_text(encoding="utf-8")
    names={line.strip() for line in manifest.splitlines() if line.strip() and not line.lstrip().startswith("#")}
    referenced = set(re.findall(r'(?:src|href)="([^"#]+)"', (ROOT / "index.html").read_text()))
    if referenced - names:
        raise ValueError("页面引用尚未列入发行资产清单：" + ", ".join(sorted(referenced - names)))
    for name in sorted(names):
        file = (ROOT / name).resolve()
        if ROOT not in file.parents or not file.is_file():
            raise ValueError("应用资源无效或缺失：" + name)
        yield name, file


def build(sdk, output):
    platform = sdk / "platforms/android-35/android.jar"
    tools = sdk / "build-tools/35.0.0"
    output.parent.mkdir(parents=True, exist_ok=True)
    key, password = signing_files()
    with tempfile.TemporaryDirectory(dir=output.parent) as raw:
        temp = Path(raw)
        classes = temp / "classes"
        classes.mkdir()
        compiled = temp / "res.zip"
        unsigned = temp / "unsigned.apk"
        run(tools / "aapt2", "compile", "--dir", ANDROID / "res", "-o", compiled)
        run(tools / "aapt2", "link", "-I", platform, "--manifest", ANDROID / "AndroidManifest.xml",
            "-o", unsigned, compiled)
        run("javac", "-encoding", "UTF-8", "--release", "8", "-classpath", platform,
            "-d", classes, *sorted(ANDROID.glob("*.java")))
        run(tools / "d8", "--release", "--min-api", "26", "--lib", platform, "--output", temp,
            *sorted(classes.rglob("*.class")))
        web = list(assets())
        with zipfile.ZipFile(unsigned, "a", compression=zipfile.ZIP_DEFLATED) as archive:
            archive.write(temp / "classes.dex", "classes.dex")
            for name, file in web:
                archive.write(file, "assets/" + name)
        aligned = temp / "aligned.apk"
        signed = temp / "signed.apk"
        run(tools / "zipalign", "-f", "4", unsigned, aligned)
        run(tools / "apksigner", "sign", "--ks", key, "--ks-key-alias", "guanxiang",
            "--ks-pass", "file:" + str(password), "--v4-signing-enabled", "false", "--out", signed, aligned)
        run(tools / "zipalign", "-c", "4", signed)
        run(tools / "apksigner", "verify", "--verbose", signed)
        with zipfile.ZipFile(signed) as archive:
            for name, file in web:
                if archive.read("assets/" + name) != file.read_bytes():
                    raise ValueError("打包过程中前端源文件变化，请重新构建：" + name)
        signed.replace(output)
    print(output, hashlib.sha256(output.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=ROOT / "dist/guanxiang-android.apk")
    args = parser.parse_args()
    build(args.sdk.resolve(), args.output.resolve())
