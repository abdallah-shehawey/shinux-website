---
title: Automating Meeting Downloads and Cloud Uploads
description: >-
  A script utilizing yt-dlp with cookies and rclone to download recorded Zoom/Teams meetings automatically and sync them to cloud storage (Google Drive / Mega).
order: 6
tags:
  - bash
  - scripts
  - yt-dlp
  - rclone
draft: false
author: abdallah-shehawey
---

`auto_download_upload.sh` automates downloading recorded meetings (Zoom, Microsoft Teams, SharePoint) using `yt-dlp` and uploading them to cloud storage via `rclone`, followed by local cleanup.

## Script Source (`auto_download_upload.sh`)

```bash
#!/bin/bash

DOWNLOAD_DIR="$HOME/videos_downloaded"
COOKIE_FILE="$HOME/cookies.txt"
DRIVE_FOLDER="gdrive:Meetings"

mkdir -p "$DOWNLOAD_DIR"

links=(
  "https://company-my.sharepoint.com/personal/.../Meeting_Recording.mp4"
)

echo "🚀 Start..."

for link in "${links[@]}"; do
    # Every link gets a folder of its own, so the upload knows which files belong to it
    STAGE=$(mktemp -d "$DOWNLOAD_DIR/XXXXXX")

    echo "⬇️ Downloading..."

    if ! yt-dlp \
        --cookies "$COOKIE_FILE" \
        --continue \
        --no-part \
        --concurrent-fragments 5 \
        --retries 10 \
        --fragment-retries 10 \
        --file-access-retries 10 \
        --output "$STAGE/%(title)s.%(ext)s" \
        "$link"; then
        echo "❌ Download failed: $link"
        rm -r "$STAGE"
        continue
    fi

    echo "☁️ Uploading..."
    if rclone copy "$STAGE" "$DRIVE_FOLDER" -P; then
        echo "🧹 Deleting local copy..."
        rm -r "$STAGE"
    else
        echo "❌ Upload failed, the files are still in $STAGE"
    fi
done

echo "✅ All Done"
```

## How It Works

1. **Authentication**: Uses browser cookies (`--cookies cookies.txt`) to access protected meeting recordings (SharePoint/Teams/Zoom).
2. **Parallel Fragments**: Uses `--concurrent-fragments 5` for maximum download speed.
3. **Cloud Sync**: Invokes `rclone copy` to push completed files to Google Drive or remote cloud storage with progress indicators (`-P`).
4. **Auto-Cleanup**: Deletes the local copy only after `rclone` reports a successful upload; otherwise it stays on disk.

The packaged version of this script is [`dlup`](/articles/shinux-package-repository#dlup--download-upload-delete-repeat), which takes the links and the remote as arguments.
