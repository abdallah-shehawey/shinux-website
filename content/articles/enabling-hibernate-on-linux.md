---
title: Enabling Hibernate on Linux (Debian-based & Fedora)
description: >-
  Configure swap, GRUB, and initramfs so your machine can hibernate and resume
  exactly where you left off.
date: 2026-04-26T00:00:00.000Z
tags:
  - debian
  - fedora
  - power-management
locale: en
draft: false
author: abdallah-shehawey
---

## Overview

Hibernate saves the entire RAM state to disk and powers off the machine. When you power it back on, the system restores exactly where you left off.

For hibernate to work properly:

- Swap must exist on disk (Fedora's default zram swap lives in RAM, so it doesn't count)
- Swap size should be >= RAM
- The kernel must know where the swap is

## Debian-based distributions

Examples: Ubuntu, Linux Mint, Pop!_OS.

### Check swap

```bash
swapon --show
```

If nothing appears, you need to [create swap](/tutorials/linux-desktop-setup/linux-swap-files-explained). Check RAM:

```bash
free -h
```

Recommended: swap >= RAM.

### Find swap UUID

```bash
sudo blkid
```

Example output:

```text
/dev/sda3: UUID="xxxx-xxxx" TYPE="swap"
```

Copy the UUID.

### Configure GRUB

Edit the GRUB config:

```bash
sudo nano /etc/default/grub
```

Find:

```text
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"
```

Change to:

```text
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash resume=UUID=YOUR_SWAP_UUID"
```

### Update GRUB and reboot

```bash
sudo update-grub
sudo reboot
```

### Test hibernate

```bash
systemctl hibernate
```

## Fedora

Fedora uses Dracut instead of initramfs-tools, so the process differs slightly.

### Check swap

```bash
swapon --show
```

If the only entry is `/dev/zram0`, there is no swap on disk yet; create it first.

### Find swap UUID

```bash
sudo blkid
```

### Add the resume parameter

`grubby` adds it to every installed kernel and to the defaults for future ones, on BIOS and UEFI systems alike:

```bash
sudo grubby --update-kernel=ALL --args="resume=UUID=YOUR_SWAP_UUID"
```

### Rebuild initramfs and reboot

```bash
sudo dracut -f
sudo reboot
```

### Test hibernate

```bash
systemctl hibernate
```

## Troubleshooting

Check if the system supports hibernate:

```bash
cat /sys/power/state
```

If `disk` appears, hibernate is supported. Check the log:

```bash
journalctl -b
```

## Notes

- Swap as large as RAM is the safe size; with too little of it, `systemctl hibernate` gives up with an error
- A swapfile works, but also needs `resume_offset=`, and a swap partition is simpler (details in the [Enabling Hibernate lesson](/tutorials/linux-desktop-setup/enabling-hibernate-on-linux))
- With Secure Boot on, the kernels of Fedora, Ubuntu and Debian lock hibernation out
