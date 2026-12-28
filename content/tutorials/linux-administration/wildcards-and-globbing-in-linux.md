---
title: 'Wildcards & Globbing in Linux: A Deep CLI Guide'
description: >-
  Wildcards (globbing) on the Linux command line, far beyond the basics: how
  globbing really works, how shells differ, its pitfalls and performance, and
  professional workflows.
order: 7
tags:
  - linux
draft: false
author: abdallah-shehawey
---
A **deep, practical, and system-level guide** to understanding **wildcards (globbing)** in the Linux Command Line Interface.
This guide goes far beyond basic usage to explain **how globbing really works, how shells differ, pitfalls, performance, and professional shell workflows**.

---



## What Wildcards _really_ Are

Wildcards are **pattern-matching characters expanded by the shell itself**, **not by commands** like `ls`, `cp`, or `rm`.

Example:

```bash
ls *.txt
```

What actually happens:

```bash
shell expands *.txt → file1.txt file2.txt
ls file1.txt file2.txt
```

> ⚠ Commands do not expand wildcards — they receive the expanded filenames. If nothing matches, Bash passes the pattern as it is.

---

## Globbing vs Regular Expressions

|Feature|Wildcards (Globs)|Regex|
|---|---|---|
|Expanded by|Shell|Program|
|Syntax|Simple|Complex|
|Recursive|Limited|Yes|
|Context|Filenames|Text content|

Example confusion:

```bash
ls .*txt      # glob
ls | grep '.*txt'  # regex
```

---

## Expansion Order (Very Important)

Shell expansion happens in a defined order:

1. Brace expansion `{}`

2. Tilde expansion `~`

3. Parameter expansion `$VAR`

4. Command substitution `$( )` and arithmetic `$(( ))`

5. Word splitting

6. **Pathname expansion (globbing)**

7. Quote removal


This affects correctness and safety.

---

## Types of Wildcards (Deep Dive)

### Asterisk `*`

- Matches **zero or more characters**

- Does NOT cross directory separators (`/`)


```text
*.log
backup*
```

---

### Question Mark `?`

- Matches **exactly one character**


```text
file?.txt   # file1.txt ✅ | file10.txt ❌
```

---

### Character Classes `[ ]`

```text
file[1-3].txt
file[a-z].txt
```

Advanced:

```text
file[!0-9].txt   # NOT digits
```

---

## Brace Expansion `{}` (Not a Wildcard!)

Brace expansion generates strings **before globbing**.

```bash
echo file{1,2,3}.txt
```

Output:

```text
file1.txt file2.txt file3.txt
```

Ranges:

```bash
echo {a..d}
echo {01..10}
```

---

## Advanced Globbing Patterns

Enable extended globbing:

```bash
shopt -s extglob
```

Patterns:

```text
*.!(txt)      # anything except txt
*@(jpg|png)
```

`shopt` is Bash. In Zsh, run `setopt ksh_glob` to use the same patterns.

---

## Hidden Files & Dotfiles

- `*` ✅ does NOT match `.hidden`

- `.*` ✅ matches dotfiles

- `.*` ⚠ also matches `.` and `..` before Bash 5.2


Safe pattern:

```bash
ls .[^.]*
```

---

## Recursive Globbing `**`

Enable:

```bash
shopt -s globstar
```

Example:

```bash
ls **/*.c
```

Equivalent (conceptually):

```bash
find . -name "*.c"
```

---

## Wildcards with Common Commands

```bash
cp *.txt /backup/
rm report[0-9].txt
mv *.log old_logs/
chmod +x *.sh
```

Always test first:

```bash
echo rm *.log
```

---

## Wildcards vs `find`

|Use Case|Wildcards|find|
|---|---|---|
|Recursive|Only with `**`|✅|
|Size/time filters|❌|✅|
|Performance (small dirs)|✅|❌|

Best practice:

- Use globs for simple cases

- Use `find` for complex logic


---

## Quoting & Escaping

### Disable Expansion Completely

```bash
echo "*.txt"
```

### Escape a Single Wildcard

```bash
echo \*.txt
```

Why important:

```bash
rm "$file"
```

---

## Safety Techniques (Very Important)

### Dry Run Everything

```bash
echo rm *.log
```

### Fail on No Matches

```bash
shopt -s failglob
```

### Prevent Dangerous Deletes

```bash
rm -- -file.txt
```

---

## Performance Considerations

- Globbing happens **before execution**

- Large directories = memory expansion cost

- Use `find` for thousands of files


Shell limits:

```bash
getconf ARG_MAX
```

---

## Shell Differences

|Feature|sh|bash|zsh|
|---|---|---|---|
|Brace expansion|❌|✅|✅|
|Recursive `**`|❌|✅|✅|
|Extended glob|❌|✅|✅|
|Safer defaults|❌|❌|✅|

---

## Real-world Use Cases

### Cleanup Logs

```bash
rm /var/log/*.{1,old}
```

### Project Setup

```bash
mkdir -p app/{src,bin,docs,tests}
```

### Batch Rename Preview

```bash
for f in *.jpeg; do
    echo mv -- "$f" "${f%.jpeg}.jpg"
done
```

---

## Common Mistakes

❌ Believing commands interpret wildcards
❌ Forgetting hidden files
❌ Mixing regex with glob syntax
❌ Unquoted variables

---

## Exercises

Beginner:

```bash
ls *.txt
```

Intermediate:

```bash
find . -name "*.log" -mtime -3
```

Advanced:

```bash
shopt -s globstar extglob
ls -d **/!(*.tmp)
```

---

✅ This guide is designed for **Linux users, sysadmins, DevOps engineers, and shell scripters**.

Understanding globbing gives you **precision, safety, and speed** at the command line.

Happy hacking 🐧
