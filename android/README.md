# 观象 Android 版

观象 2.1.0 的包名为 `app.guanxiang.studio`，版本代码为 8。安装包为 `dist/guanxiang-android.apk`，支持 Android 8.0（API 26）及以上设备。请保持系统 WebView 为受支持的较新版本。

## 安装或更新

- 首次安装时，在设备上打开 APK 并按系统提示操作。
- 已装 2.0.0 开发测试版的用户可以直接更新。建议先将盘例导出为 JSON 备份。
- 已装 1.3.2 等旧签名版本的用户，请先到「盘例」导出备份，确认文件保存成功，再卸载旧版并安装 2.1.0，最后导入 JSON。卸载会清除本机盘例和设置，不能直接从旧签名版覆盖安装。

本次沿用 2.0.0 开发测试版证书，SHA-256 指纹为 `57fdd5dc05ad46f7fcb22793b30a24e72fd2cb43b73b05ced56969b099844c87`。证书指纹用于确定签名身份，不同于每版随安装包内容变化的文件校验和。

## 操作与数据

从「排盘」选择门类。手动起卦时点爻线切换阴阳，点右侧圆圈切换动静，动爻标红。点「排盘」后才显示对盘。点本卦爻线可查详情或改爻。编辑占问与笔记后，使用底部的「保存」存入盘例。需要更改时间时，返回起卦页点日期。

网页和排盘引擎均打包在 APK 内。WebView 通过固定的本地 HTTPS 虚拟来源读取资源，离线也能排盘、保存和查阅盘例。网络权限仅用于可选的 Notion 手动同步，连接后只允许访问用户指定的 HTTPS 网关的状态及盘例接口，断开时清除网关许可。

「导出文件」「导入文件」使用 Android 系统文档选择器，应用不申请存储权限。同编号、同内容的重复盘例会跳过，同编号但内容不同的会另存为副本。系统返回键先关闭弹窗，再退回上一页。原生窗口的外层容器处理系统栏、刘海和输入法安全区。

## 在 Linux 上重新构建

需要 Python 3、JDK 17 或 21、Android SDK Platform 35 和 Build Tools 35.0.0。以已安装的 SDK 根目录替换下列路径。

发行前应在构建机的 `$XDG_DATA_HOME/guanxiang/signing/` 目录恢复同一份 `local.p12` 和 `local.pass`。未设置 `XDG_DATA_HOME` 时默认在 `~/.local/share` 下查找。请离线安全备份这两个文件，不要提交至仓库或随 APK 分发。若两者都缺失，脚本会生成另一把本机密钥，生成的 APK 不能覆盖安装已有版本。正式构建前先核对密钥，在构建后复核下方输出中的证书指纹。

```bash
SDK=/path/to/android-sdk
APK=dist/guanxiang-android.apk
TOOLS="$SDK/build-tools/35.0.0"
python3 -B android/build.py --sdk "$SDK" --output "$APK"
"$TOOLS/apksigner" verify --verbose --print-certs "$APK"
"$TOOLS/zipalign" -c 4 "$APK"
"$TOOLS/aapt2" dump badging "$APK"
```

脚本使用 aapt2 打包资源，javac 和 D8 编译 Activity，随后嵌入静态资源，按 4 字节对齐并签名。输出前会校验应用资产字节、APK 对齐和签名。

## 专用模拟器验收

以下为可选设备验收步骤，需要 Android SDK Platform Tools 和专用 Android 模拟器。以实际模拟器序列号替换 `emulator-5596`。探针单独编译和安装，设备会生成合成测试数据。不要使用存有个人资料的设备。以下命令需在同一签名环境中运行。

```bash
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$APK" --probe journey
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$APK" --probe journey --orientation landscape
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$APK" --probe sixlines --large
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$APK" --probe pillars
```

如需检验从同签名 2.0.0 测试版升级，可先在干净模拟器上运行以下命令。验证目标包括原盘例编号、时间、占问、备注和起盘参数。

```bash
OLD=/path/to/guanxiang-2.0.0-test.apk
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$OLD" --probe seed
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$OLD" --probe seedcheck
python3 -B android/device_test.py --sdk "$SDK" --serial emulator-5596 --apk "$APK" --probe journey --require-upgrade-seed
```

历史探针 `touch`、`bazi` 和 `content` 为更早的界面保留，本版使用 `journey`、`sixlines` 和 `pillars`。本次构建环境未连接模拟器或实体设备，设备上的实际升级、文件选择器、系统打印以及 Notion 服务尚未实测。

[Android 本地 WebView 资源](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) · [签名验证](https://developer.android.com/tools/apksigner) · [系统栏和安全区](https://developer.android.com/develop/ui/views/layout/edge-to-edge)
