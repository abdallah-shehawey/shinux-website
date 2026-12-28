---
title: Ubuntu Boot Process Guide
description: >-
  The Ubuntu boot process step by step, from the BIOS or UEFI to systemd, with
  diagrams, practical exercises, and a look at virtualization and hypervisors.
order: 2
tags:
  - linux
draft: false
author: abdallah-shehawey
---
Welcome to the **Ubuntu Boot Process Guide**! This document provides a comprehensive overview of the Ubuntu booting process, including detailed explanations of each step, diagram descriptions, practical exercises, and insights into virtualization, hypervisors, the init process, and **systemd**.

---
## Introduction

Understanding the boot process is fundamental to mastering Linux systems like Ubuntu. This guide explores each stage of the boot sequence, provides visual descriptions, and offers practical exercises to reinforce knowledge. It also covers virtualization concepts, hypervisors, the init process, and **systemd**, which are essential for modern Linux environments.

---

## Boot Process Overview

The boot process is the sequence of steps that occur when a computer powers on and loads the operating system.

**High-Level Boot Sequence:**

1. Power On

2. BIOS/UEFI Initialization

3. Bootloader Execution

4. Kernel Loading

5. System Initialization

6. User Space Initialization


---

## Detailed Steps of the Boot Process

### A. BIOS/UEFI Initialization

**BIOS vs UEFI**

- **BIOS (Basic Input/Output System):** Legacy firmware used for hardware initialization and POST.

- **UEFI (Unified Extensible Firmware Interface):** Modern firmware with faster boot, Secure Boot, and GPT support.


**Key Functions**

- Power-On Self-Test (POST)

- Hardware initialization

- Boot device selection


**Additional Details**

- Acts as a bridge between hardware and OS

- Allows configuration of boot order, security, and hardware settings


**Diagram Description**

```text
[Power On]
   |
[BIOS/UEFI Initialization]
   |
[Locate Boot Device]
```

---

### B. Bootloader Execution

Once the boot device is selected, BIOS/UEFI loads the bootloader.

**Common Bootloaders**

- GRUB (Linux)

- NTLDR (legacy Windows)

- BOOTMGR (modern Windows)


**MBR Structure**

- Bootstrap Code (446 bytes)

- Partition Table (64 bytes)

- Boot Signature (0x55AA)


**Boot Process**

1. Load bootloader into RAM

2. Display boot menu

3. Load selected kernel


**Additional Details**

- GRUB supports multi-boot and kernel parameters

- UEFI bootloaders reside in ESP as `.efi` files


**Diagram Description**

```text
[MBR/ESP] → [GRUB] → [Kernel]
```

---

### C. Kernel Loading

The bootloader loads the Linux kernel into memory.

**Steps**

1. Load kernel image (vmlinuz)

2. Pass parameters to kernel

3. Initialize memory, drivers, and mount root filesystem


**Additional Details**

- **initrd/initramfs:** Temporary filesystem for early boot tasks

- **Kernel Parameters:** Control boot behavior (quiet, splash, nomodeset)


**Diagram Description**

```text
[Bootloader] → [Kernel + initramfs]
```

---

### D. System Initialization

#### I. The Init Process

- First user-space process, started by the kernel (PID = 1)

- Initializes userspace and manages services

- Historically used **SysVinit**


**SysVinit Characteristics**

- Runlevels define system states

- Startup scripts in `/etc/init.d/`

- Sequential startup


**Limitations**

- Slow boot

- Poor dependency handling


---

#### II. Introduction to systemd

**systemd Overview**

- Modern init and service manager

- Parallel startup

- Dependency-based service handling


**Key Features**

- Unit files

- Parallel initialization

- Centralized logging (journald)

- State tracking and service restarts


**Components**

- `systemctl`

- `journald`

- `networkd`, `resolved`, `timedated`


---

#### III. Differences Between systemd and Traditional Init Systems

|Feature|SysVinit|systemd|
|---|---|---|
|Service Management|Shell scripts|Declarative unit files|
|Startup|Sequential|Parallel|
|Dependencies|Manual|Automatic|
|Logging|External tools|journald|
|Monitoring|Limited|Advanced|
|Resource Control|Basic|cgroups|
|Boot Performance|Slower|Faster|

**Advantages of systemd**

- Faster boot

- Unified configuration

- Better monitoring


**Criticisms**

- Increased complexity

- Monolithic design


---

## Visual Diagrams

### Boot Process Flowchart

```text
Power On
  ↓
BIOS/UEFI
  ↓
Bootloader (GRUB)
  ↓
Kernel
  ↓
systemd
  ↓
Login / Desktop
```

### Component Interaction Diagram

```text
[BIOS/UEFI]
     |
[Bootloader]
     |
[Kernel + initramfs]
     |
[systemd]
     |
[Services & UI]
```

---

## Practical Exercises in Ubuntu

### Viewing Boot Messages

```bash
dmesg | less
dmesg | grep -i network
```

### Exploring GRUB

```bash
cat /boot/grub/grub.cfg
```

> **Note:** Edit `/etc/default/grub` and run `sudo update-grub`.

### Modifying GRUB Timeout

```bash
sudo nano /etc/default/grub
sudo update-grub
```

### Inspecting systemd

```bash
systemctl status
systemctl list-units --type=service
```

### Understanding the Kernel

```bash
uname -r
dpkg --list | grep linux-image
```

### Customizing Kernel Parameters

```bash
sudo nano /etc/default/grub
sudo update-grub
```

### systemd Units and Targets

```bash
systemctl list-units --type=target
sudo systemctl set-default multi-user.target
```

### Viewing Init PID

```bash
ps -p 1 -o pid,comm
ls -l /sbin/init          # a link to systemd
pstree -p | head -n 5
```

---

## Virtualization and Hypervisors

### Understanding Virtualization

Virtualization enables multiple OS instances to run on one physical machine.

**Benefits**

- Resource efficiency

- Isolation

- Flexibility

- Cost savings


### Types of Hypervisors

**Type 1 (Bare-Metal)**

- VMware ESXi, KVM, Hyper-V


**Type 2 (Hosted)**

- VirtualBox, VMware Workstation, QEMU


### Hypervisors in Ubuntu

- KVM

- QEMU

- VirtualBox

- VMware Workstation Player


### Practical Exercise: KVM Setup

```bash
sudo apt update
sudo apt install qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils virt-manager
sudo usermod -aG libvirt $(whoami)
sudo usermod -aG kvm $(whoami)
```

---

## Additional Resources

- Ubuntu Documentation: [https://help.ubuntu.com/](https://help.ubuntu.com/)

- GRUB Manual: [https://www.gnu.org/software/grub/manual/](https://www.gnu.org/software/grub/manual/)

- systemd Documentation: [https://www.freedesktop.org/wiki/Software/systemd/](https://www.freedesktop.org/wiki/Software/systemd/)

- KVM: [https://www.linux-kvm.org/page/Main_Page](https://www.linux-kvm.org/page/Main_Page)

- DigitalOcean: [Understanding Systemd Units and Unit Files](https://www.digitalocean.com/community/tutorials/understanding-systemd-units-and-unit-files)


---

## Conclusion

Understanding the Ubuntu boot process provides deep insight into Linux internals and system administration. Mastery of boot stages, systemd, and virtualization enables better troubleshooting, performance tuning, and system customization.
