---
title: "Error codes"
description: "Handle Wasm host call errors, view errors and uncertain transfer results separately."
---

# Error codes

Check the return type at the failing boundary. Branch on the stable code or enum value. Human-readable messages can change with the language and build.

## Host calls

For WIT calls returning `Outcome`, inspect `Outcome::Err(error)`. The error carries `code`, `message` and optional `details`. The [shared dispatcher](https://github.com/synra-rs/synra-core/blob/main/crates/synra-plugin-host/src/host_calls/errors.rs) defines the following codes.

| Code | Recovery |
| --- | --- |
| `unknownFunction` | Check the import name, SDK and host revision |
| `capabilityDenied` | Compare the manifest, local grant, target scope and current plugin revision |
| `rateLimited` | Reduce call frequency and coalesce refreshes |
| `quotaExceeded` | Release resources or reduce the request before trying again |
| `badArgument` | Correct the input, size or format |
| `hostFailed` | Inspect the first local failure and check the underlying service |
| `notImplemented` | Disable the unavailable action on this host |
| `sideEffectNotAllowed` | Move the effect out of a read-only callback into a permitted interaction |

Adapters may add codes. The Android clipboard bridge can return `unavailable` when a gesture is no longer current or `tooLarge` when clipboard text exceeds 1,024 UTF-8 bytes. Handle unknown codes with a safe failure message.

## Native views

The [view contract](https://github.com/synra-rs/synra-core/blob/main/wit/source/types.wit) returns `ViewError` for failed page operations.

| Rust variant | What to check |
| --- | --- |
| `Unavailable` | Entry, running instance and role-specific control support |
| `Stale` | Page ID and request sequence. Discard events from a previous session. |
| `Rejected` | Node, binding, input variant and current state |

## Unknown outcome

A timeout or `unconfirmed` transfer can follow a successful operation. Inspect the target app or receiving plugin before repeating a paste, shortcut or file transfer. Keep IDs and status for diagnostics without recording file contents or clipboard text.

See [events](/reference/events) and [troubleshooting](/guide/troubleshooting).
