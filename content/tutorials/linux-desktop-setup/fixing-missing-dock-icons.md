---
title: Fixing Missing Dock Icons (StartupWMClass)
description: >-
  When the GNOME Dock shows a generic icon for a running app, its window does
  not match its .desktop file. How to find the correct StartupWMClass value
  and fix the mapping.
order: 15
tags:
  - linux
draft: false
author: abdallah-shehawey
---
Occasionally an app shows the right icon in the GNOME Applications menu, but once launched, the Dock displays a generic icon instead. That happens when GNOME can't match the running window to the app's `.desktop` file — usually because the window's `WM_CLASS` doesn't line up with what GNOME expects. Adding the correct `StartupWMClass` value fixes the mapping.

## Find the Running App's `WM_CLASS`

Open GNOME's built-in debugger:

```text
Alt + F2  →  type "lg"  →  Enter
```

This opens **Looking Glass**. Go to the **Windows** tab, find the app in the list, and copy the value shown next to `wmclass` — for example:

```text
wmclass: qpdfview.local.qpdfview
```

## Add It to the `.desktop` File

If the app came from the distribution's packages, copy its file into your user folder first. The copy takes precedence over the original and survives updates:

```bash
mkdir -p ~/.local/share/applications
cp /usr/share/applications/appname.desktop ~/.local/share/applications/
nvim ~/.local/share/applications/appname.desktop
```

Add this line inside the `[Desktop Entry]` section:

```ini
StartupWMClass=<wmclass>
```

Example:

```ini
[Desktop Entry]
Name=qpdfview
Exec=qpdfview
Icon=qpdfview
StartupWMClass=qpdfview.local.qpdfview
```

## Update the Desktop Database and Re-log

```bash
update-desktop-database ~/.local/share/applications
```

Log out and back in for GNOME to pick up the change.

## Result

GNOME now correctly matches the running window to its `.desktop` file, and the Dock shows the proper icon instead of a generic placeholder.

> **Why this happens:** GNOME identifies running applications by a window's `WM_CLASS` (or app ID). If that value doesn't match anything in the `.desktop` file, the app is effectively "untracked" from the Dock's point of view. This is especially common with Qt applications, and can also show up when using a custom icon theme. It works the same way on both Wayland and X11.
