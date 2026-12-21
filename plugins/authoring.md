---
title: Writing the Logic
description: Route native plugin events, process replies and send files using the Rust SDK.
---

# Writing the Logic

Implement the SDK's guest traits and export them through `synra_plugin_sdk::export!`.
Use host imports for effects and keep pure business logic independently testable.

## Entry points

| Entry | Purpose |
| --- | --- |
| `activate` / `deactivate` | Acquire and release plugin-owned state |
| `migrate` | Handle the plugin's data schema transition |
| `on_tick` | Scheduled work under the host's budget |
| `on_event` | Receive a routed event |
| `can_handle` / `execute` | Match and execute shared input |
| `invoke` | Execute a declared action |

The complete component world is required even if some handlers return a neutral result.
Do not generate a second binding world or handwrite raw exports.

## Building a complete package

```sh
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

The CLI targets `wasm32-unknown-unknown`, then encodes and verifies the component.
It prepares the package in a temporary directory before replacing `dist/`.
A failed rebuild preserves the previous package. The native view is part of the component.
For a signed package, [sign before packing](/plugins/publishing).

## Choose the host role

Use `host::env_host_kind()` to choose the desktop or mobile flow. A plugin can run on
both devices and request different optional capabilities on each. Check the grant at the
point of use. In a view, keep `read` free of external effects.

```rust
use synra_plugin_sdk::host;

fn can_request_file() -> bool {
    host::env_host_kind() == "desktop"
        && host::env_can("file:transfer:selection")
        && host::env_can("file:transfer:send")
}
```

This is a preliminary check. The host still requires the current paired sender, device
access, an eligible foreground window and a supported platform.

## Send and match events

Declare the payload in `events`, receivers in `handles` and access in `capabilities`.
In a button handler generate a request ID, bind it to the selected device and record
a deadline. Send the declared event with `host::device_send`. A successful return means
local queueing. Handle the reply in `on_event` and reject mismatches or duplicates.

On the receiver, associate the local action ticket with the remote request. When the private completion arrives, check the peer, ticket, action and expiry before replying. See [events](/reference/events).

## Transfer a file

| Source | Call | Successful result |
| --- | --- | --- |
| User chose a file | `transfers::send(handle)?` in that same interaction | Transfer ID |
| Direct peer asked for the active Explorer selection | `transfers::selection()?` during that incoming event | Request ID for the private completion |

For a picker, consume the handle once and retain only the resulting transfer ID.
Import `synra_plugin_sdk::transfers`. The first operation returns a `TransferId`.
The second returns a `SelectionRequestId` and requires both `file:transfer:send` and
`file:transfer:selection`. Match its `into_string()` value to the private completion.
Use the job's `id.status()` for `state`, `acknowledged` and `total`.
After `id.cancel()`, check the final state. The file may already have arrived.
Keep the job ID across temporary read failures. Let the user refresh or stop tracking it.

For Android system sharing, declare `"shareHandlers": [{"kinds": ["file"]}]`
in the manifest and render one eligible `selectFile` control for the chosen device.
The declaration does not grant access. The host still checks the active view,
the file send grant and the user's confirmation.

For a foreground request, the host fixes the recipient. Report a queued selection as
pending until the receiving user accepts and the transfer completes. The component
never receives the file's bytes or a filesystem path.

## Local state and input sessions

Use scoped local storage for durable state. Handle interrupted migrations and retry safely.
Do not rely on secure storage or broadcast imports in the current native host.

Start an input session from an explicit user action on the phone with `device:input` and
scoped send access. A running receiver with `platform:control-pointer` accepts a valid
request without a second prompt. Release capture on stop, focus loss, disconnect or revocation.

- [Building a UI](/plugins/ui).
- [Testing](/plugins/testing).
- [Capabilities](/reference/capabilities).
