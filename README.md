# 观象 2.0 高保真交互原型

本地开发测试用，独立于应用仓库。交付文件的操作说明见 [使用说明](使用说明.txt)。

## 构建

默认读取相邻的 `../GuanXiang` 工作树，已验证的基线为 `d716875`。也可将原仓库路径作为参数传给构建脚本。脚本读取原有排盘引擎、交互代码、图像和许可，内联到单个 HTML 文件。源码替换点发生变化时需要核对新版本。

```sh
python3 build.py
```

应用使用独立的 `guanxiang.prototype.` 存储前缀，禁用网络连接。随附的 display.woff 为 Noto Serif CJK SC Bold 的子集，许可见 font-license.txt。可选的 make_font.py 需要系统字体及 fontTools。

## 浏览器验证和截图

使用 Node.js、Playwright 和系统 Chromium。测试将本地文件内容交给隔离的浏览器上下文，禁止访问外部资源。支持直接打开本地文件的设备可用 `TEST_FILE_URL=1` 运行检查。

```sh
node check.cjs 观象.html 320 390 768 1024 1440
SCALE=2 DETAIL=1 DEMO_TIME=2026-06-10T09:36:00+08:00 node capture.cjs ../scratch/retina 390x844 1440x900
node overview.cjs ../scratch/retina
python3 package.py
```

截图使用固定演示时间。实际原型默认取打开时的北京时间。检查包括改爻、放大、闰日换月、三钱重摇、按卦名起卦、盘例保存与重载、知识库、六十四卦查询和 13 门示例成盘。
