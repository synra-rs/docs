---
title: "第一个插件"
description: "用 Rust 构建带原生界面的计数器，校验 Wasm 导入，测试可选设备权限。"
---

# 第一个插件

先做一个本地计数器。它显示宿主角色、语言、主题和设备权限。只要有一台运行[桌面应用](/zh/guide/installation)的电脑就能试用。

## 准备工具链

准备 Rustup 和本机链接器。作者 CLI 应与[当前应用的 Core 版本](https://github.com/synra-rs/synra/blob/main/scripts/native-revisions.ps1)配套。

```sh
rustup toolchain install 1.99.1 --profile minimal --component rustfmt,clippy --target wasm32-unknown-unknown
cargo +1.99.1 install synra-plugin-cli --git https://github.com/synra-rs/synra-core.git --rev e86f147a20225e4e4e62aeb8ae24b884de35a7f0 --locked
```

## 创建项目

```sh
synra-plugin new @your-scope/hello-synra --template native --dir hello-synra --title "Hello Synra"
cd hello-synra
```

| 模板 | 生成内容 |
| --- | --- |
| `native` | 有状态的 Wasm 组件，带计数器、宿主渲染页面和可选设备权限 |
| `headless`（默认） | 没有页面、不请求权限的后台组件 |

CLI 会生成独立 Rust 工作区，固定工具链和 SDK 版本。本示例可直接沿用生成的依赖。分发自己的插件前，请使用自己的作用域和发布者 ID。

## 构建与校验

```sh
cargo test
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

请提交生成的 `Cargo.lock`。CLI 将编译产物转换为 Wasm 组件，核对清单和导入，在 `dist/` 中准备包文件。最后一条命令在项目根目录生成 `plugin.synra`。

## 在原生应用中试用

1. 按 **Ctrl+3**，选择 `plugin.synra` 并核对安装信息。示例未签名，请只使用可信构建。
2. 点「安装并启用」，再点「打开插件」。默认授予可用的 `device:list` 权限。没有已配对设备时列表可以为空。
3. 点一次「增加一次」，刷新后确认计数仍为 1。关闭页面会结束本次会话。
4. 停用插件，取消可选的 `device:list` 权限后重新启用。再次打开页面时应提示未授权，计数器仍可用。

## 下一步

继续了解[目录结构](/zh/plugins/structure)、[清单](/zh/plugins/manifest)和[原生界面](/zh/plugins/ui)。想对照完整项目，可以参考 [Starter 源码](https://github.com/synra-rs/synra-plugin-starter)。
