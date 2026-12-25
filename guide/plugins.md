---
title: "Manage plugins"
description: "Install and sync a plugin, adjust access, check publishers and update packages."
---

# Manage plugins

Each device manages its own copy of a plugin. Pairing lets hosts communicate. It grants no plugin access by itself.

## Install and enable

| Platform | Open a package |
| --- | --- |
| Windows | Press Ctrl+3 and choose a `.synra` file. You can also drop a single package on the main window and choose to review it. |
| Android | Open **插件 → 导入插件包**. Select a package up to 96 MiB. Files shared as `application/x-synra` appear in the import queue for individual review. |

Check the package ID, version, origin, publisher fingerprint and permissions. **Install and enable** grants the supported declarations in one step, including optional ones. Missing required capabilities block activation. Unsigned packages cannot prove publisher identity.

## Sync to a paired device

1. Open a **running** plugin. In its management card choose **Sync to device** on Windows or **同步到其他设备** on Android.
2. Select an online, paired device. Only an explicit missing-package reply allows sending. A timeout leaves the remote state unknown.
3. Verify the device and package before sending. Use the incoming prompt on any page to receive and review the package. Check the publisher and permissions before choosing **Receive and enable**.

Sync carries the manifest, component and any package signature. Settings, private data, keys and permission records stay local. Manage an existing installation on its own device.

## Get the selected file from Windows

Enable the same version of the Synra plugin on both devices. Select one local file up to 256 MiB in File Explorer and leave that window in front. On the phone, open **Transfer text and files**, choose the computer and tap **Get selected file** once.

The phone waits up to 30 seconds for the offer. Cancel the task on the plugin page. After verification, open **My files** in the plugin to export a copy. You can view and delete local copies offline. APK files are stored without running an installer. If asked to pair again, remove the pairing on both devices and compare the new codes.

## Which actions need a prompt?

| Action | Behavior after installation |
| --- | --- |
| Clipboard, supported HTTPS links and supported keyboard shortcuts | Run with the corresponding permissions. Windows checks the target and action again. |
| Remote input session | An authorized session needs no second prompt. To end it, choose Stop or press Esc in the Synra window on Windows. |
| Selected text | Direct sharing requires its own grant. Otherwise review the selection locally. |
| Ordinary file offers | Confirm the chosen file and device when sending from a picker. The recipient reviews each offer before saving. |
| Launch a registered application | Windows asks for one launch of a locally registered executable. The remote device cannot provide a path or arguments. |

## Change access or stop a plugin

Open the plugin to use its panel. On Windows, pin a plugin with a panel to Home for quicker access. Closing the panel ends its interaction session. An enabled plugin can still respond to permitted incoming events.

Disable the plugin before editing grants. Check that all required permissions are still available before enabling it again. Revoking access stops the plugin. Uninstalling it also deletes its local plugin data.

## Publisher keys and updates

Check the signing fingerprint with the publisher before marking it trusted. Trust does not grant access. Revoking a fingerprint disables **all plugins signed with it**. Resetting trust does not restart them.

On Windows use **Ctrl+4 → Plugin updates** to configure npm or `static:` sources. In **Ctrl+3 → Discover plugins**, search npm by keyword or a static source by full ID. Review the downloaded package before installing.

The default update policy only notifies you. Automatic installation requires a trusted matching signing key, a version that fits your policy and no new permissions. For manual upgrades stop the plugin, review a newer version from the same publisher and check its requested access. Updates preserve plugin data.

## Audit and limits

Open **Limits & audit** on Windows or **额度与审计** on Android to inspect the plugin's limits and recent calls. The default retention is 14 days, configurable from 1 to 3,650 days. Shortening retention affects every plugin in the profile and can permanently delete older entries.

See [capabilities](/reference/capabilities) or [troubleshooting](/guide/troubleshooting).
