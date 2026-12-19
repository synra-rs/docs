---
title: "Installation"
description: "Install Synra on Windows and Android, choose optional plugins or build from source."
---

# Installation

Install the app on each device to pair them. Add plugins for the features you want. Use matching builds from a trusted source. The [native application repository](https://github.com/synra-rs/synra) records the matching Core and plugin revisions in [native-revisions.ps1](https://github.com/synra-rs/synra/blob/main/scripts/native-revisions.ps1).

| File | Where to use it |
| --- | --- |
| `Synra-0.1.0-windows-x64-setup.exe` | Run on a Windows x64 PC |
| Android APK | Install on an arm64-v8a phone or an x86_64 emulator |
| Optional `.synra` package | Import under Plugins and sync to a peer for two-device features |

## Windows

1. Check the source of the installer. Local builds can show an unknown publisher. Run the installer under your own Windows account.
2. Open Synra from Start and allow communication on your trusted private network. The installer leaves firewall rules and login startup unchanged.
3. Press **Ctrl+4** to change the device name, language or theme. The tray and login options are under **Windows integration**.

The installer checks required system libraries. If `VCRUNTIME140.dll` is missing, install or repair the Microsoft Visual C++ x64 runtime. For `icuuc.dll`, update or repair Windows.

::: tip Switching from a preview shortcut
The installed app uses `%LOCALAPPDATA%\SynraNative`. A shortcut with `--profile` can open a different identity. Check [data locations](/reference/paths) before pairing again.
:::

### Navigate the desktop

| Shortcut | Action |
| --- | --- |
| Ctrl+1 / Ctrl+2 | Home and devices |
| Ctrl+3 / Ctrl+4 | Plugins and settings |
| Ctrl+K | Search local devices, plugins and settings |
| Ctrl+Shift+Space | Restore the window when the system shortcut is available |

The installer registers the `synra` protocol if available. A link like
`synra://share?text=Hello+Synra` opens a local review. Choose to view or copy the text.
Nothing is sent to a peer automatically. Avoid secrets in links as the launching application may log them.

## Android

The app requires Android API 24 or later. Preview APKs use `com.synra.app.nativepreview`. Update with the same application ID and signing key to keep local data. The unsigned release build uses `com.synra.app` and requires signing before installation.

Open Synra and grant local network access when asked. Keep the app in the foreground during discovery and transfers. On compatibility layers such as 卓易通, open the APK from the system file manager and check the share sheet separately.

## Build from source

Use PowerShell 7, Rustup, MSVC C++ tools and the Windows SDK. Start in an empty parent directory. The following commands put the matching workspaces side by side.

```powershell
git clone https://github.com/synra-rs/synra.git
git clone https://github.com/synra-rs/synra-core.git
Set-Location synra
$pins = ./scripts/native-revisions.ps1
git -C ../synra-core checkout --detach $pins.core
cargo run --locked -p synra-desktop
```

### Windows installer

Exit the app before packaging. Follow the [packaging instructions](https://github.com/synra-rs/synra/tree/main/packaging/windows) to put `fxc`, `rc`, `dumpbin` and NSIS 3 on your path. The setup program appears under `target/windows/`.

```powershell
cargo fetch --locked --target x86_64-pc-windows-msvc
./scripts/windows-package.ps1 -TestInstall
```

### Android preview APK

Set up JDK 21, the Android SDK and NDK as described in the [Android build guide](https://github.com/synra-rs/synra/tree/main/android). Run from the same `synra` directory. The output is `android/app/build/outputs/apk/debug/app-debug.apk`.

```powershell
rustup toolchain install 1.99.1 --profile minimal --target aarch64-linux-android,x86_64-linux-android
./scripts/android.ps1
```
