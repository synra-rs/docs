---
title: "What is Synra?"
description: "Synra is a platform for connecting devices. It handles discovery, pairing and communication so plugins can define how devices work together."
---

# What is Synra?

**Synra connects your devices. Plugins define what they do together.**

## How Synra connects devices

Open Synra on two devices on the same local network. Find the other device and compare the pairing codes. Synra saves the pairing, manages the connection and shows whether the other device is online. You can do all of this without installing a plugin.

Once installed, a plugin can request the list of paired devices and send a message to a specific device. Synra handles communication and checks permissions on each end.

## Extend Synra with plugins

Open **Plugins** to install, enable or disable plugins. Plugins share the same device pairings, but each has its own permissions and private data.

When a plugin needs to run on both devices, [sync the package](/guide/plugins) to the other device. The receiving app grants access based on local capabilities. Settings and private data stay on the original device.

::: warning Use a trusted LAN
The current TCP connection carries data in plaintext. Comparing the pairing code helps you check a request, but it cannot authenticate a device cryptographically. Avoid sending sensitive data.
:::

## How plugins work

A Rust host on each device checks the plugin's permissions before performing an action. A sandboxed Wasm component describes the controls and handles interactions. Windows renders the panel with GPUI and Android uses Jetpack Compose.

Start with [installation](/guide/installation), check the [platform matrix](/reference/platform-matrix) or [build your first plugin](/plugins/getting-started).
