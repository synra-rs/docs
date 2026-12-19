---
title: "Platform support"
description: "Compare the Windows GPUI host with the native Android Compose app."
---

# Platform support

The current [native app](https://github.com/synra-rs/synra) shares a Rust host across Windows and Android. The plugin supplies the interaction and can choose different controls for each role.

## Application builds

| Target | Current build |
| --- | --- |
| Windows x64 | Rust and GPUI, MSVC build, per-user NSIS installer |
| Android | Kotlin and Jetpack Compose with UniFFI, API 24+, arm64-v8a and x86_64 |
| Android compatibility layers | Check LAN access, clipboard, file providers and share targets inside the actual environment |
| Other desktop and Apple targets | These instructions cover no distribution for macOS, Linux or iOS. Generated bindings alone do not provide an app. |

## App features by platform

| Operation | Windows | Android |
| --- | --- | --- |
| Discover, pair, block | Device page | Home screen, foreground |
| Install and sync | Local packages, configured sources, peer sync | System picker, package intents, peer sync |
| Rename this device | Press Ctrl+4 to open Settings | Open local device settings |
| Accept a synced package | Confirm on Home | Confirm under Plugins |
| Native interface | GPUI controls | Jetpack Compose controls |
| Background operation | A working tray can keep the host running | The OS can suspend the app. Keep interactive panels visible. |

## Check before acting

Use `host::env_host_kind()` for the desktop or mobile role. Use `host::env_can` to check a current grant. The selected peer, foreground window and platform adapter still need to be available at execution time.

See [testing](/plugins/testing) and [installation](/guide/installation).
