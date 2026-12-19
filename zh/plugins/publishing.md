---
title: 签名与打包
description: 给插件签名、打包本地安装文件并验证静态分发索引。
---

# 签名与打包

按构建、校验、签名和打包的顺序准备实际分发文件。
作者 CLI 的 publish 命令校验静态分发文件，不会隐式上传。

## 创建签名密钥

```sh
synra-plugin sign --generate-key
```

命令会打印私密签名材料。请在项目和包之外安全保存，
并按输出核对对应公钥。私钥文件使用十六进制表示的 32 字节内容。

::: warning 不要把私密签名材料写入日志
不要在共享 CI 日志中运行密钥生成，也不要提交输出。
发布者密钥需要单独保护的备份。
:::

## 签名并核对构建包

```sh
synra-plugin build
synra-plugin verify --dir dist
synra-plugin sign --dir dist --key path/to/private-key
synra-plugin sign --dir dist --verify path/to/public-key.txt
```

签名绑定清单摘要及 Wasm 组件摘要。
修改文件或重新构建后，需要重新签名。
签名不会让未经核实的发布者自动可信，也不会授予能力。

## 打包与检查

```sh
synra-plugin pack --dir dist --out plugin.synra
```

在桌面端插件管理或 Android 插件导入界面选择 `plugin.synra`，核对发布者指纹与权限后再安装并启用。
插件签名、Windows 代码签名和 Android APK 签名彼此独立。
供注册表分发时运行 `synra-plugin pack --dir dist --out plugin.tgz`。
两种归档包含相同的签名文件，封装格式不同。

## 静态分发

以 `@your-scope/hello-synra` 为例，每个版本应有独立的归档文件。
以下命令生成索引并在本地校验，全程不会上传文件。

```sh
synra-plugin pack --dir dist --out bucket/@your-scope/hello-synra-0.1.0.tgz --index
synra-plugin publish --index bucket/@your-scope/hello-synra.json
```

指定 `--out` 后，索引和归档在同一目录。对外提供时将两者放在 `@your-scope/` 下。
需要绝对地址时，为 `--index` 指定不含作用域的存储桶根地址，校验时将同一地址传给
`publish --base`。可以用 `upload --dry-run` 配合自己的命令模板预览目标地址。

## 更新与用户决定

提高版本号并保持发布者 ID 与签名身份一致。桌面自动更新要求密钥相同且受信任、权限没有新增、版本符合更新策略。
手动升级需要重新审核新包。吊销密钥将停用所有使用该指纹的插件。设备同步只安装对方缺少的插件。

## 下一步

- [测试](/zh/plugins/testing)。
- [插件管理](/zh/guide/plugins)。
