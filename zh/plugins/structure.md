---
title: 目录结构
description: 查看 Rust 插件的组件入口、原生页面、事件处理和打包文件。
---

# 目录结构

## 源码布局

```text
hello-synra/
├─ .gitignore
├─ README.md
├─ Cargo.toml
├─ Cargo.lock
├─ rust-toolchain.toml
├─ manifest.json
└─ src/
   ├─ lib.rs
   └─ view.rs
```

`native` 模板生成独立 Rust 工作区，Cargo 首次构建时生成锁文件。
工具链文件指定编译器与 Wasm 目标。`src/lib.rs` 实现插件入口并导出组件。
`src/view.rs` 保存页面状态并处理交互。`headless` 模板省略页面模块。

## 分离页面与事件处理

页面随用户打开和关闭。已启用的插件在页面关闭后仍可处理获准的后台事件。需要双端通信时，可以将事件处理从页面模块中分离出来。

- 在 `view.rs` 中管理当前页面的输入、设备选择和交互状态。
- 在 `on_event` 中校验事件来源和负载。逻辑较多时，可单独创建 `events.rs`。
- 将请求与回执的匹配规则写成独立函数，测试超时、重复和设备不匹配的情况。

## 包布局

```text
dist/
├─ manifest.json
├─ plugin.wasm
└─ signature.json
```

CLI 将编译后的 `cdylib` 转换为 `plugin.wasm`。签名后才有 `signature.json`。
构建目录还包含本地构建信息。用 `synra-plugin pack --dir dist --out plugin.synra`
只打包清单、组件和可选签名。

## 运行数据

使用宿主管理的插件存储保存运行数据。升级会替换插件包并保留插件数据。
签名私钥应保存在工程之外。

## 下一步

- [Manifest](/zh/plugins/manifest)。
- [编写逻辑](/zh/plugins/authoring)。
- [测试](/zh/plugins/testing)。
