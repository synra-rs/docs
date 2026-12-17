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

每个节点拥有稳定且唯一的编号，子节点按显示顺序排列。宿主提供列、段落、状态标签、按钮和文件选择控件，渲染前会校验整棵树。

## 处理交互

| 回调 | 职责 |
| --- | --- |
| `open` | 检查入口，保存页面 ID、语言和主题 |
| `read` | 返回新的页面快照，避免产生外部效果 |
| `interact` | 修改状态前检查页面、节点、绑定名和请求编号 |
| `close` | 释放页面资源，拒绝迟到的事件 |

递增后返回 `ViewEffect::Refresh`。记录最后接受的请求编号，避免重复计数。重新打开页面会获得新会话。

## 使用权限

读取设备前先调用 `host::env_can("device:list")`。分别展示未授权、列表为空和读取失败三种状态。宿主在实际调用时再次检查授权。

选择文件时使用 `ViewNode::select_file`。同步插件时，先查询指定配对设备上的插件状态。
收到明确缺包回复且用户再次点击后，返回 `ViewEffect::request_sync(ticket)`。Synra 展示目标并请用户确认。

## 下一步

- [Manifest](/zh/plugins/manifest)。
- [测试](/zh/plugins/testing)。
- [平台支持](/zh/reference/platform-matrix)。
