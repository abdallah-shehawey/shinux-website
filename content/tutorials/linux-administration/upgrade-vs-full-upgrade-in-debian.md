---
title: Difference Between apt upgrade and apt full-upgrade
description: >-
  What apt upgrade and apt full-upgrade each do on Debian-based systems, which
  of them may remove packages, and when to use one over the other.
order: 907
tags:
  - linux
draft: false
author: abdallah-shehawey
---
In Debian-based systems (Ubuntu, Debian, Kali, Mint), package upgrades are handled using the `apt` command. Two common commands are:

```bash
apt upgrade
apt full-upgrade
```

While both commands upgrade packages, they behave differently when dealing with dependencies.

---

## `apt upgrade`

### Safe Upgrade (Does Not Remove Packages)

- Upgrades installed packages **only if the upgrade does not require removing any other package**.

- If an upgrade needs a new dependency, `apt upgrade` installs it. If it needs to **remove** a package, `apt upgrade` holds that upgrade back.

- Suitable for everyday use.


### Key Characteristics

- No package removals.

- No major system changes.

- Only "safe" upgrades.


---

## `apt full-upgrade`

### Smart / Aggressive Upgrade (Can Remove Packages)

- Upgrades packages **even if doing so requires removing old packages or installing new dependencies**.

- Used when major dependency changes occur (big version jumps, replaced or renamed packages, etc.).

- Equivalent to the older command: `apt-get dist-upgrade`.


### Key Characteristics

- May install new dependencies.

- May remove conflicting packages.

- Handles major system transitions.


---

## Practical Example

Imagine package `A` needs a new dependency `B`, but installing `B` requires removing old package `C`.

- `apt upgrade` → **Will NOT upgrade A** (because it avoids removing C).

- `apt full-upgrade` → **Will upgrade A**, install B, and remove C if necessary.


---

## Summary Table

| Feature                      | `apt upgrade` | `apt full-upgrade`     |
| ---------------------------- | ------------- | ---------------------- |
| Installs new dependencies    | ✔ Yes        | ✔ Yes                 |
| Removes packages             | ❌ No          | ✔ Yes                 |
| Safe for daily updates       | ✔ Yes        | ⚠ Use with caution    |
| Handles major system changes | ❌ No          | ✔ Yes                 |
| Equivalent old command       | —             | `apt-get dist-upgrade` |

---

## When to Use Each

### Use `apt upgrade` When

- Doing routine updates.

- You want zero package removals.

- Stability is more important than having the newest version.


### Use `apt full-upgrade` When

- Big system upgrades.

- Meta-package or dependency structure changes.

- Upgrading to a new Debian release (on Ubuntu, use `do-release-upgrade`).


---

## Final Note

Both commands are safe, but:

- `apt upgrade` = **conservative**

- `apt full-upgrade` = **smart/aggressive**


Choose based on how much control you want over dependency changes.
