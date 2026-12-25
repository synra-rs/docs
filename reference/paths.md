---
title: "Data locations"
description: "Locate the native profile, installed plugins and received files on Windows and Android."
---

# Data locations

Each profile owns its device identity, pairings, plugin permissions and settings. Check which profile the app opened before assuming data was lost.

## Windows

| Location | Contents |
| --- | --- |
| `%LOCALAPPDATA%\Programs\Synra` | Current-user installation and uninstaller |
| `%LOCALAPPDATA%\SynraNative` | Default live profile |
| `--profile <directory>` | A separate profile selected for this launch |

Use an existing preview profile only if you know its path. In PowerShell, substitute your actual directory for the example. A new directory creates a separate device identity.

```powershell
& "$env:LOCALAPPDATA\Programs\Synra\synra-desktop.exe" --profile "D:\SynraProfiles\test"
```

### Inside the profile

| Relative path | Purpose |
| --- | --- |
| `kernel.db` | SQLite state including pairings, plugin records and preferences |
| `native-profile.lock` | Native profile marker and exclusive lock |
| `native-session.json` | Desktop startup and abnormal exit tracking |
| `plugins/` | Installed manifests, components and associated package files |
| `plugin-files/<space-id>/<file-id>/file-<name>` | Verified copy in the receiving plugin’s private store |

A second launch for the same profile wakes its window. Windows login startup uses the default profile. The app refuses an existing database without its native marker. Avoid fabricating a lock file or reusing an unrelated database.

## Android

The app keeps the profile in `noBackupFilesDir/profile` in private storage. The preview ID is `com.synra.app.nativepreview`. The release ID is `com.synra.app`. They use separate storage.

Use **My files** in the Synra plugin to export a copy to system storage. Recent transfer history ends with the process. Saved files remain available after a restart. Export files you need before clearing data or uninstalling.

## Backup and removal

Exit Synra completely, including the tray process, before copying the Windows profile. Preserve the entire directory and protect the backup. Running the same identity on two devices can confuse pairing. The Windows uninstaller leaves the profile in place.

[Plugin removal](/guide/plugins) deletes that plugin's local data. Review diagnostic exports before sending them to anyone.
