---
title: The Manifest
description: Declare a Wasm component, native controls, scoped events and optional capabilities.
---

# The Manifest

The host reads `manifest.json` before executing a plugin. It declares identity, runtime artifacts
and requested capabilities.

## Native page example

```json
{
  "$schema": "https://synra-app.dev/schema/manifest/v1.json",
  "id": "@your-scope/hello-synra",
  "version": "0.1.0",
  "title": "Hello Synra",
  "publisher": { "id": "your-publisher-id" },
  "sdk": { "min": "0.2.0" },
  "wit": "synra:plugin@1.0.0",
  "runtime": {
    "headless": { "artifact": "plugin.wasm", "stateful": true },
    "view": { "protocol": 1, "entry": "overview", "bindings": ["increment"] }
  },
  "capabilities": [{ "cap": "device:list", "optional": true }]
}
```

Installing and enabling grants available permissions, including optional ones.

## Runtime artifacts

Resolve `headless.artifact` from the package root. The template retains a single instance
across page calls using `stateful: true`. The same Wasm component implements `view.entry`
and handles its declared bindings. Omit `view` for a background component.

Pages require `view.protocol` set to the integer `1`. The host rejects a missing or unknown
page version even when the WIT version matches. Declare extra controls for each host role
under [`view.components`](./ui.md#declare-the-page). These declarations grant no permissions.
The native package contains a single component. A separate HTML bundle is rejected.

## Capabilities

Every requested capability needs a specific purpose. Installation checks actual imports, and
execution checks current grants and scopes. A receiver-only capability can authorize a service
on the receiving host without adding a directly callable native function.

Mark optional functionality with `optional: true` where appropriate, and handle refusal.
A declared capability does not prove that the selected host or platform implements it.

In the example above, only the device list depends on `device:list`. The counter still works if access is denied. See [capabilities](/reference/capabilities) for other grants and scopes.

## Actions and events

Declare callable actions in `actions`, emitted event schemas in `events`, and reception selectors
in `handles`. Plugin event names include the full scoped id:
`_plugin.@your-scope/hello-synra.ready`.

Verify checks the actual component ABI and imports. It cannot prove every action branch or
declared event schema is implemented correctly. Exercise them in a real host.

## Navigation slots

A plugin with `runtime.view` can declare one shortcut per slot.
`home.actions` opens the plugin page. `plugin.actions` invokes a local binding on that page.
Declare `showFiles` in `runtime.view.bindings` and publish a matching `ViewNode::header_action` in the root column. A shortcut grants no file access.

```json
{
  "contributes": {
    "home.actions": [
      { "id": "transfer", "title": "Transfer", "icon": "arrow-left-right", "platforms": ["mobile"], "command": "open", "defaultVisible": true }
    ],
    "plugin.actions": [
      { "id": "files", "title": "Files", "icon": "folder", "platforms": ["mobile"], "command": "plugin.invoke", "binding": "showFiles" }
    ]
  }
}
```

Keep each ID stable across updates. Target `desktop`, `mobile`, or both without duplicates.
Icons are `application`, `arrow-left-right`, `folder`, or `keyboard`.
Use `homeAction` and `pluginAction` inside each locale for translated labels (up to 64 characters).
Home shortcuts start hidden unless `defaultVisible` is true. The user's preference takes priority.

## Schema and version alignment

Use the [manifest schema](/schema/manifest/v1.json) for editor validation and the matching
CLI's verify command for runtime-specific checks.
The current schema is maintained as a development contract. Check the current toolchain even when the schema URL is unchanged.

Keep SDK, CLI and host compatible. Rebuilds remove stale signatures, so sign the final package.

## Next

- [Capabilities](/reference/capabilities).
- [Writing the Logic](/plugins/authoring).
- [Signing & Packaging](/plugins/publishing).
