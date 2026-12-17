---
title: Project Structure
---

# Project Structure

## Source layout

```text
hello-synra/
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
