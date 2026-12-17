---
title: 编写界面
---

# 编写界面

Wasm 组件返回一棵控件树，桌面应用将其映射为原生控件。插件只需依赖 Rust SDK。

## 声明页面

使用 `native` 模板。在清单的 `runtime` 字段声明页面入口和页面能发出的本地交互名称。

```json
{
  "headless": { "artifact": "plugin.wasm", "stateful": true },
  "view": { "entry": "overview", "bindings": ["increment"] }
}
```

入口和绑定名长度为 1 到 64 个字符，可使用 ASCII 字母、数字、点、下划线和连字符。
最多声明 64 个不同的绑定。本地绑定不会自动成为可远程调用的动作。

## 渲染计数器

实现 `synra_plugin_sdk::views::Guest`，通过 `synra_plugin_sdk::export!(Plugin, views)` 导出。
以下小例子展示树结构，请让节点编号与实际交互处理函数保持一致。

```rust
use synra_plugin_sdk::views::{ViewNode, ViewTree};

fn counter(count: u32) -> ViewTree {
    ViewTree {
        root: 1,
        nodes: vec![
            ViewNode::column(1, vec![2, 3]),
            ViewNode::status(2, format!("Count · {count}")),
            ViewNode::button(3, "Increment", "increment", true),
        ],
    }
}
```

每个节点拥有稳定且唯一的编号，子节点按显示顺序排列。宿主提供列、段落、状态标签、按钮、单行输入框和文件选择控件，渲染前会校验整棵树。

## 处理交互

| 回调 | 职责 |
| --- | --- |
| `open` | 检查入口，保存页面 ID、语言和主题 |
| `read` | 返回新的页面快照，避免产生外部效果 |
| `interact` | 修改状态前检查页面、节点、绑定名和请求编号 |
| `close` | 释放页面资源，拒绝迟到的事件 |

递增后返回 `ViewEffect::Refresh`。记录最后接受的请求编号，避免重复计数。重新打开页面会获得新会话。

## 接收用户提交的文本

在 `bindings` 中加入 `"sendText"`，在列的子节点列表中加入 `4`，再添加
`ViewNode::edit_text(4, "消息", "sendText", 4096)`。每页最多 8 个输入框，每个上限为 1 到 4,096 个 UTF-8 字节。
宿主拒绝全空白、控制字符和换行。超限时拒绝本次编辑，避免截断内容。

在 `interact` 中检查 `event.input`。按钮对应 `ViewInput::Press`，文件对应 `ViewInput::Attachment(token)`。
只有节点 4、绑定 `sendText` 和 `ViewInput::Submitted(text)` 同时匹配时才处理这段消息。
草稿、选区和输入法组合文本留在宿主。用户点击“提交给插件”后，插件才收到文本。
若要发送给设备，仍需检查目标和发送权限。更新 SDK 后请重新构建 Wasm 组件。

## 等待设备回执

通过 `host::env_request_id()` 为每次新操作取得独立编号。先登记目标设备、编号和期限，再发送。
`host::env_monotonic_ms()` 返回当前宿主进程经过的毫秒数。期限只在本进程内比较，不能写入持久存储或发送给另一台设备作比较。

在 `interact` 中返回 `ViewEffect::RefreshAt(deadline)`。宿主立即读一次页面，并在期限到达时再提醒一次。
桌面端每页只保留一个期限，最长 60 秒。新期限会替换旧值。一般状态通知不会取消提醒。
已有回执时直接显示结果。超过期限仍无回执时提示用户检查对端，避免自动重复执行。

```rust
use synra_plugin_sdk::{host, views::ViewEffect};

fn wait_for_reply(deadline: &mut u64) -> ViewEffect {
    *deadline = host::env_monotonic_ms().saturating_add(5_000);
    ViewEffect::RefreshAt(*deadline)
}
```

## 使用权限

读取设备前先调用 `host::env_can("device:list")`。分别展示未授权、列表为空和读取失败三种状态。宿主在实际调用时再次检查授权。

选择文件时使用 `ViewNode::select_file`。同步插件时，先查询指定配对设备上的插件状态。
收到明确缺包回复且用户再次点击后，返回 `ViewEffect::request_sync(ticket)`。Synra 展示目标并请用户确认。

## 下一步

- [Manifest](/zh/plugins/manifest)。
- [测试](/zh/plugins/testing)。
- [平台支持](/zh/reference/platform-matrix)。
