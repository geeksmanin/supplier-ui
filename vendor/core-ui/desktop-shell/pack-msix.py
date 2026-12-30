#!/usr/bin/env python3
"""
Cross-platform MSIX packager (OPC + AppxBlockMap.xml + [Content_Types].xml).
Allows generating Microsoft Store-compatible .msix packages on Linux/macOS runners
without requiring Windows SDK's makeappx.exe.

Usage: python3 pack-msix.py <staging_dir> <output_msix_path>
"""
import base64
import hashlib
import os
import sys
import zipfile
from xml.sax.saxutils import escape

BLOCK_SIZE = 65536  # 64 KiB

CONTENT_TYPES = {
    ".exe": "application/x-msdownload",
    ".dll": "application/x-msdownload",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".json": "application/json",
    ".xml": "application/xml",
    ".txt": "text/plain",
}


def build_content_types_xml(extensions: set[str]) -> bytes:
    defaults = [
        f'  <Default Extension="{escape(ext.lstrip("."))}" ContentType="{CONTENT_TYPES.get(ext.lower(), "application/octet-stream")}"/>'
        for ext in sorted(extensions)
        if ext
    ]
    lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
        *defaults,
        '  <Override PartName="/AppxManifest.xml" ContentType="application/vnd.ms-appx.manifest+xml"/>',
        '  <Override PartName="/AppxBlockMap.xml" ContentType="application/vnd.ms-appx.blockmap+xml"/>',
        "</Types>",
    ]
    return ("\n".join(lines) + "\n").encode("utf-8")


def pack_msix(staging_dir: str, out_path: str) -> None:
    staging_dir = os.path.abspath(staging_dir)
    manifest_path = os.path.join(staging_dir, "AppxManifest.xml")
    if not os.path.exists(manifest_path):
        raise FileNotFoundError(f"AppxManifest.xml not found in {staging_dir}")

    files: list[tuple[str, str]] = []
    extensions: set[str] = {".xml"}

    for root, _, filenames in os.walk(staging_dir):
        for fname in sorted(filenames):
            full = os.path.join(root, fname)
            rel = os.path.relpath(full, staging_dir).replace(os.sep, "/")
            if rel in ("AppxBlockMap.xml", "[Content_Types].xml"):
                continue
            files.append((rel, full))
            _, ext = os.path.splitext(fname)
            if ext:
                extensions.add(ext.lower())

    files.sort(key=lambda item: item[0])

    block_map_lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
        '<BlockMap xmlns="http://schemas.microsoft.com/appx/2010/blockmap" HashMethod="http://www.w3.org/2001/04/xmlenc#sha256">',
    ]

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_STORED) as zf:
        for rel, full in files:
            data = open(full, "rb").read()
            arc_bytes = rel.encode("utf-8")
            lfh_size = 30 + len(arc_bytes)
            zi = zipfile.ZipInfo(rel)
            zi.compress_type = zipfile.ZIP_STORED
            zi.extra = b""
            zf.writestr(zi, data)

            win_name = rel.replace("/", "\\")
            block_map_lines.append(
                f'  <File Name="{escape(win_name)}" Size="{len(data)}" LfhSize="{lfh_size}">'
            )
            if len(data) == 0:
                digest = base64.b64encode(hashlib.sha256(b"").digest()).decode("ascii")
                block_map_lines.append(f'    <Block Hash="{digest}"/>')
            else:
                for offset in range(0, len(data), BLOCK_SIZE):
                    chunk = data[offset : offset + BLOCK_SIZE]
                    digest = base64.b64encode(hashlib.sha256(chunk).digest()).decode("ascii")
                    block_map_lines.append(f'    <Block Hash="{digest}"/>')
            block_map_lines.append("  </File>")

        block_map_lines.append("</BlockMap>")
        block_map_xml = ("\n".join(block_map_lines) + "\n").encode("utf-8")
        content_types_xml = build_content_types_xml(extensions)

        for meta_name, meta_bytes in [
            ("AppxBlockMap.xml", block_map_xml),
            ("[Content_Types].xml", content_types_xml),
        ]:
            zi = zipfile.ZipInfo(meta_name)
            zi.compress_type = zipfile.ZIP_STORED
            zi.extra = b""
            zf.writestr(zi, meta_bytes)

    print(f"✅ Packed MSIX ({len(files)} files) -> {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python3 pack-msix.py <staging_dir> <output_msix_path>")
        sys.exit(1)
    pack_msix(sys.argv[1], sys.argv[2])
