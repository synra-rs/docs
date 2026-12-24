---
title: "Plugin FAQ"
description: "Choose a plugin template, understand one-step grants and debug device-specific features."
---

# Plugin FAQ

## Where does the UI run?

The `native` template returns a control tree from Rust/Wasm. GPUI and Compose render it with the host theme. No JavaScript client, HTML archive or embedded browser is required. Use `headless` if you need no panel.

## Do both devices need the plugin?

Discovery and pairing only require Synra on both devices. A plugin that uses local services can run on one device. If it sends events for a peer to handle, the peer also needs an enabled plugin with permission to receive those events.

## Why have optional permissions if they start enabled?

The local host grants supported declarations on installation. An optional grant can be unavailable on one platform or disabled later. For example the phone initiates a request while only the PC reads a Windows selection. Keep unrelated actions usable when a grant is missing.

## Can a plugin watch the clipboard?

The Android bridge permits one read during a foreground press. A write from a reply must match the current page and contacted peer. Hiding or reopening a page invalidates the pending gesture.

## Can a plugin access a file path?

Use `selectFile` with a target and binding. The host provides a single-use handle after confirmation. Use `requestFile` to ask a paired peer for one file. The host accepts the response only on that authenticated connection. Both paths keep filesystem access in the host.

## Why is a plugin unavailable after sync?

Check the receiving host version, required capabilities, publisher trust and safe mode. Sync never overwrites an installed plugin. A timeout can also mean the reply was lost. Inspect the target before trying again.

## What survives closing the page?

Enabled plugins can handle permitted background events. Release gesture capture and abandon pending page requests on close. Do not assume Android keeps a background process alive.

## Where can I report a problem?

Report panel rendering and device management to the [app](https://github.com/synra-rs/synra/issues), toolchain or contract problems to [Core](https://github.com/synra-rs/synra-core/issues), and feature bugs to the plugin's repository. Include a minimal example with no private content.
