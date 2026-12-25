---
title: "错误码"
description: "分别处理 Wasm 宿主调用错误、页面错误和传输结果不确定的情况。"
---

# 错误码

先确认失败调用的返回类型。按稳定错误码或枚举值处理，界面文案可能随语言或版本变化。

## 宿主调用

返回 `Outcome` 的 WIT 调用失败时，检查 `Outcome::Err(error)`。错误包含 `code`、`message` 和可选 `details`。[通用调用层](https://github.com/synra-rs/synra-core/blob/main/crates/synra-plugin-host/src/host_calls/errors.rs)定义了以下错误码。

| 错误码 | 处理建议 |
| --- | --- |
| `unknownFunction` | 核对导入名称、SDK 和宿主版本 |
| `capabilityDenied` | 检查清单、本机授权、目标范围和插件修订 |
| `rateLimited` | 降低调用频率，合并刷新 |
| `quotaExceeded` | 释放资源或减少请求量后再试 |
| `badArgument` | 修正输入、大小或格式 |
| `hostFailed` | 查看本机首条错误并检查底层服务 |
| `notImplemented` | 当前宿主未接入该操作，请禁用相应入口 |
| `sideEffectNotAllowed` | 将有副作用的操作从只读回调移到允许的交互中 |

适配器还会返回专用错误码。例如，Android 剪贴板手势失效会返回 `unavailable`，读取超过 1,024 个 UTF-8 字节的文字会返回 `tooLarge`。遇到未知错误码时提示操作未完成。

## 原生页面

[页面契约](https://github.com/synra-rs/synra-core/blob/main/wit/source/types.wit)通过 `ViewError` 表达页面操作失败。

| Rust 枚举 | 检查项 |
| --- | --- |
| `Unavailable` | 页面入口、运行实例和当前角色的控件支持 |
| `Stale` | 页面 ID 和请求序号，丢弃旧会话事件 |
| `Rejected` | 节点、绑定名、输入类型和当前状态 |

## 执行结果未知

操作成功后也可能发生超时或出现 `unconfirmed`。再次粘贴、发送按键或传文件前，先检查目标应用或接收插件。诊断记录只需保留必要的 ID 和状态，避免记录文件和剪贴板正文。

详见[事件](/zh/reference/events)和[故障排查](/zh/guide/troubleshooting)。
