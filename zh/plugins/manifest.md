---
title: Manifest
description: 声明 Wasm 组件、原生控件、事件范围和可选权限。
---

# Manifest

宿主在执行插件前读取 `manifest.json`，其中声明标识、运行文件和请求能力。

## 原生页面示例

```json
{
  "$schema": "https://synra-app.dev/schema/manifest/v1.json",
  "id": "@your-scope/hello-synra",
  "version": "0.1.0",
  "title": "Hello Synra",
  "publisher": { "id": "your-publisher-id" },
  "sdk": { "min": "0.2.0" },
  "wit": "synra:plugin@1.0.0",
  "runtime": {
    "headless": { "artifact": "plugin.wasm", "stateful": true },
    "view": { "protocol": 1, "entry": "overview", "bindings": ["increment"] }
  },
  "capabilities": [{ "cap": "device:list", "optional": true }]
}
```

安装并启用时会授予本机支持的权限，包括可选权限。

## 运行文件

`headless.artifact` 相对于包根目录解析。模板使用 `stateful: true` 在多次页面调用之间保留实例。
同一个 Wasm 组件实现 `view.entry` 并处理声明的交互绑定。后台插件可以省略 `view`。

页面必须声明整数 `view.protocol: 1`。即使 WIT 版本匹配，缺少页面协议版本或版本未知也会导致清单校验失败。
请在 [`view.components`](./ui.md) 中按宿主角色声明扩展控件。声明不会授予操作权限。
原生插件包使用单个组件，宿主拒绝独立的 HTML 页面包。

## 能力

每项请求能力应有具体用途。安装检查实际导入，执行检查当前授权与范围。
接收侧能力可授权接收端服务，不会因此增加可直接调用的原生函数。

可选功能按需要使用 `optional: true`，并处理拒绝。
声明能力不表示当前宿主或平台已经实现它。

例如，在上面的示例中，`device:list` 只用于显示设备列表。用户未授权时，页面仍能计数。其他能力与适用范围见[能力参考](/zh/reference/capabilities)。

## 动作与事件

`actions` 声明可调用动作，`events` 声明发出事件的模式，`handles` 声明接收选择器。
插件事件名称包含完整 scoped id：
`_plugin.@your-scope/hello-synra.ready`。

Verify 检查实际组件 ABI 和导入，不能证明所有动作分支及事件模式都实现正确。
仍需在真实宿主调用验证。

## 导航槽位

提供 `runtime.view` 的插件可在每个槽位声明一个入口。
`home.actions` 从首页打开插件自己的页面。`plugin.actions` 通过 `plugin.invoke` 触发本页操作。
把示例中的 `showFiles` 加入 `runtime.view.bindings`，并在根列中发布同名的 `ViewNode::header_action`。入口本身不授予文件权限。

```json
{
  "contributes": {
    "home.actions": [
      { "id": "transfer", "title": "Transfer", "icon": "arrow-left-right", "platforms": ["mobile"], "command": "open", "defaultVisible": true }
    ],
    "plugin.actions": [
      { "id": "files", "title": "Files", "icon": "folder", "platforms": ["mobile"], "command": "plugin.invoke", "binding": "showFiles" }
    ]
  }
}
```

升级时保持 ID 稳定。平台可选 `desktop`、`mobile` 或同时指定两者，不能重复。
图标可选 `application`、`arrow-left-right`、`folder`、`keyboard`。
在各语言的翻译对象中用 `homeAction` 和 `pluginAction` 提供本地化标题，最多 64 个字符。
首页入口默认隐藏，设置 `defaultVisible` 为真可建议默认显示。用户的选择优先。

## Schema 与版本对齐

使用[清单 schema](/schema/manifest/v1.json)获得编辑器校验，
再用匹配版本 CLI 的 verify 完成运行时相关检查。
当前 schema 作为开发契约维护，不能仅从 `v1` 路径推断不可变的发布兼容承诺。

保持 SDK、CLI 和宿主匹配。重建会移除过期签名，因此对最终包签名。

## 下一步

- [能力](/zh/reference/capabilities)。
- [编写逻辑](/zh/plugins/authoring)。
- [签名与打包](/zh/plugins/publishing)。
