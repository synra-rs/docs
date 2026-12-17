---
title: Building a UI
---

# Building a UI

Return a tree of controls from the Wasm component. The desktop app maps the tree to its own
native widgets. Your plugin needs only the Rust SDK.

## Declare the page

Use the `native` template. The `runtime` block in its manifest declares an entry and the names
of the local interactions the page can emit.

```json
{
  "headless": { "artifact": "plugin.wasm", "stateful": true },
  "view": { "entry": "overview", "bindings": ["increment"] }
}
```

Entry and binding names accept 1–64 ASCII letters, digits, dots, underscores or hyphens.
Declare at most 64 distinct bindings. A binding does not expose a remotely callable action.

## Render a counter

Implement `synra_plugin_sdk::views::Guest` and export with `synra_plugin_sdk::export!(Plugin, views)`.
This small tree illustrates the structure. Keep IDs consistent with your interaction handler.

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

Each node has one stable ID. List children in display order. The host supports columns,
paragraphs, status labels, buttons, single-line fields and a file picker. It validates the tree before rendering.

## Handle an interaction

| Callback | Responsibility |
| --- | --- |
| `open` | Check the entry and store the page ID, language and theme |
| `read` | Return a fresh snapshot without causing external effects |
| `interact` | Verify the page, node, binding and request before changing state |
| `close` | Release page resources and reject late events |

Return `ViewEffect::Refresh` after incrementing. Track the last accepted request so a duplicate
cannot increment twice. A fresh page gets a new session.

## Receive submitted text

Add `"sendText"` to `bindings`, include `4` in the column's children and add
`ViewNode::edit_text(4, "Message", "sendText", 4096)` to the tree. Each page can contain up to
eight fields. Set a limit of 1 to 4,096 UTF-8 bytes per field. The host rejects whitespace-only
submissions, control characters and line breaks. Oversized edits are rejected in full.

Check `event.input` in `interact`. Buttons use `ViewInput::Press` and files use
`ViewInput::Attachment(token)`. Accept the message only for node 4, binding `sendText` and
`ViewInput::Submitted(text)` together. Drafts, selections and IME composition stay in the host.
The plugin receives text only when the user submits. Check the target and grants separately
before sending to a device. Rebuild the Wasm component after updating the SDK.

## Wait for a device reply

Use `host::env_request_id()` for each new operation. Record the expected peer, ID and
deadline before sending. Compare `host::env_monotonic_ms()` values only within the same host
process. Never persist a deadline or compare it to a remote clock.

Return `ViewEffect::RefreshAt(deadline)` from `interact`. The host reads the page immediately
and signals one more read when due. The desktop keeps one deadline per page, up to 60 seconds
ahead. A new deadline replaces the old one. Ordinary state updates preserve it.
Show a reply that arrived on time. If it never arrives, ask the user to check the peer.
A timeout cannot establish whether the remote operation ran. Never replay it from `read`.

```rust
use synra_plugin_sdk::{host, views::ViewEffect};

fn wait_for_reply(deadline: &mut u64) -> ViewEffect {
    *deadline = host::env_monotonic_ms().saturating_add(5_000);
    ViewEffect::RefreshAt(*deadline)
}
```

## Ask for permission

Use `host::env_can("device:list")` before reading devices. Show separate states for denied
access, an empty list and a failed call. The host checks current grants at call time.

For file selection use `ViewNode::select_file`. For plugin sync, request a status check on one
paired device. After an explicit missing response and a second click, return
`ViewEffect::request_sync(ticket)`. Synra displays the target and asks the user to confirm.

## Next

- [The Manifest](/plugins/manifest).
- [Testing](/plugins/testing).
- [Platform Support](/reference/platform-matrix).
