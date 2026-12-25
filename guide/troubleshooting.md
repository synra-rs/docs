---
title: "Troubleshooting"
description: "Troubleshoot discovery, pairing records, plugin sync and startup."
---

# Troubleshooting

Start with both apps running and Android in front. Check the device ID, online status, active profile and plugin version on each side. Updating the plugin alone cannot add missing host capabilities.

## Devices cannot see each other

- Use the same trusted LAN. Guest Wi-Fi, client isolation or a VPN may prevent local discovery. Check Android local network access.
- Allow Synra on the Windows private network. Discovery uses UDP 32101. Connections use an advertised, dynamic TCP port. A visible device may still be unreachable.
- On Windows, exit `--demo` or `--snapshot` mode. Both disable the live listener. Scan again and check the blocked list.
- If one device has lost its pairing, remove the stale record on the other and [pair again](/guide/devices-and-pairing).

## The phone reports a receive failure

If the PC says the package transfer stopped, check the phone first. The sender may only see that the transfer ended.

1. Update both **hosts**, especially the Android APK. Verify that you opened the expected build and [profile](/reference/paths).
2. Check whether the same plugin ID is installed, disabled or waiting for permission. Sync cannot replace a local package. Manage or update the installed copy there.
3. Check free space and the publisher fingerprint. Review the trusted package via **插件 → 导入插件包** to isolate an import error from a connection error.
4. If it is missing, check the target again and retry while both apps are visible. Use **接收并启用** for package sync. Ordinary files require an enabled plugin with the same ID and permission to receive.

## A paired device is missing

Check the device IDs and [profiles](/reference/paths) on both ends. On Windows, the `--profile` argument selects the data directory. On Android, preview and release builds store data separately. Open the original profile and check the paired list again.

If the pairing is still listed but the device is offline, check that both apps are running. Bring Android to the foreground and scan again. On Windows, check the system tray for Synra.

## A plugin cannot start

Open its details under **Plugins**. Check for missing required permissions, a revoked publisher key or safe mode. Each device manages its own permissions. A change on one device leaves the other device’s grants alone.

If the problem began after an update, check [platform support](/reference/platform-matrix) and [plugin management](/guide/plugins) to see whether the app supports the capabilities required by the new package.

## Startup and diagnostics

A working Windows tray keeps the app running after the window closes. Use **Ctrl+Shift+Space** or the tray icon to bring it back. Choose **Quit Synra** to stop it. If the shortcut is unavailable, check **Windows integration** in Settings.

After repeated abnormal exits, safe mode pauses plugins. Disable the suspected plugin. Choose to restore plugins on the next launch, then exit and reopen Synra. Device pairing and receiving attachments remain available in safe mode.

On Windows open **Ctrl+4 → View events**. Search with Ctrl+F. The viewer keeps the last 512 events from this run. Include platform, build, plugin ID, steps and the first error in [an app report](https://github.com/synra-rs/synra/issues). Review exported data and remove sensitive content before sharing.
