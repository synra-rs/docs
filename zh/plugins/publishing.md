---
title: 签名与打包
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

签名绑定清单摘要及Wasm 组件摘要。
修改文件或重新构建后，需要重新签名。
签名不会让未经核实的发布者自动可信，也不会授予能力。

## 打包与检查

```sh
synra-plugin pack --dir dist --out plugin.synra
```

在桌面插件管理中打开 `plugin.synra`，核对发布者指纹与权限后再批准。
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

使用有意义的版本，并保持发布者身份一致。
新增能力需要检查；安装更新不代表允许所有新操作。
公钥变化和发布者撤销也有独立的信任决定。

## 下一步

- [测试](/zh/plugins/testing)。
- [插件管理](/zh/guide/plugins)。
