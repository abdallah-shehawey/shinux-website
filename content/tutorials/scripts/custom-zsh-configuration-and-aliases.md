---
title: Custom Zsh Configuration & Productivity Aliases (.zshrc)
description: >-
  A compact Zsh configuration with eza and bat aliases, Oh My Zsh plugins for suggestions and syntax highlighting, the Starship prompt, and a small helper function.
order: 7
tags:
  - zsh
  - bash
  - scripts
  - dotfiles
draft: false
author: abdallah-shehawey
---

A productivity-focused `.zshrc` configuration featuring `eza` for enhanced directory listings, `bat` for syntax-highlighted `cat`, plugins for command suggestions and highlighting, `starship` prompt integration, and custom CLI aliases.

## Configuration Source (`.zshrc`)

```zsh
# Path to oh-my-zsh installation
export ZSH="$HOME/.oh-my-zsh"

ZSH_THEME="robbyrussell"

plugins=(
  git
  zsh-autosuggestions
  zsh-syntax-highlighting
  sudo
)

source $ZSH/oh-my-zsh.sh

# --- Aliases ---
alias ls='eza --icons'
alias ll='eza -l --icons --git'
alias la='eza -la --icons --git'
alias cat='bat --style=plain'
alias update='update-every-thing'

# --- Custom functions ---
mcd() {
  mkdir -p "$1" && cd "$1"
}

# --- Starship prompt ---
eval "$(starship init zsh)"
```

## Highlights

- **`eza`**: Replacement for `ls` with file-type icons, git status flags, and human-readable sizes.
- **`bat`**: Replacement for `cat` with syntax highlighting; `--style=plain` leaves out the line numbers and the frame. On Debian and Ubuntu the command is called `batcat`.
- **`zsh-autosuggestions` & `zsh-syntax-highlighting`**: Suggest commands from your history as you type, and color them so a mistyped one stands out.
- **`starship`**: Cross-shell prompt showing Git branch, language versions, and status indicators.
