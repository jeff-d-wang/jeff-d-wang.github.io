"""Run: python3 test_add_photos.py (needs macOS, for HEIC)"""
import subprocess
import tempfile
from pathlib import Path
from unittest.mock import patch

from PIL import Image

import add_photos

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    food = root / "inbox" / "food"
    food.mkdir(parents=True)

    # Stored sideways with a rotate tag, as phones do: red must end up on top
    sideways = Image.new("RGB", (2000, 1000), "blue")
    sideways.paste("red", (0, 0, 1000, 1000))
    exif = Image.Exif()
    exif[0x0112] = 6
    exif[0x8769] = {0x9003: "2026:03:05 18:04:09"}
    exif[0x8825] = {1: "N", 2: (51.0, 3.0, 0.0), 3: "E", 4: (3.0, 43.0, 0.0)}
    sideways.save(food / "IMG 1.jpg", exif=exif)
    subprocess.run(["sips", "-s", "format", "heic", str(food / "IMG 1.jpg"), "--out", str(food / "IMG 2.HEIC")],
                   check=True, capture_output=True)
    Image.new("RGBA", (300, 200)).save(food / "no date.png")
    (food / "notes.txt").write_text("not a photo")
    assert Image.open(food / "IMG 1.jpg").getexif().get_ifd(0x8825), "test photo should start with GPS"

    answers = ["Ramen \"special\"", "Soup", "yesterday", "2025-01-02", "Toast"]
    with patch("builtins.input", side_effect=answers), patch("sys.stdin.isatty", return_value=False):
        add_photos.main(root)

    entries = add_photos.load(root)["food"]
    assert entries == [
        {"file": "2026-03-05-img-1.jpg", "date": "2026-03-05 18:04", "text": "Ramen \"special\""},
        {"file": "2026-03-05-img-2.jpg", "date": "2026-03-05 18:04", "text": "Soup"},
        {"file": "2025-01-02-no-date.jpg", "date": "2025-01-02", "text": "Toast"},
    ], entries
    for entry in entries:
        for folder, size in (("", 1600), ("small", 640)):
            with Image.open(root / "images" / "food" / folder / entry["file"]) as image:
                assert max(image.size) <= size
                assert not image.getexif() and "exif" not in image.info, "metadata left in"
                if "img" in entry["file"]:
                    assert image.height > image.width, f"{entry['file']} not upright"
                    red, _, blue = image.getpixel((image.width // 2, 10))
                    assert red > 200 and blue < 60, f"{entry['file']} upside down"
    assert [p.name for p in food.iterdir()] == ["notes.txt"], "unreadable files stay put"
    assert len(list((root / "inbox" / "done" / "food").iterdir())) == 3, "originals kept"

    # Same name and date again must not overwrite
    sideways.save(food / "IMG 1.jpg", exif=exif)
    (food / "notes.txt").unlink()
    with patch("builtins.input", side_effect=["Again"]), patch("sys.stdin.isatty", return_value=False):
        add_photos.main(root)
    assert add_photos.load(root)["food"][-1]["file"] == "2026-03-05-img-1-2.jpg"
    # About keeps only the small size
    about = root / "inbox" / "about"
    sideways.save(about / "me.jpg", exif=exif)
    with patch("builtins.input", side_effect=["Me"]), patch("sys.stdin.isatty", return_value=False):
        add_photos.main(root)
    assert (root / "images" / "about" / "small" / "2026-03-05-me.jpg").exists()
    assert not (root / "images" / "about" / "2026-03-05-me.jpg").exists()
print("ok")
