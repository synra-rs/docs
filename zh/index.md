---
layout: home
title: Synra
titleTemplate: false
description: Synra 是一个由插件驱动的设备互联平台。Synra 负责设备发现、配对和通信，插件决定设备如何协作。
hero:
  name: Synra
  text: 设备互联，插件定义协作
  tagline: Synra 负责设备发现、配对和通信。设备之间能做什么，由你安装或编写的插件决定。
  image:
    src: /brand-mark.png
    alt: Synra
  actions:
    - theme: brand
      text: 快速上手
      link: /zh/guide/quick-start
    - theme: alt
      text: 安装指南
      link: /zh/guide/installation
    - theme: alt
      text: GitHub
      link: https://github.com/synra-rs/synra
features:
  - icon: { src: /icons/pair.svg, alt: '', wrap: true }
    title: 一次配对，多个插件共用
    details: Synra 在局域网内发现并连接设备。添加新插件时，直接选择已配对的设备即可。
    link: /zh/guide/devices-and-pairing
    linkText: 了解设备互联
  - icon: { src: /icons/plugin.svg, alt: '', wrap: true }
    title: 按需扩展设备功能
    details: 在 Synra 中安装、启用和管理插件。需要多台设备配合时，可以把插件同步到已配对的设备。
    link: /zh/guide/plugins
    linkText: 管理插件
  - icon: { src: /icons/exchange.svg, alt: '', wrap: true }
    title: 定义自己的跨设备操作
    details: 用 Rust 编写插件，决定一台设备上的操作如何在另一台设备上响应。通信和权限检查交给 Synra。
    link: /zh/plugins/getting-started
    linkText: 编写第一个插件
---
