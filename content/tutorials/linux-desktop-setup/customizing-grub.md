---
title: Customizing GRUB
description: >-
  Install a GRUB theme, tune a couple of settings, and regenerate the GRUB
  config correctly on both Ubuntu and Fedora, since the two differ.
order: 10
tags:
  - linux
draft: false
author: abdallah-shehawey
---
GRUB's default look is purely functional. Installing a theme and tuning a couple of settings makes boot feel intentional instead of accidental, and along the way it's worth knowing how to regenerate the GRUB config correctly on both Ubuntu and Fedora, since the two differ.

## Download a Theme

Sites like [GNOME-Look.org](https://www.gnome-look.org/browse?cat=109) host GRUB themes. Always check the theme's README first — many ship an `install.sh` that automates the rest.

## Extract It

```bash
tar -xvf theme-file.tar.gz
```

A typical theme (e.g. Vimix) extracts to something like:

```text
Vimix-4k/
├── install.sh
├── LICENSE
└── Vimix/
```

## Install Via `install.sh` (Preferred, When Available)

```bash
cd Vimix-4k
chmod +x install.sh
sudo ./install.sh
```

The installer typically copies theme files to `/usr/share/grub/themes/`, asks which resolution variant to use, and regenerates the GRUB config automatically.

## Picking the Right Resolution Variant

Getting this wrong stretches or blurs the GRUB UI. Check the actual screen resolution first:

```bash
xrandr | grep '*'
```

| Screen Resolution | Recommended Theme |
| --- | --- |
| 1366×768 | 1080p |
| 1920×1080 | 1080p |
| 2560×1440 | 2k |
| 3840×2160 | 4k |

1080p is the smallest variant, so it also serves any screen below Full HD. Above that, always choose the closest resolution **at or below** the actual screen resolution — never higher.

## Manual Installation (No `install.sh`)

```bash
sudo cp -r theme-folder-name /usr/share/grub/themes/
sudo nvim /etc/default/grub
```

Add or update:

```ini
GRUB_THEME="/usr/share/grub/themes/theme-folder-name/theme.txt"
```

## Regenerating the GRUB Config

Ubuntu/Debian:

```bash
sudo update-grub
```

Fedora does **not** use `update-grub`. One command covers both BIOS and UEFI systems:

```bash
sudo grub2-mkconfig -o /boot/grub2/grub.cfg
```

Older guides use `/boot/efi/EFI/fedora/grub.cfg` on UEFI systems. Since Fedora 34 that file is only a small wrapper that loads the one above, and `grub2-mkconfig` refuses to overwrite it.

On Fedora, themes commonly live under `/usr/share/grub/themes/` — double-check `theme.txt` actually exists there and that `GRUB_THEME` points at it exactly.

## If the Theme Doesn't Show Up

Usual suspects: Secure Boot blocking custom themes, a wrong `theme.txt` path, or a config that was never regenerated after the edit. Fedora adds one more: its installer writes `GRUB_TERMINAL_OUTPUT="console"` to `/etc/default/grub`, which keeps GRUB in text mode, where no theme is drawn. Comment that line out, then regenerate:

```bash
sudo grub2-mkconfig -o /boot/grub2/grub.cfg   # Fedora
sudo update-grub                              # Ubuntu / Debian
```

> **Fedora + HiDPI tip:** if GRUB renders too small on a 4K screen, add to `/etc/default/grub` and regenerate:
>
> ```ini
> GRUB_GFXMODE=1920x1080
> GRUB_GFXPAYLOAD_LINUX=keep
> ```
