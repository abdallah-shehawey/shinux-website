---
title: 'Ubuntu Package Management: Complete APT Guide'
description: >-
  Package management is the heart of Linux system maintenance. Ubuntu uses APT
  (Advanced Package Tool) to install, upgrade, remove, and manage software.
order: 13
tags:
  - linux
draft: false
author: abdallah-shehawey
---
## Introduction

Package management is the heart of Linux system maintenance. Ubuntu uses **APT (Advanced Package Tool)** to install, upgrade, remove, and manage software.

This guide explains APT from **user commands to underlying mechanisms**.

---

## Package Types

|Type|Description|
|---|---|
|`.deb`|Debian package|
|Meta|Depends on others|
|Virtual|Provided by other packages|

---

## Repository Structure

Sources stored in:

```text
/etc/apt/sources.list
/etc/apt/sources.list.d/   # Ubuntu 24.04 and later: ubuntu.sources is here
```

Repository components:

- main

- restricted

- universe

- multiverse


---

## Updating Package Index

```bash
sudo apt update
```

Does NOT install anything.

---

## Upgrading Packages

```bash
sudo apt upgrade
sudo apt full-upgrade
```

|Command|Behavior|
|---|---|
|upgrade|Safe upgrades|
|full-upgrade|May remove packages|

---

## Installing Packages

```bash
sudo apt install nginx
sudo apt install ./file.deb
```

---

## Removing Packages

```bash
sudo apt remove nginx
sudo apt purge nginx
```

---

## Cleaning System

```bash
sudo apt autoremove
sudo apt autoclean
sudo apt clean
```

---

## Searching Packages

```bash
apt search nginx
apt show nginx
```

---

## dpkg vs APT

|Tool|Scope|
|---|---|
|dpkg|Local package|
|apt|Dependency resolver|

---

## Holding Packages

```bash
sudo apt-mark hold linux-image-generic     # Stop upgrading it
sudo apt-mark unhold linux-image-generic   # Allow upgrades again
```

---

## Fixing Errors

```bash
sudo apt --fix-broken install
sudo dpkg --configure -a
```

---

## Security Updates

```bash
sudo unattended-upgrades
```

---

## Enterprise Best Practices

- Use LTS releases

- Enable security repo

- Avoid third-party PPAs


---

## Summary

- APT resolves dependencies

- dpkg installs locally

- Repositories define trust

- Clean regularly


---
