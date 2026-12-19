---
title: Signing & Packaging
description: Sign plugin files, package a local installer and validate a static registry index.
---

# Signing & Packaging

Build, verify, sign and package the exact files you intend to distribute.
The CLI's publish command validates a static distribution locally. Uploading is a separate action.

## Create a signing key

```sh
synra-plugin sign --generate-key
```

The command prints private signing material. Store it securely outside the project and package.
Follow the output for the corresponding public key. A signing key file contains 32 bytes as hex.

::: warning Keep private signing material out of logs
Do not run key generation in shared CI logs or commit its output.
A publisher's key needs a separate protected backup.
:::

## Sign and check the built package

```sh
synra-plugin build
synra-plugin verify --dir dist
synra-plugin sign --dir dist --key path/to/private-key
synra-plugin sign --dir dist --verify path/to/public-key.txt
```

The signature binds the manifest digest and the digest of the Wasm component.
Changing an artifact or rebuilding requires a new signature.
It does not make an unreviewed publisher trustworthy or grant any capability.

## Package and inspect

```sh
synra-plugin pack --dir dist --out plugin.synra
```

Open `plugin.synra` in the desktop plugin manager or the Android package picker.
Check the publisher fingerprint and permissions before installing and enabling. Plugin signatures,
Windows code signing and Android APK signing are independent. For registry distribution, run `synra-plugin pack --dir dist --out plugin.tgz`.
The two formats contain the same signed files but use different archive formats.

## Static distribution

For `@your-scope/hello-synra` keep each version in its own archive.
The following commands create the index and check it locally without uploading anything.

```sh
synra-plugin pack --dir dist --out bucket/@your-scope/hello-synra-0.1.0.tgz --index
synra-plugin publish --index bucket/@your-scope/hello-synra.json
```

With `--out` the index sits beside the archive. Serve both under `@your-scope/`.
For absolute links, give `--index` the bucket URL before the scope and pass the same URL
to `publish --base`. To inspect destinations without transferring files, use `upload --dry-run`
with your command template.

## Updates and user decisions

Increase the version and preserve the publisher ID and signing identity. Desktop automatic
updates require a matching trusted key, no new capabilities and an eligible version.
Manual upgrades require reviewing the new package. Revoking a key disables every plugin
using its fingerprint. Device sync only installs a missing plugin.

## Next

- [Testing](/plugins/testing).
- [Plugin management](/guide/plugins).
