---
title: Project Structure
description: Find guest entry points, native views and package files in a Rust plugin.
---

# Project Structure

## Source layout

```text
hello-synra/
├─ .gitignore
├─ README.md
├─ Cargo.toml
├─ Cargo.lock
├─ rust-toolchain.toml
├─ manifest.json
└─ src/
   ├─ lib.rs
   └─ view.rs
```

The `native` template generates a standalone Rust workspace. Cargo creates the lockfile on
first build. The toolchain file selects the compiler and Wasm target.
`src/lib.rs` implements the plugin entry points and exports the component. `src/view.rs`
owns the page state and interactions. The `headless` template omits that module.

## Separate views from event handling

An enabled plugin can handle permitted background events even after the user closes its panel. For two-device communication, keep the event handler independent of the page.

- Keep inputs, device selection and interaction state for the current page in `view.rs`.
- Check event sources and payloads in `on_event`. Move this logic to `events.rs` as it grows.
- Isolate reply matching in a function and test timeouts, duplicates and unexpected peers.

## Package layout

```text
dist/
├─ manifest.json
├─ plugin.wasm
└─ signature.json
```

The CLI turns the compiled `cdylib` into `plugin.wasm`. Signing adds `signature.json`.
The build directory also contains local bookkeeping. Use `synra-plugin pack --dir dist --out plugin.synra`
to include only the manifest, component and optional signature.

## Runtime data

Keep saved data in host-managed plugin storage and signing keys outside the project.
Installing an update replaces the package while preserving plugin data.

## Next

- [The Manifest](/plugins/manifest).
- [Writing the Logic](/plugins/authoring).
- [Testing](/plugins/testing).
