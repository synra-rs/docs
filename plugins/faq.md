---
title: FAQ
---

# FAQ

## Does every plugin need Rust?

Both templates use Rust to build a Wasm component. A native page lives in that component.
The host supplies the widgets.

## Why does a no-permission plugin need approval?

An empty capability list means no additional capabilities are requested.
Running installed code is still an explicit user decision. Choose **Allow running**, then enable it.

## Do I need a JavaScript client?

No. The native template uses the Rust SDK. The host opens a page and renders its view tree.

## Can a plugin directly access the OS?

Wasm calls host imports. The host checks grants and scope at call time. Pairing cannot replace
an explicit decision required from the receiver.

## Does an API in the SDK work on every host?

Check the platform and the current grant. For example, a plugin may declare `device:list` as
optional. If the user declines, the counter can run and the host denies device reads.
Handle errors even after `env_can` succeeds.

## Can I use a device name as a target?

Use its canonical UUID. Names are display text and can change or collide.
A device discovered as `desktop` is a valid computer candidate without identifying its exact OS.

## Can a plugin keep working after I leave its page?

Only work with an appropriate host-owned lifetime can outlive a page.
An interactive control session ends when its page is hidden or closed, permissions change or
the connection is lost. Mobile background execution is not guaranteed.

## Are paired connections encrypted?

Current device communication uses plain TCP. The pairing code is a human check, not a shared
encryption secret. Use a trusted local network.

## What does a successful test prove?

See [Testing](/plugins/testing). A rendered page, real component, loopback connection and
physical platform effect are different evidence.

## Where do I report a problem?

Use the plugin repository for plugin behavior, the application repository for page hosting and
management, and the core repository for the kernel, SDK or author tool. Include versions and
the first error without private data.
