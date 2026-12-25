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
| User chose a file | `host::transfer_send(handle)` in that same interaction | Transfer ID |
| Direct peer asked for the active Explorer selection | `transfers::selection()` during that incoming event | Request ID for the private completion |

For a picker, consume the handle once and retain only the resulting transfer ID.
Read `host::transfer_status(id)` for `state`, `acknowledged` and `total`.
After `host::transfer_cancel(id)`, check the final state. The file may already have arrived.

Use a [file request control](/plugins/ui#request-a-file) to send a declared event. Both
devices need the same plugin version, `device:list`, permission to send to the peer and
`file:transfer:send`. The requester also needs `file:transfer:read` and `file:transfer:receive`. The responder needs
`file:transfer:selection`.

The connection accepts one ordinary file of up to 256 MiB proposed within 30 seconds.
The plugin receives no paths or file bytes. Read `state`, `received` and `total` through
`host::transfer_status(handle)`. Cancel with `host::transfer_cancel(handle)`. Only the local
`completed` state confirms verification and storage. Independent offers require user approval.

## Manage private copies

Ordinary pushes target the same plugin ID. The receiver must declare and hold `file:transfer:receive`. Deferred prompts remain on Home. Cancellation requires `file:transfer:cancel`.

Read up to 32 entries with `files::list(None)` and pass the returned `next` cursor to continue. Wrap an entry ID with `files::FileId::from_saved` and call `info` or `remove`. Ask for confirmation before removal. Invoke `export` or `reveal` on a user press. An accepted export request still needs a destination. Each space holds up to 4096 files and 1 GiB.

## Local state and input sessions

Use scoped local storage for durable state. Handle interrupted migrations and retry safely.
Do not rely on secure storage or broadcast imports in the current native host.

Start an input session from an explicit user action on the phone with `device:input` and
scoped send access. A running receiver with `platform:control-pointer` accepts a valid
request without a second prompt. Release capture on stop, focus loss, disconnect or revocation.

- [Building a UI](/plugins/ui).
- [Testing](/plugins/testing).
- [Capabilities](/reference/capabilities).
