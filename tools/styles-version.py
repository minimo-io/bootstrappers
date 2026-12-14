"""Check or update the numeric cache revision on the site's stylesheet links."""

import argparse
import os
from pathlib import Path
import re


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision", type=int, nargs="?", help="new numeric revision")
    args = parser.parse_args()

    root = Path(__file__).resolve().parents[1]
    styles = re.compile(r'(<link rel="stylesheet" href="[^"?]+\.css)(?:\?v=(\d+))?(">)')
    pages = {}
    revisions = set()
    for directory, folders, files in os.walk(root):
        folders[:] = [name for name in folders if not name.startswith(".") and name != "node_modules"]
        if "index.html" not in files:
            continue
        path = Path(directory) / "index.html"
        html = path.read_text(encoding="utf-8")
        matches = list(styles.finditer(html))
        if not matches or any(match[2] is None for match in matches):
            parser.error(f"Unversioned stylesheet links in {path.relative_to(root)}")
        revisions.update(int(match[2]) for match in matches)
        pages[path] = html

    if len(revisions) != 1:
        parser.error(f"Expected one shared revision, found {sorted(revisions)}")
    current = revisions.pop()
    if args.revision is None:
        print(f"Stylesheet revision {current} across {len(pages)} pages.")
        return
    if args.revision <= current:
        parser.error(f"New revision must be higher than {current}.")

    for path, html in pages.items():
        updated = styles.sub(lambda match: f"{match[1]}?v={args.revision}{match[3]}", html)
        path.write_text(updated, encoding="utf-8")
    print(f"Updated {len(pages)} pages to stylesheet revision {args.revision}.")


if __name__ == "__main__":
    main()
