# 观象 Android 版

观象安装包适用于 Android 8.0（API 26）及以上设备。使用受支持的较新版本系统 WebView。打开 APK 即可在支持侧载的 Android 手机上安装；新版安装包需要用同一签名才能保留既有应用数据直接更新。

**签名包构建路径**为 `dist/guanxiang-android.apk`。源码版本 2.0.0、版本代码 7，包名不变，正式发行必须使用首版签名。APK 内含网页、样式、术数引擎和许可证，通过 Android WebView 的固定 HTTPS 虚拟资源来源打开。排盘和本地档案可在飞行模式下使用。网络权限用于可选的 Notion 手动同步。用户在应用内明确连接自己的 HTTPS 网关后，WebView 放行该网关的两个 API 路径。断开时清除许可。

档案中的「导出文件」「导入文件」会打开 Android 系统文档选择器。只授权用户当次选择的文件，应用不申请存储权限。导出完成后可在系统文件管理器中将 JSON 发到另一台设备；使用新设备打开观象，进入档案选择导入即可。同编号、相同内容会跳过；同编号而内容不同会另存副本。直接覆盖安装可保留同一应用数据；卸载前可先做文件备份。

## 顶部触控与安全区

1.0 在 Android 15 强制边到边布局时，将系统安全区加在 WebView 的内部 padding，网页仍从屏幕原点绘制。专用高刘海模拟器报告顶部距离 51 px，旧版设置按钮物理点击 (395,20) 被系统状态栏截获。1.1 改为由外层 Android FrameLayout 负责系统栏、刘海和输入法内边距，WebView 只占剩余内容矩形，避免二次扣减。在同一配置下，新版 WebView 竖屏原点为 (0,51)，横屏为 (51,26)。1.2 将起盘、盘例和知识库设为独立页面。手机从起盘页面选择门类，提交后进入本次盘面。

Android 15 将面向 API 35 的应用窗口默认延伸至系统栏。按照官方对系统栏与屏幕缺口的处理建议，原生外层在每次方向和系统窗口变化时重新计算可触区域。[Android 边到边布局与系统嵌入区说明](https://developer.android.com/develop/ui/views/layout/edge-to-edge)

## 在 Linux 上重新构建

正式发版前先确认原签名文件完整且证书指纹匹配，缺失时不要运行构建脚本。

需要 Python 3、JDK 17 或 21、Android SDK Platform 35 和 Build Tools 35.0.0。可用 Android Studio 的 SDK Manager 或命令行管理器安装。将下面 `--sdk` 改为实际 SDK 根目录。

```bash
python3 -B android/build.py --sdk /path/to/android-sdk --output dist/guanxiang-android.apk
```

脚本用 aapt2 编译资源、javac 和 D8 编译 Activity，随后打入静态文件，按 4 字节对齐并签名。构建成功前会逐文件校验资产字节、APK 对齐和签名。首次构建为观象生成本机专用签名，保存在 `$XDG_DATA_HOME/guanxiang/signing/`；默认是 `~/.local/share/guanxiang/signing/`。请将这一目录安全备份，以便制作可覆盖安装的后续版本。项目和交付包中均不分发私钥与密码。

## 专用模拟器验收

需要 Android SDK Platform Tools 及一台专用于测试的 Android 模拟器。探针在独立 APK 中运行，向主机报告控件屏幕坐标，由主机发送真实触摸和系统返回键。下面的序列号须换成实际的专用模拟器，设备会生成合成盘例。

```bash
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe journey --orientation portrait
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe journey --orientation landscape
```

竖屏从起盘页逐爻指定，按一次提交后核对火地晋之风水涣。盘面中的“更多”与系统返回共用打开弹层时的取消逻辑，再返回时恢复访问该盘的页面。修改草稿重排会获得另一个盘面地址，刷新当前地址可再次看到该次结果。八字流程另测无效出生日期与 2032 壬子流年、丁卯大运。盘例检索后打开的盘，返回时恢复原搜索和验证筛选；术语从独立知识库查找。[Android 任务与返回栈](https://developer.android.com/guide/components/activities/tasks-and-back-stack)

若要检验原安装资料，先在干净的专用模拟器中运行下列序列。第一步用 1.3.2 原版保存带备注的盘例，第二步冷启动对照原记录，第三步覆盖安装本版并比较原 ID、日期、备注和全部起盘参数。

```bash
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk /path/to/guanxiang-1.3.2.apk --probe seed
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk /path/to/guanxiang-1.3.2.apk --probe seedcheck
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe journey --orientation portrait --require-upgrade-seed
```

六爻盘头依次呈现公历占时、农历、年月日时四柱及旬空。动卦的本、变卦名和各自宫位直接排在爻画上方；静卦仅列本卦，点本爻可读同位变爻。表后的「盘式」允许切换紧凑与镜像两种排法。展开神煞或长占问可读完整内容。

使用同一个已经完成上述旧版留档的专用模拟器，下面这条专项命令会点开旧盘，核对自定义规则及长占问，接着按录像九次输入晋变涣，实点镜像切换、静卦、全部本宫参照、卦名及三钱起卦。去掉 `--large` 即验证普通字号。

```bash
adb -s emulator-5596 shell wm size 320x720
adb -s emulator-5596 shell wm density 160
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe sixlines --orientation portrait --require-upgrade-seed --large
```

八字「岁运合参」在一张表上查看流年、大运和四柱。点「展开柱内细目」可读副星、星运、自坐、空亡、纳音和神煞。大运、流年、节月使用 Android 原生选择列表，当前节月的起止时间显示在盘中。应用内工作台设置可以放大盘面文字。

在 320、360 和 390 像素宽度分别运行下面两项检测。以下以 320 为例，运行普通字号和大字号各一次。专项探针用系统触摸选择 2042–2051 戊辰大运、2043 癸亥流年和第二节月惊蛰乙卯，并核对四柱始终一致。

```bash
adb -s emulator-5596 shell wm density 160
adb -s emulator-5596 shell wm size 320x760
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe pillars --orientation portrait
python3 -B android/device_test.py --sdk /path/to/android-sdk --serial emulator-5596 --apk dist/guanxiang-android.apk --probe pillars --orientation portrait --large
```

在六柱专项命令末尾加 `--print-preview`，可实际打开 Android 系统打印预览并通过系统返回，检查选定年月保持。

验收使用 Android 15 专用 x86_64 模拟器。实体 Android 手机、厂商 ROM、Android 8 真机、物理打印和真实 Notion 网关均未实测。[Android 本地 WebView 资源指南](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) · [签名验证说明](https://developer.android.com/tools/apksigner)
