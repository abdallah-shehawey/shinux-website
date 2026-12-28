---
title: Yocto Project Comprehensive Guide (Basic to Advanced)
description: >-
  This guide provides a comprehensive workflow for setting up the Yocto Project
  (Scarthgap/Kirkstone), building images, customizing layers, and performing
  advanced networking simulations with QEMU.
order: 900
tags:
  - embedded linux
draft: false
author: abdallah-shehawey
---
This guide provides a comprehensive workflow for setting up the Yocto Project (Scarthgap/Kirkstone), building images, customizing layers, and performing advanced networking simulations with QEMU.

## Prerequisites

Before starting, ensure your host system has the necessary dependencies installed.

**For Ubuntu/Debian:**

```bash
sudo apt-get update
# What the Yocto Project needs
sudo apt-get install build-essential chrpath cpio debianutils diffstat file \
    gawk gcc git iputils-ping libacl1 liblz4-tool locales python3 python3-git \
    python3-jinja2 python3-pexpect python3-pip python3-subunit socat texinfo \
    unzip wget xz-utils zstd
# What the virtual machines at the end of this guide need
sudo apt-get install qemu-system-x86 libvirt-daemon-system virt-manager bridge-utils
```

**For Fedora**:

```bash
sudo dnf update -y

# What the Yocto Project needs
sudo dnf install -y bzip2 ccache chrpath cpio cpp diffstat diffutils file \
    findutils gawk gcc gcc-c++ git glibc-devel glibc-langpack-en gzip hostname \
    libacl lz4 make patch perl perl-Data-Dumper perl-File-Compare \
    perl-File-Copy perl-FindBin perl-Text-ParseWords perl-Thread-Queue \
    perl-bignum perl-locale python python3 python3-GitPython python3-jinja2 \
    python3-pexpect python3-pip rpcgen socat tar texinfo unzip wget which xz zstd
# What the virtual machines at the end of this guide need
sudo dnf install -y libvirt libvirt-daemon-kvm qemu-kvm virt-manager bridge-utils
```
## Setup & Building

### Clone the Repository

Clone the Poky repository (choose your branch, e.g., `scarthgap`):

```bash
git clone -b <release-name> git://git.yoctoproject.org/poky
```

**for example** :

```bash
git clone -b scarthgap git://git.yoctoproject.org/poky
```

### Initialize Build Environment

Navigate to the directory and source the build environment script.

```bash
cd poky
source oe-init-build-env output_of_customized_image
```

_Note: This creates a build directory named `output_of_customized_image`._

### Build the Image

Build your target image (e.g., `core-image-minimal`) using Bitbake:

1. **Configure `local.conf`**

```ini
MACHINE ??= "qemux86-64"
DL_DIR ?= "${TOPDIR}/../downloads"
```

2. **Build the Image**

```bash
bitbake core-image-minimal
```

3. **Check Artifacts**

Built images appear in `tmp/deploy/images/<machine>/`. For example:

- `bzImage-<machine>.bin`

- `core-image-minimal-<machine>.rootfs.ext4`

## Advanced Configuration and Layers

### Add Additional Layers

To add external layers (e.g., `meta-odroid`):

1. **Clone the layer:**

    ```bash
    git clone https://github.com/akuster/meta-odroid
    ```

2. **Update `conf/bblayers.conf`:**

    ```ini
    BBLAYERS ?= " \
      /path/to/poky/meta \
      /path/to/poky/meta-poky \
      /path/to/poky/meta-yocto-bsp \
      /path/to/meta-odroid \
    "
    ```


### Advanced `local.conf` Options

Edit `conf/local.conf` to optimize builds:

- **Limit the CPU cores a build uses** (without these lines it uses all of them):

    ```ini
    BB_NUMBER_THREADS = "8"
    PARALLEL_MAKE = "-j 8"
    ```

- **Enable Debug Tools:**

    ```ini
    EXTRA_IMAGE_FEATURES ?= "debug-tweaks tools-debug"
    ```

    `debug-tweaks` lets `root` log in without a password, so keep it out of real products. Release 5.2 and later no longer have it.


## Post-build Steps and Optimizations

1. **Check Artifacts:**

    - Images: `tmp/deploy/images/<machine>/`

    - Licenses: `tmp/deploy/licenses/`

2. **Cleanup:**

    - `bitbake -c clean <recipe>`: Removes build artifacts for one recipe.

    - `INHERIT += "rm_work"`: Put this in `local.conf` to remove intermediate work dirs to save disk space.


## Running Images (QEMU)

### Standard Boot

To run the image immediately after building:

```bash
runqemu qemux86-64 nographic
```

_(Remove `nographic` if you want the graphical window)._

## Saving the Kernel and Root Filesystem

To run images later without rebuilding, or to use them in the advanced networking scripts below, copy them to a safe location.

1. **Create a Directory:**

    ```bash
    mkdir -p ~/yocto/saved-images
    ```

2. **Copy Files (Example):**

    ```bash
    cp -L tmp/deploy/images/qemux86-64/core-image-minimal-qemux86-64.rootfs.ext4 \
       ~/yocto/saved-images/rootfs-machine1.ext4

    cp -L tmp/deploy/images/qemux86-64/bzImage-qemux86-64.bin \
       ~/yocto/saved-images/bzImage-machine1.bin
    ```

    For the two virtual machines below, copy both files again as `rootfs-machine2.ext4` and `bzImage-machine2.bin`: two machines can't write to the same image.


## Networking Two Yocto VMs

This section sets up a **Bridge Network** allowing two QEMU instances (`node-alpha` and `node-beta`) to communicate via Static IPs.

### Startup Script (`start_vms.sh`)

Create this script to create the bridge and launch VMs.

```bash
#!/bin/bash

# Configuration
BRIDGE_NAME="br1"
TAP1="vport11"
TAP2="vport12"

# Paths to the images saved in the previous section
VM1_KERNEL=~/yocto/saved-images/bzImage-machine1.bin
VM1_ROOTFS=~/yocto/saved-images/rootfs-machine1.ext4
VM1_IP="192.168.10.2"

VM2_KERNEL=~/yocto/saved-images/bzImage-machine2.bin
VM2_ROOTFS=~/yocto/saved-images/rootfs-machine2.ext4
VM2_IP="192.168.10.3"

# 1. Create Bridge
echo "[+] Creating bridge: $BRIDGE_NAME"
sudo ip link add name $BRIDGE_NAME type bridge
sudo ip link set $BRIDGE_NAME up

# 2. Create Taps
for TAP in $TAP1 $TAP2; do
    sudo ip tuntap add mode tap $TAP
    sudo ip link set $TAP up
    sudo ip link set $TAP master $BRIDGE_NAME
done

# 3. Launch VM 1 (node-alpha)
sudo qemu-system-x86_64 \
    -kernel "$VM1_KERNEL" \
    -m 1G \
    -drive "file=$VM1_ROOTFS,if=virtio,format=raw" \
    -device virtio-net-pci,netdev=net1,mac=12:34:56:AB:CD:7B \
    -netdev tap,id=net1,ifname=$TAP1,script=no,downscript=no \
    -display none \
    -serial telnet:127.0.0.1:5001,server=on,wait=off \
    -daemonize \
    -name "node-alpha" \
    -append "root=/dev/vda rw ip=$VM1_IP::192.168.10.1:255.255.255.0::eth0:off console=ttyS0"

# 4. Launch VM 2 (node-beta)
sudo qemu-system-x86_64 \
    -kernel "$VM2_KERNEL" \
    -m 1G \
    -drive "file=$VM2_ROOTFS,if=virtio,format=raw" \
    -device virtio-net-pci,netdev=net2,mac=12:34:56:AB:CD:7C \
    -netdev tap,id=net2,ifname=$TAP2,script=no,downscript=no \
    -display none \
    -serial telnet:127.0.0.1:5002,server=on,wait=off \
    -daemonize \
    -name "node-beta" \
    -append "root=/dev/vda rw ip=$VM2_IP::192.168.10.1:255.255.255.0::eth0:off console=ttyS0"

echo "Machines launched. Log in with 'telnet 127.0.0.1 5001' (node-alpha) or 5002 (node-beta)."
echo "Use 'sudo killall qemu-system-x86_64' to stop them."
```

### Cleanup Script (`cleanup_vms.sh`)

Run this after stopping the VMs to remove the bridge.

```bash
#!/bin/bash
sudo ip link set dev vport11 nomaster
sudo ip tuntap del mode tap vport11
sudo ip link set dev vport12 nomaster
sudo ip tuntap del mode tap vport12
sudo ip link delete dev br1
echo "[+] Network cleanup complete."
```

### Internal Static IP Configuration

If you prefer configuring IP inside the OS instead of kernel boot args, edit `/etc/network/interfaces` inside the running VM:

**Machine 1:**

```text
auto eth0
iface eth0 inet static
    address 192.168.10.2
    netmask 255.255.255.0
    gateway 192.168.10.1
```

On machine 2, use `192.168.10.3`.

## Troubleshooting and Tips

- **QEMU Permissions:** If you get "Operation Not Permitted", ensure your user has rights to the tap devices or run with `sudo`.

- **Networking:** If VMs can't ping each other, check if the firewall (ufw/iptables) on the host is blocking the bridge `br1`.

- **Performance:** Add `kvm` to the qemu command (e.g., `runqemu qemux86-64 kvm`) if your host supports virtualization.

- **Debugging:** Use `bitbake -c devshell <recipe>` to enter a development shell for a specific package.


## Resources

- [Yocto Project Documentation](https://docs.yoctoproject.org/index.html)

- [OpenEmbedded](https://www.openembedded.org/)
