"""Install the app and a separate UI probe onto an explicitly selected Android emulator."""
import argparse
from pathlib import Path
import subprocess
import re
import tempfile
import zipfile
from build import ANDROID, run, signing_files

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--sdk", required=True, type=Path)
parser.add_argument("--apk", required=True, type=Path)
parser.add_argument("--serial", required=True)
parser.add_argument("--probe", choices=("journey","pillars","sixlines","content","touch","bazi","seed","seedcheck","cold"), default="journey")
parser.add_argument("--require-upgrade-seed", action="store_true")
parser.add_argument("--print-preview", action="store_true",help="在六柱专项中实触 Android 系统打印预览")
parser.add_argument("--large", action="store_true",help="使用应用大字号核验专业八字六柱")
parser.add_argument("--orientation", choices=("portrait","landscape"), default="portrait")
args = parser.parse_args()
if not args.serial.startswith("emulator-"):
    raise SystemExit("请选择专用 Android 模拟器。本测试会在该设备的观象档案中写入一条测试记录。")
sdk = args.sdk.resolve()
tools = sdk / "build-tools/35.0.0"
platform = sdk / "platforms/android-35/android.jar"
adb = [sdk / "platform-tools/adb","-s",args.serial]
key, password = signing_files()
with tempfile.TemporaryDirectory() as raw:
    temp=Path(raw)
    classes=temp/"classes"
    classes.mkdir()
    run("javac","-encoding","UTF-8","--release","8","-classpath",platform,"-d",classes,*sorted((ANDROID/"test").glob("*.java")))
    run(tools/"d8","--release","--min-api","26","--lib",platform,"--output",temp,*classes.rglob("*.class"))
    apk=temp/"probe.apk"
    run(tools/"aapt2","link","-I",platform,"--manifest",ANDROID/"test/AndroidManifest.xml","-o",apk)
    with zipfile.ZipFile(apk,"a",compression=zipfile.ZIP_DEFLATED) as archive:
        archive.write(temp/"classes.dex","classes.dex")
    aligned=temp/"aligned.apk"
    run(tools/"zipalign","4",apk,aligned)
    run(tools/"apksigner","sign","--ks",key,"--ks-key-alias","guanxiang","--ks-pass","file:"+str(password),aligned)
    run(*adb,"install","-r",args.apk)
    run(*adb,"install","-r",aligned)
    name="SixLinesProbe" if args.probe=="sixlines" else "JourneyProbe" if args.probe in ("journey","pillars") else "TouchProbe" if args.probe in ("touch","bazi") else "Probe"
    cmd=[str(x) for x in [*adb,"shell","am","instrument","-w","-e","orientation",args.orientation,
         "-e","print",str(args.print_preview).lower(),"-e","large",str(args.large).lower(),"-e","mode",args.probe,"-e","upgrade",str(args.require_upgrade_seed).lower(),"app.guanxiang.test/."+name]]
    lines=[]
    with subprocess.Popen(cmd,stdout=subprocess.PIPE,text=True) as proc:
        for line in proc.stdout:
            print(line.rstrip(),flush=True);lines.append(line)
            if line.startswith("INSTRUMENTATION_STATUS: hardwareBack="):
                run(*adb,"shell","input","keyevent","4")
            if line.startswith("INSTRUMENTATION_STATUS: clipboard="):
                windows=subprocess.check_output([str(x) for x in [*adb,"shell","dumpsys","input"]],text=True)
                for window in windows.splitlines():
                    if "clipboard" in window.lower() and "touchableRegion" in window:
                        print("SYSTEM CLIPBOARD WINDOW "+window.strip(),flush=True)
            point=re.fullmatch(r"INSTRUMENTATION_STATUS: tap=(\d+),(\d+)\s*",line)
            if point:run(*adb,"shell","input","tap",*point.groups())
        proc.wait(timeout=60)
    if "result=PASS" not in "".join(lines):
        raise SystemExit("设备盘面交互验证失败")
