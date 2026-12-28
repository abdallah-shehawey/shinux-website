---
title: 'The su Command in Linux: Complete Guide with Environment Variables'
description: >-
  su is one of the oldest privilege-switching tools in Unix and Linux. How it
  works, what the dash in su - does to your environment, and how it compares
  with sudo.
order: 11
tags:
  - linux
draft: false
author: abdallah-shehawey
---
## Introduction

The `su` (substitute user / switch user) command is one of the oldest and most fundamental privilege-switching tools in Unix and Linux systems. It allows one user to temporarily become another user — most commonly `root` — either to execute a single command or to start an interactive shell.

Understanding `su` requires understanding **environment variables**, **login shells**, and **security implications**, which this guide covers in depth.

---

## Environment Variables in Linux

Environment variables are **key–value pairs** inherited by child processes from their parent shell. They define runtime behavior such as command lookup paths, user identity, language, and shell configuration.

### Common Environment Variables

|Variable|Purpose|Example|
|---|---|---|
|`USER`|Current username|`abdallah`|
|`UID`|Numeric user ID (set by the shell, not exported)|`1000`|
|`HOME`|User home directory|`/home/abdallah`|
|`PATH`|Executable search path|`/usr/bin:/bin`|
|`SHELL`|Default login shell|`/bin/bash`|
|`PWD`|Current directory|`/home/abdallah/projects`|

### Viewing Environment Variables

```bash
printenv
env

# individual variables
echo $USER
echo $HOME
echo $PATH
```

---

## What is `su`?

The `su` command starts a shell as another user after successful authentication. By default, it switches to **root**:

```bash
su
```

But it can switch to any user:

```bash
su alice
```

⚠ **Authentication rule**: you must know the target user’s password (unless running as root).

---

## su Command Syntax

```bash
su [OPTIONS] [USERNAME]
```

### Important Options

|Option|Meaning|
|---|---|
|`-` or `--login`|Start a full login shell|
|`-c "cmd"`|Run a single command|
|`-m / -p`|Preserve environment|
|`-s /bin/shell`|Use specific shell|

---

## `su` vs `su -` (Critical Difference)

### `su` (No Dash)

- Keeps most of the **current environment**, including `PATH`

- Changes only `HOME` and `SHELL`, plus `USER` and `LOGNAME` when the target is not `root`

- Working directory remains the same


Example:

```bash
su ali
echo $HOME   # /home/ali
echo $PATH   # still the original user's PATH
pwd          # still the same directory
```

### `su -` (Login Shell)

- Resets environment

- Loads `/etc/profile`, `~/.bash_profile`

- Changes working directory to target home


Example:

```bash
su - ali
echo $HOME   # /home/ali
```

✅ **Best practice**: Always use `su -` when switching users.

---

## Environment Variable Behavior Demo

### Before su

```bash
echo $USER
echo $HOME
echo $PATH
```

### Using su

```bash
su ali
echo $USER   # ali
echo $PATH   # unchanged
exit
```

### Using su -

```bash
su - ali
echo $USER   # ali
echo $PATH   # rebuilt for ali
pwd          # /home/ali
exit
```

---

## Running Single Commands

```bash
su - root -c "apt update"
```

Useful for scripts and auditing.

---

## su vs sudo

|Feature|su|sudo|
|---|---|---|
|Needs root password|✅|❌|
|Command-level control|❌|✅|
|Logs every command|❌|✅|
|Safer|❌|✅|

✅ Modern systems prefer `sudo`.

---

## Security Best Practices

- Disable direct root login where possible

- Prefer `sudo -i` over `su -`

- Limit shell access in `/etc/passwd`

- Log usage (`/var/log/auth.log`)


---

## Summary

- `su` switches user

- `su -` emulates a real login

- Environment variables define behavior

- Prefer `sudo` in production systems


---
