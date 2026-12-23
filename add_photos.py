#!/usr/bin/env python3
"""Add photos to the site.

1. Drop photos into inbox/about, inbox/food or inbox/gallery (git ignores inbox/).
2. Run: python3 add_photos.py
3. Commit and push images/ and photos.js.

Published copies are resized and carry no metadata, so no GPS. Originals move to inbox/done/.
To fix a caption, edit photos.js. To remove a photo, delete its entry there and its two
files in images/<album>/ and images/<album>/small/ (About has only the small one).
About and Food photos show as squares; crop them square first (Photos app: Edit > Crop > Square) to pick what shows.
"""
import json
import re
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
ALBUMS = {  # album -> what its text is
    "about": "Description (read aloud by screen readers)",
    "food": "Caption",
    "gallery": "Location",
}
LARGE, SMALL = 1600, 640  # longest side, in pixels
HEADER = "// Written by add_photos.py. Text can be edited by hand; keep the double quotes and commas.\nconst PHOTOS = "


def load(root):
    path = root / "photos.js"
    if not path.exists():
        return {album: [] for album in ALBUMS}
    text = path.read_text()
    return json.loads(text[text.index("{"):text.rindex("}") + 1])


def save(root, photos):
    tmp = root / "photos.js.tmp"
    tmp.write_text(HEADER + json.dumps(photos, indent=2, ensure_ascii=False) + ";\n")
    tmp.replace(root / "photos.js")


def open_photo(path):
    """Return (upright image, date taken or None)."""
    with tempfile.TemporaryDirectory() as tmp:
        if path.suffix.lower() in (".heic", ".heif"):  # Pillow can't read these; macOS can
            jpeg = Path(tmp) / "photo.jpg"
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "95",
                            str(path), "--out", str(jpeg)], check=True, capture_output=True)
            path = jpeg
        with Image.open(path) as image:
            taken = image.getexif().get_ifd(0x8769).get(0x9003)  # DateTimeOriginal
            image = ImageOps.exif_transpose(image)
            image.load()
    try:
        taken = datetime.strptime(str(taken)[:16], "%Y:%m:%d %H:%M").strftime("%Y-%m-%d %H:%M")
    except ValueError:
        taken = None
    return image, taken


def ask_date():
    while True:
        answer = input("  No date in this photo. Date taken (YYYY-MM-DD): ").strip()
        try:
            return datetime.strptime(answer, "%Y-%m-%d").strftime("%Y-%m-%d")
        except ValueError:
            print("  That isn't a date like 2026-12-20.")


def write_copy(image, size, path):
    """Save a resized copy holding pixels and color profile only."""
    profile = image.info.get("icc_profile") if image.mode == "RGB" else None
    copy = image.convert("RGB")
    copy.thumbnail((size, size), Image.Resampling.LANCZOS)
    clean = Image.new("RGB", copy.size)
    clean.paste(copy)
    path.parent.mkdir(parents=True, exist_ok=True)
    clean.save(path, quality=82, optimize=True, progressive=True, icc_profile=profile)


def unused(path):
    """path, or path with -2, -3... added if it is taken."""
    candidate, n = path, 2
    while candidate.exists():
        candidate, n = path.with_stem(f"{path.stem}-{n}"), n + 1
    return candidate


def add(root, album, path):
    print(f"\n{album}: {path.name}")
    image, taken = open_photo(path)
    if sys.stdin.isatty():
        subprocess.run(["open", "-g", str(path)])  # show it, so you know what you're describing
    taken = taken or ask_date()
    text = input(f"  {ALBUMS[album]}: ").strip()

    slug = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-") or "photo"
    small = unused(root / "images" / album / "small" / f"{taken[:10]}-{slug}.jpg")
    write_copy(image, SMALL, small)
    if album != "about":  # About only ever shows the small size
        write_copy(image, LARGE, small.parent.parent / small.name)

    photos = load(root)
    photos.setdefault(album, []).append({"file": small.name, "date": taken, "text": text})
    save(root, photos)

    done = root / "inbox" / "done" / album
    done.mkdir(parents=True, exist_ok=True)
    path.rename(unused(done / path.name))


def main(root=ROOT):
    load(root)  # stop before touching anything if photos.js has a typo
    added = failed = 0
    for album in ALBUMS:
        folder = root / "inbox" / album
        folder.mkdir(parents=True, exist_ok=True)
        for path in sorted(p for p in folder.iterdir() if p.is_file() and not p.name.startswith(".")):
            try:
                add(root, album, path)
                added += 1
            except (OSError, subprocess.CalledProcessError) as error:
                print(f"  Skipped, couldn't process it: {error}")
                failed += 1
    print(f"\nAdded {added}, skipped {failed}." if added or failed
          else "Nothing to add. Drop photos into inbox/about, inbox/food or inbox/gallery first.")


if __name__ == "__main__":
    try:
        main()
    except json.JSONDecodeError as error:
        sys.exit(f"photos.js has a typo, so nothing was added: {error}")
    except (KeyboardInterrupt, EOFError):
        sys.exit("\nStopped. Photos already finished are saved; the rest are still in inbox/.")
