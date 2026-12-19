---
title: "Your first plugin"
description: "Build a native Rust counter, verify its Wasm imports and test optional device access."
---

# Your first plugin

Start with a local counter. It shows the host role, language, theme and device access. Only one running [desktop host](/guide/installation) is required.

## Prepare the toolchain

Install Rustup and a native linker. Use the author CLI for the [Core revision used by this app](https://github.com/synra-rs/synra/blob/main/scripts/native-revisions.ps1).

```sh
rustup toolchain install 1.99.1 --profile minimal --component rustfmt,clippy --target wasm32-unknown-unknown
cargo +1.99.1 install synra-plugin-cli --git https://github.com/synra-rs/synra-core.git --rev 2648add90345bdb263a8560f310f934f521b3501 --locked
```

## Create a project

```sh
synra-plugin new @your-scope/hello-synra --template native --dir hello-synra --title "Hello Synra"
cd hello-synra
```

| Template | Generated behavior |
| --- | --- |
| `native` | Stateful Wasm component with a counter, a host-rendered page and optional device access |
| `headless` (default) | Background component with no page and no requested permissions |

The CLI generates an independent Rust workspace with its own toolchain and SDK revision. Keep the generated pin for this example. Replace the sample scope and publisher before distributing your own project.

## Build and verify

```sh
cargo test
synra-plugin build
synra-plugin verify --dir dist
synra-plugin pack --dir dist --out plugin.synra
```

Commit the generated `Cargo.lock`. The CLI turns the compiled library into a Wasm component, checks the manifest and imports, and writes the package files under `dist/`. The final command creates `plugin.synra` in your project root.

## Try it in the native app

1. Press **Ctrl+3**, choose `plugin.synra` and review the package. The example is unsigned. Only use a build you trust.
2. Click **Install and enable**, then open the plugin. The available `device:list` permission is included by default. An empty device list is valid.
3. Click **Increment** once. Refresh the view and check the count stays at one. Closing the page ends the session.
4. Disable the plugin, remove the optional `device:list` grant and re-enable it. Reopen the panel. It should report missing access while the counter still works.

## Next

Read the [project structure](/plugins/structure), [manifest](/plugins/manifest) and [native UI guide](/plugins/ui). For a complete project, see the [Starter source](https://github.com/synra-rs/synra-plugin-starter).
