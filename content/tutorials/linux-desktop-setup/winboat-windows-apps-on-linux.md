---
title: Running Windows Applications on Linux Seamlessly with WinBoat (Docker)
description: >-
  How WinBoat uses Docker to run Windows applications like Microsoft Office and
  Photoshop directly on your Linux desktop, each one in a window of its own.
order: 25
tags:
  - linux
  - windows
  - docker
  - desktop
draft: false
author: abdallah-shehawey
---

**WinBoat** is an open-source app for running Windows applications on a Linux desktop. Windows itself runs as a virtual machine inside a Docker container that WinBoat creates and manages, so there is no virtual machine to build and configure by hand.

Rather than launching an isolated desktop environment in a separate window, WinBoat keeps Windows running in the background and shows only the application you opened.

---

## Key Features

- **Seamless Desktop Integration**: Windows applications sit on your desktop alongside native ones, each in its own window.
- **Docker-Powered Setup**: Windows lives in a container that WinBoat installs, starts, and stops for you.
- **One-Click Launch**: Clicking an application in WinBoat opens its window directly on your Linux desktop.
- **Beta Stage**: In active development and improving quickly, so expect to run into a bug now and then.

---

## Prerequisites

Before setting up WinBoat, ensure your Linux system has:

1. **Docker and Docker Compose v2**:
   On Ubuntu:
   ```bash
   sudo apt update
   sudo apt install docker.io docker-compose-v2 -y
   sudo systemctl enable --now docker
   sudo usermod -aG docker $USER
   ```
   Log out and back in, so that the new group takes effect. For other distributions, follow [Docker's own guide](https://docs.docker.com/engine/install/). Docker Desktop is not supported.

2. **KVM Virtualization Enabled**:
   Verify KVM support:
   ```bash
   lsmod | grep kvm
   ```
   If nothing is printed, enable virtualization in the BIOS/UEFI first.

3. **FreeRDP 3**:
   WinBoat uses it to show each Windows application in its own window. The FreeRDP project lists [the packages for each distribution](https://github.com/FreeRDP/FreeRDP/wiki/PreBuilds).

4. **Enough Room for Windows**:
   At least 4 GB of RAM, 2 CPU threads, and 32 GB of free disk space.

---

## Installation & Setup

1. **Download WinBoat**:
   Get the latest version from the [releases page](https://github.com/winboat-org/winboat/releases): a `.deb` for Debian and Ubuntu, an `.rpm` for Fedora, or an AppImage for everything else.

2. **Install It**:
   In the folder you downloaded it to:
   ```bash
   # Debian / Ubuntu
   sudo apt install ./winboat-*-amd64.deb

   # Fedora
   sudo dnf install ./winboat-*-x86_64.rpm
   ```

3. **Set Up Windows**:
   Open WinBoat and follow its setup. It asks for your preferences and how much of the machine Windows may use, then installs Windows in the container for you.

4. **Open Your Applications**:
   Once Windows is running, WinBoat lists the software installed in it (e.g. Microsoft Office, Photoshop). Open one, and it appears in its own window on your Linux desktop. Version 0.9.2 opens them from WinBoat itself; shortcuts in the Linux application menu have been added to the project since, for a later release.

---

## Official Links

- **Official Website**: 👉 [https://www.winboat.app/](https://www.winboat.app/)
- **Official Repository**: 👉 [https://github.com/winboat-org/winboat](https://github.com/winboat-org/winboat)
