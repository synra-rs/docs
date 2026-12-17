---
title: 目录结构
---

# 目录结构

## 源码布局

```text
hello-synra/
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
