---
title: Mirroring Your Android Screen with scrcpy
description: >-
  scrcpy displays and controls an Android phone from a Linux PC, over either USB
  or Wi-Fi, with low latency and no root required — a solid open-source
  replacement for tools like Iriun.
order: 6
tags:
  - linux
draft: false
author: abdallah-shehawey
---
`scrcpy` displays and controls an Android phone from a Linux PC, over either USB or Wi-Fi, with low latency and no root required — a solid open-source replacement for tools like Iriun.

## Installation

Prebuilt packages exist for most distros:

```text
Debian / Ubuntu : apt install scrcpy        (often an outdated version in repos)
Arch Linux      : pacman -S scrcpy
Fedora          : official build from GitHub (steps below)
Gentoo          : emerge scrcpy
```

For up-to-date package availability across distros, check [repology.org/project/scrcpy/versions](https://repology.org/project/scrcpy/versions).

Fedora's own repositories don't carry scrcpy, and the `zeno/scrcpy` COPR this guide used to recommend was deleted in December 2026. Use the static build from the [official releases](https://github.com/Genymobile/scrcpy/releases/latest) instead, with `v` set to the newest version:

```bash
v=5.2
sudo dnf install android-tools
curl -LO https://github.com/Genymobile/scrcpy/releases/download/v$v/scrcpy-linux-x86_64-v$v.tar.gz
mkdir -p ~/.local/bin
tar xf scrcpy-linux-x86_64-v$v.tar.gz -C ~/.local
ln -sf ~/.local/scrcpy-linux-x86_64-v$v/scrcpy ~/.local/bin/scrcpy
```

`android-tools` provides the `adb` command used below. If you still have the old COPR enabled, remove it with `sudo dnf copr remove zeno/scrcpy`.

To build from source on Debian/Ubuntu, the dependencies are:

```bash
sudo apt install ffmpeg libsdl3-0 libusb-1.0-0 adb wget va-driver-all \
                 gcc git pkg-config meson ninja-build libsdl3-dev \
                 libavcodec-dev libavdevice-dev libavformat-dev libavutil-dev \
                 libswresample-dev libusb-1.0-0-dev libv4l-dev libdrm-dev
```

## Phone Setup

**Enable Developer Options:** Settings → About phone → tap "Build number" 7 times.

**Enable debugging:** Settings → Developer options → turn on both USB debugging and Wireless debugging (Android 11+).

## Method 1: USB (Most Stable)

Connect the phone, accept the debugging prompt it shows, then:

```bash
scrcpy
```

The phone screen appears immediately.

## Method 2: Wi-Fi

Both phone and PC must be on the same Wi-Fi network.

**Option A — legacy TCP/IP** (doesn't work on every phone):

```bash
adb tcpip 5555
adb connect <IP_ADDRESS>:5555
adb devices          # verify
scrcpy -e
```

**Option B — Wireless Debugging (recommended, Android 11+):** this is the official, stable method.

On the phone: Settings → Developer options → Wireless debugging → on, then pair the device with the pairing code shown. The phone displays an IP address, a pairing port, and a pairing code.

On the PC:

```bash
adb pair <IP_ADDRESS>:<PAIR_PORT>   # enter the pairing code when prompted
adb connect <IP_ADDRESS>:<CONNECT_PORT>
adb devices                          # verify
scrcpy -e
```

Fully wireless, stable, no cable needed once paired.

## Verifying the Connection

```bash
adb devices
```

```text
<IP_ADDRESS>:<PORT>    device
```

## Useful scrcpy Options

```bash
scrcpy --video-source=camera --camera-facing=front   # show the front camera instead of the screen (Android 12+)
scrcpy -e --video-bit-rate=4M                        # limit bitrate — helps on a weaker Wi-Fi link
scrcpy --max-fps=30                                  # cap the frame rate
```

> **Notes:**
>
> - USB is always the most stable option; Wi-Fi quality depends on the router and signal strength.
> - Wireless Debugging is preferred over the legacy `adb tcpip 5555` method.
> - No root access is required either way.
