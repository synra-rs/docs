---
title: "能力"
description: "对照原生 SDK 调用、接收端动作与清单权限。"
---

# 能力

在 `manifest.json` 中声明能力。宿主会核对组件导入与声明，运行时还会检查当前设备的授权、范围和调用上下文。[安装并启用](/zh/guide/plugins)一次授予全部可用权限。插件在某能力缺失时仍能工作，才将其标记为可选。

## 设备与事件

| 能力 | 用途 |
| --- | --- |
| `device:list` | 查询已配对且未屏蔽的设备和在线状态 |
| `device:send:<UUID>` 或 `device:send:*` | 指定单台设备或允许逐次选择任一符合条件的目标 |
| `event:subscribe:_synra.device.changed` | 配合 `device:list` 和 `handles`，收到本机变化提示后重新查询列表 |
| `event:emit:_plugin.@acme/notes.ready` | 在本机发出属于本插件的声明事件 |
| `event:subscribe:_plugin.@acme/notes.*` | 通过 `handles` 与 `on_event` 接收匹配事件 |

发送通配范围允许逐次向单台设备调用。当前原生宿主不提供通用广播。查询对端插件状态也要检查 `device:list` 与目标发送权限。

## 文字与文件

| 能力 | 原生行为 |
| --- | --- |
| `platform:read-clipboard` | Android 在前台按钮交互中读取一次文字 |
| `platform:write-clipboard` | Windows 处理定向写入请求，Android 接受与当前手势匹配的回复 |
| `platform:paste-clipboard` | Windows 在获准写入后模拟 Ctrl+V |
| `platform:read-selection` | 请求读取 Windows 前台选区 |
| `platform:share-selection` | 允许直接回传选区，浏览器 Ctrl+C 兜底还需 `platform:simulate-keys` |
| `file:transfer:send` | 向绑定目标发送已确认文件 |
| `file:transfer:selection` | 配合发送权限，将 Windows 资源管理器选中的单个文件发送给直接请求方 |
| `file:transfer:read` | 查询本插件的收发任务和进度 |
| `file:transfer:receive` | 声明并授权接收同一插件的文件，普通推送仍需用户确认 |
| `file:transfer:cancel` | 取消本插件的任务 |
| `file:private:list` | 分页列举本插件的文件、查询详情 |
| `file:private:import` | 使用宿主批准的一次性句柄导入 |
| `file:private:export` | 在 Android 上由用户选择另存位置 |
| `file:private:reveal` | 在 Windows 上定位本机副本 |
| `file:private:remove` | 删除本插件的本机副本 |

手机与电脑分别授权。文件发送还会核对配对目标与发送范围。`platform:paste-clipboard` 等接收端能力允许宿主执行相应行为，插件不会因此获得可随意调用的粘贴函数。

## 输入与本地服务

| 能力 | 范围 |
| --- | --- |
| `device:input` | 手机发起输入会话，要求已配对且拥有目标发送权限 |
| `platform:control-pointer` | Windows 接收指针控制，授权后建立连接无需每次再弹窗 |
| `platform:simulate-keys` | 在 Windows 前台窗口执行支持的快捷键 |
| `platform:open-url` | 通过默认浏览器打开经校验的 HTTPS 链接 |
| `platform:open-path` | 请求启动已登记应用，本机需确认 |
| `storage:local:read`、`storage:local:write` | 读写本插件的私有存储 |

可对照 [WIT 声明](https://github.com/synra-rs/synra-core/blob/main/wit/source/host.wit)和[原生宿主映射](https://github.com/synra-rs/synra/blob/main/crates/host/src/live/plugins/capabilities.rs)。SDK 中可能包含当前宿主未接入的能力。即使 `host::env_can` 通过，也要处理[调用失败](/zh/reference/errors)。
