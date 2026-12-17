---
title: 第一个插件
---

# 第一个插件

用 Rust 构建组件，在原生桌面应用中安装，分别体验拒绝和授予设备权限后的行为。

## 准备工具链

使用 Rustup 安装开发工具和 Wasm 编译目标。

```sh
rustup toolchain install 1.99.1 --profile minimal --component rustfmt,clippy --target wasm32-unknown-unknown
cargo +1.99.1 install synra-plugin-cli --git https://github.com/synra-rs/synra-core.git --rev d5b620937b511ee54af12a5117c8e1c3cd8e328a --locked
```

## 创建项目

```sh
synra-plugin new @your-scope/hello-synra --template native --dir hello-synra --title "Hello Synra"
cd hello-synra
```

| 模板 | 生成内容 |
| --- | --- |
| `headless`（默认） | 不申请权限的后台组件 |
| `native` | 有状态的组件、宿主渲染的页面和可选设备权限 |

生成的项目拥有独立工作区，已指定工具链与 SDK 修订。对外分享前，请在 `manifest.json` 中填写自己的发布者 ID。

## 构建与校验

```sh
cargo test
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

CLI 将 Cargo 输出转换成组件，检查导入，最后写入 `dist/`。建议提交 `Cargo.lock`，便于其他开发者复现依赖版本。

::: tip 本地安装
桌面应用使用 `.synra` 安装包。默认的 `.tgz` 格式用于注册表。
:::

## 安装并打开

在 Synra 的**插件**页选择 `plugin.synra` 并审核。示例没有签名，请只安装自己构建的包。

先不勾选 `device:list`，允许运行、启用并打开插件。点击增加一次，再刷新页面。计数应保持不变，页面不显示设备名。
停用插件后授予 `device:list`，重新启用并打开页面，就能看到配对设备。

## 下一步

- [目录结构](/zh/plugins/structure)。
- [编写逻辑](/zh/plugins/authoring)。
- [编写界面](/zh/plugins/ui)。
