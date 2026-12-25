---
title: 编写界面
description: 用 GPUI 与 Compose 渲染原生控件，处理触控、附件、剪贴板与页面刷新。
---

# 编写界面

Wasm 组件返回一棵控件树，Windows 通过 GPUI 渲染，Android 通过 Jetpack Compose 渲染。焦点、外观、间距和系统选择器由宿主管理。插件只需依赖 Rust SDK。

## 声明页面

使用 `native` 模板。在清单的 `runtime` 字段声明页面入口和页面能发出的本地交互名称。

```json
{
  "headless": { "artifact": "plugin.wasm", "stateful": true },
  "view": { "protocol": 1, "entry": "overview", "bindings": ["increment"] }
}
```

入口和绑定名长度为 1 到 64 个字符，可使用 ASCII 字母、数字、点、下划线和连字符。
最多声明 64 个不同的绑定。本地绑定不会自动成为可远程调用的动作。

协议 1 默认提供列、文本、状态标签和按钮。按角色列出页面可能返回的全部扩展控件，包括交互后才出现的控件。
下面的页面在两端都使用网格和文本输入框，在桌面端选择文件，在支持触控的移动端显示手势区。

```json
{
  "components": {
    "desktop": ["grid", "editText", "selectFile"],
    "mobile": ["grid", "editText", "gestureSurface"]
  }
}
```

把 `components` 放在 `runtime.view` 内。省略的角色仅能使用基础控件。宿主按本机角色检查声明，缺少所需控件时禁用页面。
每次返回的树都会重新校验，出现未声明控件时关闭页面。后台功能仍受独立授权约束。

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

每个节点拥有稳定且唯一的编号，子节点按显示顺序排列。宿主提供列、按钮网格、段落、状态标签、按钮、单行输入框和文件选择控件，渲染前会校验整棵树。

## 排列按钮网格

在使用网格的角色下声明 `grid`。网格支持 2 到 5 列，子节点只允许按钮。在清单里声明 `send` 绑定，把节点 10 加到父列。
按钮按行排列，每个按钮只引用一次。调整顺序时保留按钮编号。末行不足一行时保持相同的单元格宽度。

```rust
use synra_plugin_sdk::views::ViewNode;

fn controls() -> Vec<ViewNode> {
    vec![
        ViewNode::grid(10, 2, [11, 12, 13]),
        ViewNode::button(11, "Copy", "send", true),
        ViewNode::button(12, "Cut", "send", true),
        ViewNode::button(13, "Paste", "send", true),
    ]
}
```

## 处理交互

| 回调 | 职责 |
| --- | --- |
| `open` | 检查入口，保存页面 ID、语言和主题 |
| `read` | 返回新的页面快照，避免产生外部效果 |
| `interact` | 修改状态前检查页面、节点、绑定名和请求编号 |
| `close` | 释放页面资源，拒绝迟到的事件 |

递增后返回 `ViewEffect::Refresh`。记录最后接受的请求编号，避免重复计数。重新打开页面会获得新会话。

## 接收用户提交的文本

在使用输入框的角色下声明 `editText`。在 `bindings` 中加入 `"sendText"`，在列的子节点列表中加入 `4`，再添加
`ViewNode::edit_text(4, "消息", "sendText", 4096)`。每页最多 8 个输入框，每个上限为 1 到 4,096 个 UTF-8 字节。
宿主拒绝全空白、控制字符和换行。超限时拒绝本次编辑，避免截断内容。

在 `interact` 中检查 `event.input`。按钮对应 `ViewInput::Press`，文件对应 `ViewInput::Attachment(token)`。
只有节点 4、绑定 `sendText` 和 `ViewInput::Submitted(text)` 同时匹配时才处理这段消息。
草稿、选区和输入法组合文本留在宿主。用户明确提交后，插件才收到文本。
若要发送给设备，仍需检查目标和发送权限。更新 SDK 后请重新构建 Wasm 组件。

## 文件和 Android 系统分享

在相应角色声明 `selectFile`，将 `pickFile` 加入绑定列表，并返回
`ViewNode::select_file(23, peer.id, "pickFile")`。选定在线的已配对设备后才显示该控件。
按钮文字和确认界面由宿主提供。

先核对节点、绑定、页面和目标，再于同一次交互中消费 `ViewInput::Attachment(handle)`。
详见[发送文件](/zh/plugins/authoring#发送文件)。

在 `shareHandlers` 中声明文件处理能力，并将 `runtime.view.sharedFile` 设为已注册的绑定名，例如 `pickFile`。Android 只向当前页面上与该绑定精确匹配的一个选择控件投递。未匹配或匹配多项时，用户仍可取消。系统 URI 留在宿主，发送前仍需确认。

## 插件子页

用 `ViewNode::header_action` 打开插件自己的子页，在根列中发布 `ViewNode::back` 响应标题栏和系统返回。页面栈由插件维护。用 `ViewNode::group` 组织列表、操作行和菜单，用 `feedback` 展示结果，用 `progress` 展示 0 到 100 的进度。保留稳定节点编号，每次交互都验证绑定和当前页面。

## 主动获取文件

在发起请求的平台声明 `requestFile`，将 `pull` 加入绑定列表。选定在线的已配对设备后，返回
`ViewNode::request_file(22, "获取选中文件", &peer.id, "pull")`。
核对节点、绑定、页面和目标后，在同一次交互中向该设备调用一次 `host::device_send`。
保留 `ViewInput::Attachment(handle)` 中的句柄作为本机任务 ID。权限和完成条件见[发送文件](/zh/plugins/authoring#发送文件)。

## 触控与剪贴板交互

需要处理手势时，在移动角色声明 `gestureSurface`。用 `ViewNode::gesture_surface` 指定目标设备以及一或两个触点上限。
通过 `synra_plugin_sdk::export!(Plugin, views, gestures)` 导出。宿主负责控制捕获，失焦时结束会话。

在前台按钮按下时读取 Android 剪贴板。只有本次手势联系的设备在 40 秒内回复，且原页面仍有效时，才允许写入一次。
关闭页面或切换设备时应丢弃待处理请求。

## 等待设备回执

通过 `host::env_request_id()` 为每次新操作取得独立编号。先登记目标设备、编号和期限，再发送。
`host::env_monotonic_ms()` 返回当前宿主进程经过的毫秒数。期限只在本进程内比较，不能写入持久存储或发送给另一台设备作比较。

在 `interact` 中返回 `ViewEffect::RefreshAt(deadline)`。宿主立即读一次页面，并在期限到达时再提醒一次。
有多个并发请求时，返回 `ViewEffect::RefreshSchedule(vec![first, second])`，列出**所有仍需提醒的期限**。
这两种调用都会替换整页的计划，传入空向量可清除计划。
桌面端每次最多接受 16 项，每项最多提前 60 秒安排。宿主合并相同的期限，每页只用一个计时器。普通状态更新保留计划。
已有回执时直接显示结果。超过期限仍无回执时提示用户检查对端，避免自动重复执行。

```rust
use synra_plugin_sdk::{host, views::ViewEffect};

fn wait_for_reply(deadline: &mut u64) -> ViewEffect {
    *deadline = host::env_monotonic_ms().saturating_add(5_000);
    ViewEffect::RefreshAt(*deadline)
}
```

双端插件通过 `host::env_host_kind()` 选择角色。执行内置操作时，使用接收端激活参数中的 `platform` 做平台映射。
遇到未知平台应拒绝执行。执行前还需检查平台是否支持该能力，以及插件是否已获授权。

## 检查权限和请求同步

读取设备前先调用 `host::env_can("device:list")`。分别展示未授权、列表为空和读取失败三种状态。宿主在实际调用时再次检查授权。

选择文件时使用 `ViewNode::select_file`。同步插件时，先查询指定配对设备上的插件状态。
收到明确缺包回复且用户再次点击后，返回 `ViewEffect::request_sync(ticket)`。Synra 展示目标并请用户确认。

## 下一步

- [Manifest](/zh/plugins/manifest)。
- [测试](/zh/plugins/testing)。
- [平台支持](/zh/reference/platform-matrix)。
