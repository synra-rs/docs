---
title: Building a UI
description: Render native controls in GPUI and Compose, handle gestures, accept files and schedule refreshes.
---

# Building a UI

Return a tree of controls from the Wasm component. Windows renders the tree with GPUI and Android uses Jetpack Compose. The host controls focus, appearance, spacing and system pickers. Your plugin needs only the Rust SDK.

## Declare the page

Use the `native` template. The `runtime` block in its manifest declares an entry and the names
of the local interactions the page can emit.

```json
{
  "headless": { "artifact": "plugin.wasm", "stateful": true },
  "view": { "protocol": 1, "entry": "overview", "bindings": ["increment"] }
}
```

Entry and binding names accept 1–64 ASCII letters, digits, dots, underscores or hyphens.
Declare at most 64 distinct bindings. A binding does not expose a remotely callable action.

Protocol 1 includes columns, text, status labels and buttons. For each role, list all extra
controls the page may return, including those that appear only after an interaction.
For example, this page uses a grid and a text field on both hosts, a file selector on desktop
and a gesture surface on a touch-enabled mobile host.

```json
{
  "components": {
    "desktop": ["grid", "editText", "selectFile"],
    "mobile": ["grid", "editText", "gestureSurface"]
  }
}
```

Place `components` inside `runtime.view`. Omitted roles get only the basic controls.
A host without a required control disables the page for its role. The host checks each tree
and closes the page on undeclared controls. Background features retain their own permission checks.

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
button grids, paragraphs, status labels, buttons, single-line fields and a file picker. It validates the tree before rendering.

## Arrange buttons in a grid

Declare `grid` for each role using the grid. Use 2 to 5 columns. Only buttons can be grid children. Declare `send` in the manifest bindings
and attach node 10 to the parent column. List each button once, in row order. Keep its ID
when reordering. An incomplete final row uses the same cell width.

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

Declare `editText` for each role using the field. Add `"sendText"` to `bindings`, include `4` in the column's children and add
`ViewNode::edit_text(4, "Message", "sendText", 4096)` to the tree. Each page can contain up to
eight fields. Set a limit of 1 to 4,096 UTF-8 bytes per field. The host rejects whitespace-only
submissions, control characters and line breaks. Oversized edits are rejected in full.

Check `event.input` in `interact`. Buttons use `ViewInput::Press` and files use
`ViewInput::Attachment(token)`. Accept the message only for node 4, binding `sendText` and
`ViewInput::Submitted(text)` together. Drafts, selections and IME composition stay in the host.
The plugin receives text only when the user submits. Check the target and grants separately
before sending to a device. Rebuild the Wasm component after updating the SDK.

## Files and the Android share sheet

Declare `selectFile` on the relevant role. Add `pickFile` to your bindings and return
`ViewNode::select_file(23, peer.id, "pickFile")`. Only show the control after selecting an
online paired target. The host supplies the localized label and owns the confirmation.

Validate the node, binding, view and peer, then consume `ViewInput::Attachment(handle)`
in that interaction. See [sending a file](/plugins/authoring#transfer-a-file).

Declare a file handler in `shareHandlers` and set `runtime.view.sharedFile` to a registered binding such as `pickFile`. Android requires exactly one selection control with that binding on the current page. The URI stays in the host. The user confirms the transfer.

## Nested pages

Use `ViewNode::header_action` to open a local page. Publish `ViewNode::back` in the root column to handle the toolbar and system back actions. Keep the page stack in the plugin. Use `ViewNode::group` for lists, action rows and menus, `feedback` for results and `progress` for percentages from 0 to 100. Keep node IDs stable and validate each binding against the current page.

## Request a file

Declare `requestFile` for the requesting role and add `pull` to the bindings. Render
`ViewNode::request_file(22, "Get selected file", &peer.id, "pull")` for an online paired device.
Validate the interaction, then call `host::device_send` once for that peer within the same
interaction. Keep the opaque `ViewInput::Attachment(handle)` as the local job ID.
See [file transfers](/plugins/authoring#transfer-a-file) for permissions and completion.

## Touch and clipboard interactions

To capture gestures, declare `gestureSurface` on mobile. Use `ViewNode::gesture_surface` with a
target and a limit of one or two contacts. Export `synra_plugin_sdk::export!(Plugin, views, gestures)`.
The host controls capture. End the session when focus is lost.

Read the Android clipboard during a foreground button press. A response may write once,
from the peer contacted by that gesture, within 40 seconds and while the page remains current.
Discard pending requests when the page closes or the target changes.

## Wait for a device reply

Use `host::env_request_id()` for each new operation. Record the expected peer, ID and
deadline before sending. Compare `host::env_monotonic_ms()` values only within the same host
process. Never persist a deadline or compare it to a remote clock.

Return `ViewEffect::RefreshAt(deadline)` from `interact`. The host reads the page immediately
and signals one more read when due. For concurrent requests, return
`ViewEffect::RefreshSchedule(vec![first, second])` with **all** outstanding deadlines.
Both effects replace the page schedule. Pass an empty vector to clear it.
Desktop accepts at most 16 entries, each up to 60 seconds ahead. It coalesces equal deadlines
and keeps one timer. Ordinary updates preserve the schedule.
Show a reply that arrived on time. If it never arrives, ask the user to check the peer.
A timeout cannot establish whether the remote operation ran. Never replay it from `read`.

```rust
use synra_plugin_sdk::{host, views::ViewEffect};

fn wait_for_reply(deadline: &mut u64) -> ViewEffect {
    *deadline = host::env_monotonic_ms().saturating_add(5_000);
    ViewEffect::RefreshAt(*deadline)
}
```

For a plugin with two roles, select the role from `host::env_host_kind()`. Map built-in
actions using the receiving host's `platform` from the activation JSON. Reject unknown
platforms and check both availability and grants before execution.

## Check permissions and request sync

Use `host::env_can("device:list")` before reading devices. Show separate states for denied
access, an empty list and a failed call. The host checks current grants at call time.

For file selection use `ViewNode::select_file`. For plugin sync, request a status check on one
paired device. After an explicit missing response and a second click, return
`ViewEffect::request_sync(ticket)`. Synra displays the target and asks the user to confirm.

## Next

- [The Manifest](/plugins/manifest).
- [Testing](/plugins/testing).
- [Platform Support](/reference/platform-matrix).
