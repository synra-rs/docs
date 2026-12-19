---
title: "Plugin events"
description: "Route native guest events and distinguish a queued message from a completed operation."
---

# Plugin events

Declare outgoing event names and payloads in `events`. Use `handles` for incoming selectors, request the matching [capabilities](/reference/capabilities) and implement `on_event`. The host supplies event context. A button press enters `views::Guest::interact` separately.

## Event names and routing

| Call or event | Contract |
| --- | --- |
| `host::event_emit` | Send a declared local event in your own namespace, such as `_plugin.@acme/notes.ready` |
| `host::device_send` | Queue a declared event for a specific paired device. The target needs a running handler with a matching subscription. |
| `_synra.device.changed` | Local hint with an empty object. Changes can coalesce. Reread `device_list`. |
| `_synra.plugin.status.checked` | Private result for a plugin status query |
| `_synra.action.completed` | Private completion of a host action, bound to the requesting instance |

Include the full scoped package ID after `_plugin.`. Event names are limited to 240 ASCII bytes. A plugin cannot publish under `_synra.` or another plugin's namespace.

## Match a reply

If the sender needs confirmation, include the same request ID in the request and the reply.

1. On the sender, generate a request ID and record the target, operation and local deadline before calling `device_send`.
2. On the receiver, verify the envelope's `from`, `senderPluginId` and `event`, then validate `payload`. Keep the host action ticket separate from the original plugin request ID.
3. Match the private completion to the ticket, peer and action. Reply to the original peer with the original plugin request ID. Reject stale, repeated or mismatched responses on the sender.

A successful send means the local queue accepted the message. If the reply times out, the remote outcome is unknown. Check the target before retrying to avoid repeating the action.

## Check a peer before sync

`host::device_plugin_status` returns a request ID. Match the private result to the same target and visible page. Possible states are `missing`, `awaitingConsent`, `disabled`, `permissionRequired` and `enabled`.

Only `missing` allows a new user action to return `ViewEffect::request_sync(ticket)`. That single-use ticket opens host confirmation. After cancellation check again. A timeout or error supplies no ticket.
