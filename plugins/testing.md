---
title: Testing
description: Test the Wasm component, native panel, paired hosts and real operating system effects.
---

# Testing

Verify the package you will install, then exercise the user path in a real host.

## Package validation

```sh
synra-plugin build
synra-plugin verify --dir dist
```

| Check | Establishes |
| --- | --- |
| Manifest | Fields and constraints parse |
| Component | Actual bytes implement the required WIT ABI |
| Imports | Imported host functions have valid declarations |
| Native view | The entry and binding names satisfy manifest constraints |

Unreadable or missing artifacts fail. Passing verify does not establish business behavior,
cross-device delivery or an operating-system effect.

## Logic and page checks

Run `cargo test` before packaging. The native template distinguishes an empty device list
from an error. Exercise duplicate clicks and stale page IDs in a real component host.
Test the counter with and without `device:list`. Refresh after clicking and verify the
counter increments only once. Reopening starts a new session.

Run the built component in a host to exercise SDK imports.

## Host integration

Install and enable the actual package in one step. Open its page and invoke its actions.
Check identity, scoped grants and rejection paths through the desktop host and real Wasm.

Check both devices when testing communication. Confirm the receiver handles an event from a paired peer, then test an offline device, a disabled plugin and a revoked grant separately. Verify that the sender distinguishes a queued message, a reply and a timeout.

## Physical device acceptance

| Environment | Can establish |
| --- | --- |
| Desktop window | Native layout and interaction |
| Loopback TCP | Two-ended transport and protocol behavior |
| Recording platform adapter | Commands and cleanup at the native boundary |
| Real phone and computer | Navigation, touch behavior, native effects and measured performance |

Record which layers ran. Do not report a recording adapter as a physical pointer test.

## Before delivery

- [ ] Build and verify the final package.
- [ ] Check normal, rejected, cancelled and interrupted paths.
- [ ] Match host, SDK and author CLI versions.
- [ ] Inspect new permissions and the final signature.
- [ ] Record device coverage and limits.

## Next

- [Signing & Packaging](/plugins/publishing).
- [Troubleshooting](/guide/troubleshooting).
