# 观象 2.0 高保真交互原型

本分支提供独立的交互原型。下载 [观象.html](https://github.com/ShangGuanPeiYin/GuanXiang/raw/refs/heads/prototype/interactive/%E8%A7%82%E8%B1%A1.html)，用浏览器打开即可试用，无需安装或构建。操作步骤见 [使用说明](使用说明.txt)。

![从指定起卦、查看盘面到保存与查找的手机操作流程](手机流程.png)

## 构建

默认读取相邻的 `../GuanXiang` 应用工作树，已验证的基线为 [d716875](https://github.com/ShangGuanPeiYin/GuanXiang/tree/d71687567c1af2e7af4abf1712af63a877a56517)。也可将应用源码路径作为参数传给构建脚本。脚本读取原有排盘引擎、交互代码、图像和许可，内联到单个 HTML 文件。源码替换点发生变化时需要核对新版本。

```sh
git fetch origin main
git worktree add --detach ../guanxiang-source d71687567c1af2e7af4abf1712af63a877a56517
python3 build.py ../guanxiang-source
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
