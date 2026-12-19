---
layout: home
title: Synra
titleTemplate: false
description: Synra is a platform for connecting devices. It handles discovery, pairing and communication so plugins can define how devices work together.
hero:
  name: Synra
  text: Pair once. Do more with plugins.
  tagline: Synra handles device discovery, pairing and communication. The plugins you install or build define how your devices work together.
  image:
    src: /brand-mark.png
    alt: Synra
  actions:
    - theme: brand
      text: Get started
      link: /guide/quick-start
    - theme: alt
      text: Installation
      link: /guide/installation
    - theme: alt
      text: GitHub
      link: https://github.com/synra-rs/synra
features:
  - icon: { src: /icons/pair.svg, alt: '', wrap: true }
    title: Pair once
    details: Synra connects devices on your local network. Each new plugin can use the devices you’ve already paired.
    link: /guide/devices-and-pairing
    linkText: Connect your devices
  - icon: { src: /icons/plugin.svg, alt: '', wrap: true }
    title: Extend your devices
    details: Install and manage plugins in Synra. When a plugin needs to run on another device, sync it directly to a paired device.
    link: /guide/plugins
    linkText: Manage plugins
  - icon: { src: /icons/exchange.svg, alt: '', wrap: true }
    title: Build your own
    details: Use Rust to define how an action on one device triggers a response on another. Synra handles delivery and permission checks.
    link: /plugins/getting-started
    linkText: Write your first plugin
---
