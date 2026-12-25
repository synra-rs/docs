---
title: 编写逻辑
description: 用 Rust SDK 区分设备角色、匹配事件回执、传输文件和处理输入会话。
---

# 编写逻辑

实现 SDK 的 guest traits，并通过 `synra_plugin_sdk::export!` 导出。
实际效果使用宿主导入，纯业务逻辑保持可独立测试。

## 入口

| 入口 | 用途 |
| --- | --- |
| `activate` / `deactivate` | 获取与释放插件拥有的状态 |
| `migrate` | 处理插件数据模式变化 |
| `on_tick` | 在宿主预算内执行定时工作 |
| `on_event` | 接收路由事件 |
| `can_handle` / `execute` | 匹配并执行分享输入 |
| `invoke` | 执行声明动作 |

即使部分处理器返回中性结果，也需要完整组件 world。
不要生成第二份绑定 world 或手写原始导出。

## 构建完整包

```sh
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

CLI 使用 `wasm32-unknown-unknown`，随后编码并校验组件。
构建先在临时目录中准备完整包，再替换 `dist/`。重建失败时保留上一份包。
原生页面随组件一起编译。需要签名时，请在[打包前签名](/zh/plugins/publishing)。

## 选择宿主角色

通过 `host::env_host_kind()` 选择桌面或手机流程。同一个插件在两端运行，分别使用本机支持的可选权限。
实际调用前检查授权。页面的 `read` 回调应避免产生外部效果。

```rust
use synra_plugin_sdk::host;

fn can_request_file() -> bool {
    host::env_host_kind() == "desktop"
        && host::env_can("file:transfer:selection")
        && host::env_can("file:transfer:send")
}
```

这只是初步判断。宿主还会检查当前配对发送方、设备访问范围、前台窗口和平台支持。

## 发送事件与匹配回执

在 `events` 中声明负载，`handles` 中声明接收选择器，`capabilities` 中声明权限。
点击按钮时生成请求 ID，记录选中设备和期限，再用 `host::device_send` 发送声明过的事件。
返回成功表示已在本地入队。在 `on_event` 中处理回复，丢弃不匹配或重复的回执。

接收端要关联本机动作凭据和远端请求。收到私有完成事件时，先核对设备、凭据、动作与期限，再回复对端。详见[事件](/zh/reference/events)。

## 发送文件

| 来源 | 调用 | 成功返回 |
| --- | --- | --- |
| 用户通过选择器指定文件 | 在同一次交互中调用 `host::transfer_send(handle)` | 传输任务 ID |
| 对端请求获取前台资源管理器选区 | 在处理本次定向事件时调用 `transfers::selection()` | 用于匹配私有完成事件的请求 ID |

选择器句柄只能消费一次，调用后保留传输任务 ID。用 `host::transfer_status(id)` 查询
`state`、`acknowledged` 和 `total`。调用 `host::transfer_cancel(id)` 后仍需检查终态，文件可能已经送达。

通过 [主动获取控件](/zh/plugins/ui#主动获取文件) 向已配对设备发送本插件的事件。请求端需要 `device:list`、
目标发送权限、`file:transfer:read`、`file:transfer:receive` 和 `file:transfer:send`。响应端需启用相同版本的插件，并授予
`file:transfer:selection`、`file:transfer:send`、设备列表和目标发送权限。

本次连接只接收 30 秒内提议的单个普通文件，上限 256 MiB。组件无法取得文件内容和本地路径。
调用 `host::transfer_status(handle)` 读取 `state`、`received` 和 `total`，用 `host::transfer_cancel(handle)` 取消。
只有本机任务返回 `completed` 才表示文件已校验并保存。其他来件仍由用户确认。

## 管理私有副本

普通推送只交给相同 ID 的插件。接收端必须声明并获得 `file:transfer:receive`。用户暂缓后可从首页继续确认。取消任务另需 `file:transfer:cancel`。

用 `files::list(None)` 读取最多 32 项，将返回的 `next` 传给下一次调用。用 `files::FileId::from_saved` 包装条目 ID，再调用 `info`、`remove` 或由用户点击触发 `export`、`reveal`。导出请求成功只表示系统已受理。删除前请用户确认。每个空间最多保存 4096 份文件，总计 1 GiB。

## 本地状态与输入会话

用本插件的本地存储持久化数据。迁移时处理好中断和重复尝试。
当前原生宿主未接入安全存储与广播，请避免依赖这些导入。

在手机上通过用户操作发起输入会话，要求 `device:input` 和目标发送权限。
接收端插件正在运行且获得 `platform:control-pointer` 时，有效请求无需再次弹窗。
停止、失焦、断连或撤权时请释放手势捕获。

- [编写界面](/zh/plugins/ui)。
- [测试](/zh/plugins/testing)。
- [能力](/zh/reference/capabilities)。
