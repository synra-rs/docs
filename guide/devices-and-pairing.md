---
title: "Devices and pairing"
description: "Find a nearby device, compare the pairing code and manage local device records."
---

# Devices and pairing

Connect both devices to the same trusted local network. Start Synra in live mode and keep the phone awake. You can pair before installing any plugin.

## Find the right device

On Windows press **Ctrl+2**. On Android use the home screen. Start a scan to speed up discovery for a short time. Cancelling the scan leaves background discovery and saved records intact.

| Group | Meaning |
| --- | --- |
| Paired | The local device remembers the relationship. Check that the peer is online before sending. |
| Nearby | Recently discovered and available for a pairing request. |
| Seen | Known but no longer visible. Scan again to refresh the address. |
| Blocked | New pairing requests are refused until you unblock the device. |

Search by name or ID. To rename your device, use **Ctrl+4** on Windows or **本机设置** on Android. The name is limited to 64 UTF-8 bytes. The ID and existing pairings stay the same.

## Compare the code

1. Select the nearby device and request pairing. Leave the six-digit code visible.
2. On the receiving device check the name and compare all six digits. Decline an unexpected request or a mismatched code. The sender can also cancel.
3. Accept the matching request, then check the paired list on **both** devices. A paired peer can go offline without losing the pairing.

::: warning Verify who is asking
Compare the six digits on both devices before accepting. The code is derived from this pairing handshake. Ordinary file transfers and file requests use the verified keys. Text and plugin sync still use plaintext, so use a trusted network.
:::

## Device links

Copy your device link in Settings. Opening `synra://device?id=<UUID>` on the other device helps locate the matching record. Choose the scan option if the peer is missing. If an app blocks custom links, paste the UUID into device search. Opening a link never pairs or unblocks a device.

## Unpair or block

Unpairing interrupts transfers to that device and removes the local relationship. Clear the record on the peer too before pairing again. Unblocking allows new requests and leaves the device unpaired.

See [plugin permissions](/guide/plugins) and [discovery troubleshooting](/guide/troubleshooting).
