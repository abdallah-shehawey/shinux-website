---
title: Auto-Starting WhatsApp and Telegram (Minimized or Tray)
description: >-
  Start WhatsApp and Telegram hidden in the system tray when your Linux desktop
  loads, using the options they offer, plus a wmctrl script for applications
  that have none.
order: 19
tags:
  - linux
draft: false
author: abdallah-shehawey
---
Many daily applications don't start minimized to the system tray on Linux desktop startup by themselves. This guide shows how to set it up for WhatsApp and Telegram with the start-hidden options they offer, and how to script window closing with `wmctrl` for an application that has none.

---

## 🟢 WhatsApp

WhatsApp ships no Linux client of its own, so this depends on the client you use. The Flatpak this guide was first written for, `io.github.mimbrero.WhatsAppDesktop`, has been removed from Flathub. The two below are maintained, and both can start hidden without a helper script.

### Option 1: `whatsapp-desktop`

[`whatsapp-desktop`](/articles/shinux-package-repository#whatsapp-desktop--whatsapp-with-calls-and-screen-sharing), from the shinux repository, needs no setup at all: the package installs its own autostart entry, and the client starts in the tray when you log in. To turn that off or on again, open Settings (`Ctrl+,`) and use **Start hidden at login**.

### Option 2: ZapZap

[ZapZap](https://flathub.org/apps/com.rtosta.zapzap) is available on Flathub:
```bash
flatpak install flathub com.rtosta.zapzap
```

In its settings, under **System and startup**, turn on **Start with the system** and **Start in the background**.

---

## 🪟 Any Other App: Close the Window with `wmctrl`

Some applications stay in the system tray when their window is closed but have no option to start that way. The workaround is to launch the application normally and have `wmctrl` close the window right after it appears.

### Step 1: Install `wmctrl`
`wmctrl` is a CLI tool that interacts with an EWMH/NetWM compatible X Window Manager. On a Wayland session it only sees applications that run through XWayland. Install it using your package manager:
```bash
# Ubuntu / Debian
sudo apt update && sudo apt install -y wmctrl

# Fedora
sudo dnf install wmctrl
```

### Step 2: Create a Launch Script
Create a simple shell script to launch the application, wait for it to start, and then tell the window manager to close its window.
```bash
mkdir -p ~/.local/bin ~/.config/autostart
nvim ~/.local/bin/app-hidden.sh
```

Add the following content, with the application's own command and window title:
```bash
#!/bin/bash

# Launch the application in the background
flatpak run <APP_ID> &

# Wait a few seconds for the window to appear
sleep 5

# Close the window gracefully (keeps the application in the tray)
wmctrl -c "<WINDOW_TITLE>"
```

Make the script executable:
```bash
chmod +x ~/.local/bin/app-hidden.sh
```

### Step 3: Create an Autostart Entry
To run this script automatically when you log in, create a `.desktop` file in your user's autostart directory:
```bash
nvim ~/.config/autostart/app-hidden.desktop
```

Add the following configuration. `Exec=` needs the full path, since `~` and `$HOME` are not expanded there:
```ini
[Desktop Entry]
Type=Application
Name=My App (Hidden)
Exec=/home/YOUR_USERNAME/.local/bin/app-hidden.sh
X-GNOME-Autostart-enabled=true
Hidden=false
NoDisplay=false
```

---

## 🔵 Telegram

Telegram has built-in support for starting minimized in the system tray, so one autostart entry is all it takes.

### Step 1: Create the Telegram Autostart Entry
Create a desktop entry directly in the autostart folder:
```bash
nvim ~/.config/autostart/telegram.desktop
```

### Step 2: Configure with the `-startintray` Flag
Add the configuration, using the `-startintray` parameter in the execution line:
```ini
[Desktop Entry]
Type=Application
Name=Telegram (Flatpak)
Exec=flatpak run org.telegram.desktop -startintray
X-GNOME-Autostart-enabled=true
Hidden=false
NoDisplay=false
```

Make the file executable:
```bash
chmod +x ~/.config/autostart/telegram.desktop
```
