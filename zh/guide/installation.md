---
title: "安装"
description: "在 Windows 和 Android 安装 Synra 应用，按需选择插件或从源码构建。"
---

# 安装

在每台设备上安装应用后即可配对。需要具体功能时，再选择相应的插件包。请使用来源可信、版本配套的构建。[原生应用仓库](https://github.com/synra-rs/synra)的 [native-revisions.ps1](https://github.com/synra-rs/synra/blob/main/scripts/native-revisions.ps1) 记录了配套的 Core 与插件版本。

| 文件 | 用途 |
| --- | --- |
| `Synra-0.1.0-windows-x64-setup.exe` | 在 Windows x64 电脑上运行 |
| Android APK | 安装到 arm64-v8a 手机或 x86_64 模拟器 |
| `.synra` 插件包（按需安装） | 在「插件」页导入，双端插件可同步到另一台设备 |

## Windows

1. 核对安装包来源。本地构建可能显示「未知发布者」。使用当前 Windows 账号运行安装程序。
2. 从开始菜单打开 Synra，允许应用在可信的专用网络通信。安装器不会添加防火墙规则或设置开机启动。
3. 按 **Ctrl+4** 进入设置，修改设备名称、语言或外观。在「系统入口」中查看托盘和登录启动选项。

安装器会检查所需的系统库。缺少 `VCRUNTIME140.dll` 时，安装或修复 Microsoft Visual C++ x64 运行库。缺少 `icuuc.dll` 时，更新或修复 Windows。

::: tip 从预览启动脚本切换
安装版默认使用 `%LOCALAPPDATA%\SynraNative`。带 `--profile` 的启动脚本可能使用另一份身份和资料。重新配对前先核对[数据位置](/zh/reference/paths)。
:::

### 桌面端快捷入口

| 快捷键 | 操作 |
| --- | --- |
| Ctrl+1 / Ctrl+2 | 首页与设备 |
| Ctrl+3 / Ctrl+4 | 插件与设置 |
| Ctrl+K | 搜索本机的设备、插件与设置 |
| Ctrl+Shift+Space | 系统快捷键可用时唤醒主窗 |

安装器会在 `synra` 协议空闲时注册入口。打开 `synra://share?text=Hello+Synra` 这样的链接后，
可在本机查看或复制文字。链接不会自动给其他设备发送内容。启动方可能记录链接，请勿在其中放入秘密。

## Android

最低支持 Android API 24。预览包使用 `com.synra.app.nativepreview`。保留资料需要使用相同应用 ID 和签名密钥覆盖安装。Release 构建使用 `com.synra.app`，未签名产物需先签名才能安装。

首次打开后，按提示允许访问局域网。发现设备和传输时，请保持应用在前台。在卓易通等兼容环境中，可从系统文件管理器打开 APK，另行检查系统分享面板是否可用。

## 从源码构建

准备 PowerShell 7、Rustup、MSVC C++ 工具和 Windows SDK。在一个空的父目录中执行以下命令，将两个工作区放在同级目录。

```powershell
git clone https://github.com/synra-rs/synra.git
git clone https://github.com/synra-rs/synra-core.git
Set-Location synra
$pins = ./scripts/native-revisions.ps1
git -C ../synra-core checkout --detach $pins.core
cargo run --locked -p synra-desktop
```

### Windows 安装包

退出应用后再打包。按[打包说明](https://github.com/synra-rs/synra/tree/main/packaging/windows)配置 `fxc`、`rc`、`dumpbin` 和 NSIS 3。安装包输出到 `target/windows/`。

```powershell
cargo fetch --locked --target x86_64-pc-windows-msvc
./scripts/windows-package.ps1 -TestInstall
```

### Android 预览包

按 [Android 构建指南](https://github.com/synra-rs/synra/tree/main/android)配置 JDK 21、Android SDK 和 NDK。在同一个 `synra` 目录运行，输出为 `android/app/build/outputs/apk/debug/app-debug.apk`。

```powershell
rustup toolchain install 1.99.1 --profile minimal --target aarch64-linux-android,x86_64-linux-android
./scripts/android.ps1
```
