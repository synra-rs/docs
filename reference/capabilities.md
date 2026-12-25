---
title: "Capabilities"
description: "Match native SDK calls and receiver actions to their manifest capabilities."
---

# Capabilities

Declare capabilities in `manifest.json`. The host compares the component's imports with those declarations and checks the local grant, scope and current context at runtime. [Install and enable](/guide/plugins) accepts all available declarations at once. Mark a capability optional when the plugin can run without it.

## Devices and events

| Capability | What it permits |
| --- | --- |
| `device:list` | Read paired, unblocked devices and current online status |
| `device:send:<UUID>` or `device:send:*` | Send declared events to a particular device or allow any eligible target individually |
| `event:subscribe:_synra.device.changed` | With `device:list` and `handles`, receive local invalidations and reread the list |
| `event:emit:_plugin.@acme/notes.ready` | Emit the plugin's own declared local event |
| `event:subscribe:_plugin.@acme/notes.*` | Receive matching events through `handles` and `on_event` |

A send wildcard allows scoped calls to an individual peer. The native host does not expose a general broadcast facility. Check `device:list` and send access before asking for the remote plugin's status.

## Text and files

| Capability | Native behavior |
| --- | --- |
| `platform:read-clipboard` | Android reads text once in a foreground button interaction |
| `platform:write-clipboard` | Windows accepts text from a direct request. Android accepts a reply tied to a current gesture. |
| `platform:paste-clipboard` | Windows can issue Ctrl+V after an approved write |
| `platform:read-selection` | Request a foreground selection on Windows |
| `platform:share-selection` | Return a selection directly. Browser Ctrl+C fallback also requires `platform:simulate-keys`. |
| `file:transfer:send` | Send an approved file to its bound device |
| `file:transfer:selection` | Together with send access, request one selected file from Windows Explorer for the direct peer |
| `file:transfer:read` | Inspect this plugin’s transfers and progress |
| `file:transfer:receive` | Accept files from the same plugin ID after user approval for ordinary pushes |
| `file:transfer:cancel` | Cancel this plugin’s tasks |
| `file:private:list` | List private copies by page and read metadata |
| `file:private:import` | Import with a single-use handle approved by the host |
| `file:private:export` | Ask the user for an Android document destination |
| `file:private:reveal` | Locate a copy in Windows Explorer |
| `file:private:remove` | Delete a local private copy |

The phone and computer need their own grants. File sending also checks the paired target and its send scope. A receiver capability such as `platform:paste-clipboard` authorizes a host behavior without adding a callable paste function.

## Input and local services

| Capability | Scope |
| --- | --- |
| `device:input` | Phone control session with a paired target and scoped device send access |
| `platform:control-pointer` | Windows pointer receiver. An authorized connection starts without an additional session prompt. |
| `platform:simulate-keys` | Supported shortcuts in the active Windows window |
| `platform:open-url` | Open a validated HTTPS URL in the default browser |
| `platform:open-path` | Request a registered application with local confirmation |
| `storage:local:read`, `storage:local:write` | Read or write this plugin's private storage |

See the [WIT declarations](https://github.com/synra-rs/synra-core/blob/main/wit/source/host.wit) and [native host mapping](https://github.com/synra-rs/synra/blob/main/crates/host/src/live/plugins/capabilities.rs). Unsupported capabilities can appear in the SDK. Handle [call failures](/reference/errors) even after `host::env_can` succeeds.
