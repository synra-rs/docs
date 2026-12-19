---
title: "插件事件"
description: "路由原生组件事件，区分本地入队、远端执行与收到回执。"
---

# 插件事件

用 `events` 声明发出的事件名与负载，用 `handles` 声明接收选择器，申请相应[权限](/zh/reference/capabilities)并实现 `on_event`。宿主提供事件上下文。页面按钮通过 `views::Guest::interact` 单独交互。

## 事件名称与路由

| 调用或事件 | 约定 |
| --- | --- |
| `host::event_emit` | 本机发出属于自己命名空间的声明事件，如 `_plugin.@acme/notes.ready` |
| `host::device_send` | 向指定的已配对设备发送声明事件，对端需要运行中的处理器及匹配的订阅权限 |
| `_synra.device.changed` | 本机变化提示，负载为空对象，多次变化可能合并，收到后重新读取 `device_list` |
| `_synra.plugin.status.checked` | 插件状态查询的私有结果 |
| `_synra.action.completed` | 宿主动作的私有结果，绑定发起请求的插件实例 |

`_plugin.` 后必须包含完整的作用域和包名。事件名最多 240 个 ASCII 字节。插件不能冒用 `_synra.` 或其他插件的命名空间。

## 匹配回执

需要确认远端结果时，由插件在请求和回复中约定相同的请求 ID。

1. 发送端先生成请求 ID，记录目标、操作和本机期限，再调用 `device_send`。
2. 接收端检查事件信封的 `from`、`senderPluginId` 和 `event`，再校验 `payload`。宿主动作凭据与原始插件请求 ID 分开保存。
3. 按凭据、设备和动作匹配私有结果。使用原始插件请求 ID 回复原设备，发送端丢弃过期、重复或不匹配的回执。

发送成功仅表示本机队列已接收。没有按时收到回复时，远端执行结果仍然未知。重试前应核对目标状态，避免重复执行。

## 同步前检查对端

`host::device_plugin_status` 返回请求 ID。私有结果需要匹配同一目标和可见页面。可能状态包括 `missing`、`awaitingConsent`、`disabled`、`permissionRequired` 和 `enabled`。

只有明确收到 `missing`，才能在用户再次操作时返回 `ViewEffect::request_sync(ticket)`。该一次性凭据会打开宿主确认页。取消后需要重新检查，超时和报错均不能作为缺包凭据。
