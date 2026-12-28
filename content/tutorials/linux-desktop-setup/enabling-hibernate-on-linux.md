---
title: Enabling Hibernate on Linux
description: >-
  Hibernate saves RAM to disk and powers the machine off completely. The swap
  it needs, how to tell the kernel where to find it, and the steps on
  Debian-based distros and Fedora.
order: 3
tags:
  - linux
draft: false
author: abdallah-shehawey
---
Hibernate saves the entire contents of RAM to disk and powers the machine off completely; powering back on restores the session exactly where it was left, with no battery drain in between (unlike suspend-to-RAM). For it to work, three things need to be true: swap must exist on disk (the zram swap Fedora sets up by default lives in RAM, so it doesn't count), it must be large enough for what is in RAM (as large as RAM is the safe size), and the kernel needs to be told where to find it at boot. The exact steps differ slightly between Debian-based distros and Fedora.

## Debian-based Distributions (Ubuntu, Mint, Pop!_OS)

**Check swap and RAM:**

```bash
swapon --show
free -h
```

If `swapon --show` prints nothing, swap needs to be created first — see the [swap-file guide](/tutorials/linux-desktop-setup/linux-swap-files-explained).

**Find the swap UUID:**

```bash
sudo blkid
```

```text
/dev/sda3: UUID="xxxx-xxxx" TYPE="swap"
```

**Configure GRUB** to tell the kernel where to resume from:

```bash
sudo nano /etc/default/grub
```

Change:

```ini
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"
```

to:

```ini
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash resume=UUID=YOUR_SWAP_UUID"
```

**Apply it and reboot,** so that the running kernel has the new parameter:

```bash
sudo update-grub
sudo reboot
```

**Test:**

```bash
systemctl hibernate
```

## Fedora

Fedora uses Dracut instead of `initramfs-tools`, so rebuilding the initramfs is a separate, explicit step.

```bash
swapon --show
sudo blkid
```

If the only entry is `/dev/zram0`, there is no swap on disk yet; create it first.

Add the parameter with `grubby`. It covers every installed kernel and the defaults for future ones, on BIOS and UEFI systems alike:

```bash
sudo grubby --update-kernel=ALL --args="resume=UUID=YOUR_SWAP_UUID"
```

Rebuild the initramfs so Dracut knows about the resume device, then reboot:

```bash
sudo dracut -f
sudo reboot
```

Test:

```bash
systemctl hibernate
```

## Troubleshooting

Check whether the kernel reports hibernate support at all:

```bash
cat /sys/power/state
```

If `disk` appears in the output, hibernate is supported. If it fails to resume, check the boot log:

```bash
journalctl -b
```

> **Notes:**
>
> - The image is compressed, so swap smaller than RAM can be enough. When it isn't, `systemctl hibernate` gives up with an error and the machine stays on.
> - A swap file works too, but the kernel then needs two values: `resume=` takes the UUID of the filesystem the file is on, and `resume_offset=` the place of the file inside it. On ext4 that is the first `physical_offset` in `sudo filefrag -v /swapfile`; on Btrfs, `sudo btrfs inspect-internal map-swapfile -r /swapfile` prints it. A dedicated swap partition is simpler.
> - With Secure Boot on, the kernels of Fedora, Ubuntu and Debian lock hibernation out: `disk` is then missing from `/sys/power/state`.
