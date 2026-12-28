---
title: Downloading Media with yt-dlp
description: >-
  yt-dlp is an actively-maintained fork of youtube-dl for downloading video and
  audio from YouTube and hundreds of other sites, with better performance and
  much more frequent updates.
order: 7
tags:
  - linux
  - cli
  - tools
draft: false
author: abdallah-shehawey
---

`yt-dlp` is an advanced command-line tool for downloading videos and audio from YouTube, Zoom, SharePoint (where Teams keeps its meeting recordings), Google Drive, and hundreds of other sites — a feature-rich fork of `youtube-dl` with frequent updates and better performance. This guide covers installing it on Ubuntu/Debian, Fedora, and Windows, along with essential usage examples.

## Install on Ubuntu / Debian

### Method 1: via apt (official repo)

The simplest method for most users:

```bash
sudo apt update
sudo apt install yt-dlp -y
```

### Method 2: via pipx (latest features)

Requires Python 3. Best for getting the absolute latest features. Current Ubuntu and Debian releases refuse system-wide `pip` installs, so use `pipx`, which gives the tool an environment of its own:

```bash
sudo apt install pipx -y
pipx ensurepath                  # once, then open a new terminal
pipx install "yt-dlp[default]"
```

### Method 3: standalone binary (recommended)

Downloads the binary directly — ideal if you don't want dependency management. This is the x86-64 build; on ARM64 the file is called `yt-dlp_linux_aarch64`:

```bash
sudo wget https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -O /usr/local/bin/yt-dlp
sudo chmod +x /usr/local/bin/yt-dlp
```

Verify installation:

```bash
yt-dlp --version
```

## Install on Fedora

### Method 1: via dnf

```bash
sudo dnf install yt-dlp -y
```

### Method 2: standalone binary (latest version)

```bash
sudo wget https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -O /usr/local/bin/yt-dlp
sudo chmod +x /usr/local/bin/yt-dlp
```

Verify installation:

```bash
yt-dlp --version
```

## Install on Windows

### Method 1: standalone EXE (easiest way)

1. Download the latest `yt-dlp.exe` from the [official releases page](https://github.com/yt-dlp/yt-dlp/releases/latest).
2. Move `yt-dlp.exe` to a permanent folder, e.g. `C:\yt-dlp\`.
3. Add it to PATH: search **"Edit the system environment variables"** in Windows Search → **Environment Variables** → select **Path** → **Edit** → **New** → paste the folder path.
4. Test in CMD or PowerShell:

```bash
yt-dlp --version
```

### Method 2: Chocolatey (optional)

```bash
choco install yt-dlp -y
```

## Two Helpers to Install Next to It

- **ffmpeg** merges the separate video and audio streams of the best formats, and converts audio to MP3. Install it with `sudo apt install ffmpeg` on Ubuntu/Debian or `sudo dnf install ffmpeg-free` on Fedora.
- **A JavaScript runtime** is needed for YouTube. The recommended one is [Deno](https://docs.deno.com/runtime/getting_started/installation/); `yt-dlp` uses it as soon as it is on your `PATH`.

## Quick Usage Examples

Download best quality video:

```bash
yt-dlp "https://www.youtube.com/watch?v=VIDEO_ID"
```

Download audio only (convert to MP3):

```bash
yt-dlp -x --audio-format mp3 "https://www.youtube.com/watch?v=VIDEO_ID"
```

Download a full playlist:

```bash
yt-dlp "PLAYLIST_URL"
```

## Keeping It Updated

Update it the same way you installed it:

```bash
sudo yt-dlp -U         # standalone binary in /usr/local/bin
pipx upgrade yt-dlp    # pipx
```

A version from `apt` or `dnf` updates with the rest of the system.

> **Notes:**
>
> - Stay updated — site support changes constantly as platforms tweak their players.
> - Some sites throttle or block excessive automated downloads; use it responsibly.
> - Respect copyright and each platform's terms of service.

🔗 **Official Repository**: 👉 [https://github.com/yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp)
