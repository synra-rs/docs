---
title: Your First Plugin
---

# Your First Plugin

Build a Rust component, install it in the native desktop app and try it with and without device access.

## Prepare the toolchain

Install the developer CLI and its Wasm target with Rustup.

```sh
rustup toolchain install 1.99.1 --profile minimal --component rustfmt,clippy --target wasm32-unknown-unknown
cargo +1.99.1 install synra-plugin-cli --git https://github.com/synra-rs/synra-core.git --rev 3f174b0a1636c937038a114d10c9760b34f049af --locked
```

## Create a project

```sh
synra-plugin new @your-scope/hello-synra --template native --dir hello-synra --title "Hello Synra"
cd hello-synra
```

| Template | What you get |
| --- | --- |
| `headless` (default) | A background component with no permissions |
| `native` | A stateful component with a host-rendered page and optional device access |

The new project includes its own workspace, toolchain selection and SDK revision.
Choose your own publisher ID in `manifest.json` before sharing a package.

## Build and verify

```sh
cargo test
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

The CLI converts Cargo output into a component, checks its imports and stages the package in
`dist/`. Commit `Cargo.lock` so another developer can resolve the same dependencies.

::: tip Local installation
Use the `.synra` extension for the desktop installer. The default `.tgz` format is for a registry.
:::

## Install and open

In Synra, open **Plugins**, select `plugin.synra` and review the package. This example is
unsigned. Install it only if you built it yourself.

Approve execution with `device:list` unchecked, then enable and open the plugin.
Increment the counter and refresh. The count should stay the same, with no device names visible.
Disable the plugin, grant `device:list` and enable it again to see your paired devices.

## Next

- [Project Structure](/plugins/structure).
- [Writing the Logic](/plugins/authoring).
- [Building a UI](/plugins/ui).
