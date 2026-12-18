---
title: The Manifest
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

The counter works with or without device access. The user must still approve execution.

## Runtime artifacts

Resolve `headless.artifact` from the package root. The template retains a single instance
across page calls using `stateful: true`. The same Wasm component implements `view.entry`
and handles its declared bindings. Omit `view` for a background component.

Pages require `view.protocol` set to the integer `1`. The host rejects a missing or unknown
page version even when the WIT version matches. Declare extra controls for each host role
under [`view.components`](./ui.md#declare-the-page). These declarations grant no permissions.
The desktop app rejects Web page bundles.

## Capabilities

Every requested capability needs a specific purpose. Installation checks actual imports, and
execution checks current grants and scopes. A receiver-only capability can authorize a service
on the receiving host without adding a directly callable native function.

Mark optional functionality with `optional: true` where appropriate, and handle refusal.
A declared capability does not prove that the selected host or platform implements it.

## Actions and events

Declare callable actions in `actions`, emitted event schemas in `events`, and reception selectors
in `handles`. Plugin event names include the full scoped id:
`_plugin.@your-scope/hello-synra.ready`.

Verify checks the actual component ABI and imports. It cannot prove every action branch or
declared event schema is implemented correctly; exercise them in a real host.

## Schema and version alignment

Use the [manifest schema](/schema/manifest/v1.json) for editor validation and the matching
CLI's verify command for runtime-specific checks.
The current schema is maintained as a development contract; do not infer immutable release
compatibility from the `v1` path.

Keep SDK, CLI and host compatible. Rebuilds remove stale signatures, so sign the final package.

## Next

- [Capabilities](/reference/capabilities).
- [Writing the Logic](/plugins/authoring).
- [Signing & Packaging](/plugins/publishing).
