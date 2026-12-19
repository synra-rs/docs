---
title: "数据位置"
description: "查找 Windows 和 Android 原生资料、已安装插件和接收文件。"
---

# 数据位置

每份资料拥有独立的设备身份、配对关系、插件权限和设置。看不到原有设备或插件时，先确认应用打开了哪份资料。

## Windows

| 路径 | 内容 |
| --- | --- |
| `%LOCALAPPDATA%\Programs\Synra` | 当前用户的程序与卸载器 |
| `%LOCALAPPDATA%\SynraNative` | 实时模式默认资料目录 |
| `--profile <目录>` | 此次启动显式指定的独立资料目录 |

如果曾用预览脚本启动，请先确认脚本中的路径。在 PowerShell 中把示例目录换成实际路径。使用新目录会创建另一份设备身份。

```powershell
& "$env:LOCALAPPDATA\Programs\Synra\synra-desktop.exe" --profile "D:\SynraProfiles\test"
```

### 资料目录内

| 相对路径 | 用途 |
| --- | --- |
| `kernel.db` | SQLite 数据库，包含配对、插件记录与偏好设置 |
| `native-profile.lock` | 原生资料标记与独占锁 |
| `native-session.json` | 桌面启动与异常退出记录 |
| `plugins/` | 已安装的清单、组件和相关包文件 |
| `inbox/received-<请求编号>/file-<文件名>` | 校验后保存的附件，每个请求使用独立目录 |

同一份资料再次启动会唤醒已有窗口。登录启动使用默认资料。已有数据库缺少原生资料标记时，宿主会拒绝启动。请勿手动伪造锁文件或混用其他数据库。

## Android

资料位于应用私有存储的 `noBackupFilesDir/profile`。预览版 ID 是 `com.synra.app.nativepreview`，Release 版是 `com.synra.app`，两者使用独立资料。

请在「文件收件箱 → 已保存」中另存文件到系统存储。进程结束后，本次传输记录会清空，已保存文件仍可在重启后查看。清除应用数据或卸载前请先另存。

## 备份与移除

备份 Windows 资料前，请完全退出 Synra，包括托盘进程。完整复制资料目录并妥善保管，不要让两台设备使用同一份身份。Windows 卸载器会保留资料目录。

[卸载插件](/zh/guide/plugins)会删除该插件的本地数据。导出诊断信息后，请先检查再分享。
