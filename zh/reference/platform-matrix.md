---
title: "平台支持"
description: "对照 Windows GPUI 宿主和 Android Compose 应用的功能与边界。"
---

# 平台支持

当前[原生应用](https://github.com/synra-rs/synra)的 Windows 和 Android 两端共用 Rust 宿主。插件负责交互逻辑，并按设备角色提供不同控件。

## 应用构建

| 平台 | 当前构建 |
| --- | --- |
| Windows x64 | Rust 与 GPUI，MSVC 构建，NSIS 按当前用户安装 |
| Android | Kotlin 与 Jetpack Compose，通过 UniFFI 连接宿主，API 24 及以上，arm64-v8a 与 x86_64 |
| Android 兼容环境 | 在实际环境中分别检查局域网、剪贴板、文件提供方和分享入口 |
| 其他桌面与 Apple 平台 | 本指南未提供 macOS、Linux 或 iOS 安装包。生成的语言绑定还需要对应的平台应用。 |

## 应用功能对照

| 功能 | Windows | Android |
| --- | --- | --- |
| 发现、配对、屏蔽 | 设备页 | 首页，保持前台 |
| 安装与同步 | 本地包、配置的来源、设备同步 | 系统选择器、外部导入、设备同步 |
| 修改设备名称 | 按 Ctrl+4 打开设置 | 打开「本机设置」 |
| 接收插件包 | 在首页确认 | 在「插件」页确认 |
| 原生界面 | GPUI 渲染控件 | Jetpack Compose 渲染控件 |
| 后台运行 | 托盘正常时可关窗保留宿主 | 系统可能挂起应用，交互时请保持页面可见 |

## 调用前检查

用 `host::env_host_kind()` 区分桌面与移动角色，用 `host::env_can` 检查当前授权。实际执行时，目标设备、前台窗口和平台适配器仍需可用。

详见[测试](/zh/plugins/testing)与[安装](/zh/guide/installation)。
