# Synra Docs

The website and user documentation for [Synra](https://synra-app.dev), a plugin-based platform for connecting devices. Synra handles discovery, pairing and communication. Plugins define how devices work together.

## Read the documentation

| Section | For |
| --- | --- |
| [Guide](https://synra-app.dev/guide/introduction) | Connecting devices, managing plugins and permissions and troubleshooting |
| [Plugin authoring](https://synra-app.dev/plugins/getting-started) | Building Rust/Wasm plugins with host-rendered GPUI and Compose views |
| [Reference](https://synra-app.dev/reference/capabilities) | Capabilities, events, errors, data locations and platform support |
| [简体中文](https://synra-app.dev/zh/) | The same documentation in Chinese |

The site describes current behavior and its limits. Internal decisions and historical investigations live in the separate [design repository](https://github.com/synra-rs/design-docs).

## Work on the site

Built with VitePress, using the shared Synra theme. Preserve the existing typography and navigation.
Use clear sections, short paragraphs, comparison tables and titled containers.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for local preview, bilingual checks, schema checks and the writing guide.

## Related projects

[Application](https://github.com/synra-rs/synra) · [Rust kernel](https://github.com/synra-rs/synra-core)

## License

MIT
