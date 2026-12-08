#!/usr/bin/env python3
"""
Cut the site's Inter subset (round 14, docs/design/round14-spec.md 2.3, T-2 and T-T9).

Source: `files/inter-latin-wght-normal.woff2` of `@fontsource-variable/inter@5.3.1` (the Google
Fonts build of Inter 4.001, SIL Open Font License 1.1, "Copyright 2016 The Inter Project
Authors"). The package is not a dependency of the app: fetch it into a scratch folder,

    npm pack @fontsource-variable/inter@5.3.1 && tar -xzf fontsource-variable-inter-5.3.1.tgz

then run this script with fontTools 4.68 (and brotli, for WOFF2) from the app folder:

    python3 -I scripts/fonts/subset-inter.py <scratch>/package/files/inter-latin-wght-normal.woff2

What it does:

1. Code points: the cmap of the round-13 Hanken Grotesk file (`BASE_RANGES`, 222 code points,
   copied here so the cut can be repeated after that file left the repository) plus every
   character used in `src/content/**` and `src/lib/i18n/**` (whole-line `//` comments and
   `/* */` blocks skipped, test files skipped), kept where the source font has a glyph.
2. Axes: `wght` 100-900 only (the source has no other axis). Layout features: kern, liga, calt,
   tnum, ccmp, locl, mark, mkmk (liga is listed but this build of Inter has none).
3. Names: the whole `name` table is kept (`name_IDs = '*'`, every language). pyftsubset's
   default keeps only IDs 0-6, which would drop the licence. The source carries the copyright
   (ID 0) and the licence URL (ID 14) but no licence description (ID 13), so the script writes
   the OFL's standard description into ID 13 (the wording upstream Inter's own release uses).
   OFL 1.1 condition 2 lets the licence travel in the font's metadata when it is kept there; the
   full text is also in `src/fonts/OFL-Inter.txt`.
4. Checks: re-opens its output and fails unless name IDs 0, 13 and 14 are present (13 naming
   the SIL Open Font License), the `wght` axis is 100-900 and the cmap is exactly the kept set.
5. Writes `src/fonts/inter-latin-wght-normal.woff2` and `src/fonts/inter-coverage.json` (the
   code points kept, the three licence strings, the source's SHA-256, sizes), which
   `src/fonts/coverage.test.ts` reads.

The output is reproducible: the head table's modified date is the source's, not today's.
"""
import argparse
import hashlib
import io
import json
import re
import sys
from pathlib import Path

import fontTools
from fontTools import subset
from fontTools.ttLib import TTFont

APP = Path(__file__).resolve().parents[2]
OUT_FONT = APP / 'src/fonts/inter-latin-wght-normal.woff2'
OUT_JSON = APP / 'src/fonts/inter-coverage.json'
SCAN_DIRS = ['src/content', 'src/lib/i18n']
SCAN_SUFFIXES = {'.ts', '.tsx', '.json'}

# The cmap of src/fonts/hanken-grotesk-latin-wght-normal.woff2 (round 13), 222 code points.
BASE_RANGES = [
    (0x0020, 0x007E), (0x00A0, 0x00FF), (0x0102, 0x0102), (0x0131, 0x0131), (0x0152, 0x0153),
    (0x02C6, 0x02C6), (0x02DA, 0x02DA), (0x02DC, 0x02DC), (0x0300, 0x0301), (0x0303, 0x0304),
    (0x0308, 0x0309), (0x0323, 0x0323), (0x2013, 0x2014), (0x2018, 0x201A), (0x201C, 0x201E),
    (0x2022, 0x2022), (0x2026, 0x2026), (0x2039, 0x203A), (0x2044, 0x2044), (0x20AC, 0x20AC),
    (0x2122, 0x2122), (0x2212, 0x2212), (0x2215, 0x2215),
]
FEATURES = ['kern', 'liga', 'calt', 'tnum', 'ccmp', 'locl', 'mark', 'mkmk']
OFL_DESCRIPTION = (
    'This Font Software is licensed under the SIL Open Font License, Version 1.1. '
    'This license is available with a FAQ at: https://openfontlicense.org'
)
REQUIRED_NAME_IDS = (0, 13, 14)


def strip_comments(text: str) -> str:
    """Drop /* */ blocks and whole-line // comments (the same rule as coverage.test.ts)."""
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    return re.sub(r'^[ \t]*//.*$', '', text, flags=re.M)


def content_characters() -> dict[int, list[str]]:
    used: dict[int, set[str]] = {}
    for folder in SCAN_DIRS:
        for path in sorted((APP / folder).rglob('*')):
            if not path.is_file() or path.suffix not in SCAN_SUFFIXES or '.test.' in path.name:
                continue
            for ch in strip_comments(path.read_text(encoding='utf-8')):
                if ch in '\n\r\t':
                    continue
                used.setdefault(ord(ch), set()).add(str(path.relative_to(APP)))
    return {cp: sorted(files) for cp, files in used.items()}


def name_string(font: TTFont, name_id: int) -> str | None:
    record = font['name'].getName(name_id, 3, 1, 0x409) or font['name'].getDebugName(name_id)
    return str(record) if record is not None else None


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    parser.add_argument('source', type=Path, help='inter-latin-wght-normal.woff2 from @fontsource-variable/inter@5.3.1')
    args = parser.parse_args()

    source_bytes = args.source.read_bytes()
    source = TTFont(io.BytesIO(source_bytes), recalcTimestamp=False)
    source_cmap = source.getBestCmap()

    base = {cp for start, end in BASE_RANGES for cp in range(start, end + 1)}
    assert len(base) == 222, len(base)
    used = content_characters()
    wanted = base | set(used)
    kept = sorted(cp for cp in wanted if cp in source_cmap)
    not_in_source = sorted(cp for cp in wanted if cp not in source_cmap)

    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = FEATURES
    options.name_IDs = ['*']
    options.name_languages = ['*']
    options.name_legacy = True
    options.notdef_outline = True
    options.drop_tables += ['DSIG']
    font = TTFont(io.BytesIO(source_bytes), recalcTimestamp=False)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=kept)
    subsetter.subset(font)

    added_13 = False
    if not name_string(font, 13):
        font['name'].setName(OFL_DESCRIPTION, 13, 3, 1, 0x409)
        added_13 = True

    buffer = io.BytesIO()
    font.flavor = 'woff2'
    font.save(buffer)
    data = buffer.getvalue()

    # Check the written file, not the object in memory.
    check = TTFont(io.BytesIO(data))
    problems = []
    names = {name_id: name_string(check, name_id) for name_id in REQUIRED_NAME_IDS}
    for name_id, value in names.items():
        if not value:
            problems.append(f'name ID {name_id} is missing')
    if names.get(13) and 'SIL Open Font License' not in names[13]:
        problems.append('name ID 13 does not name the SIL Open Font License')
    axes = [(a.axisTag, a.minValue, a.maxValue) for a in check['fvar'].axes]
    if axes != [('wght', 100.0, 900.0)]:
        problems.append(f'unexpected axes {axes}')
    if sorted(check.getBestCmap()) != kept:
        problems.append('the cmap differs from the kept code points')
    kept_features = sorted({r.FeatureTag for t in ('GSUB', 'GPOS') if t in check for r in check[t].table.FeatureList.FeatureRecord})
    if 'tnum' not in kept_features:
        problems.append('tabular figures (tnum) were dropped')
    if problems:
        for problem in problems:
            print(f'FAIL: {problem}', file=sys.stderr)
        return 1

    OUT_FONT.write_bytes(data)
    coverage = {
        'about': 'Written by scripts/fonts/subset-inter.py; read by src/fonts/coverage.test.ts. Do not edit by hand.',
        'source': {
            'package': '@fontsource-variable/inter@5.3.1',
            'file': 'files/inter-latin-wght-normal.woff2',
            'sha256': hashlib.sha256(source_bytes).hexdigest(),
            'bytes': len(source_bytes),
            'codePoints': len(source_cmap),
            'version': name_string(source, 5),
        },
        'tool': f'fontTools {fontTools.version}',
        'output': {'file': 'src/fonts/inter-latin-wght-normal.woff2', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()},
        'axes': [{'tag': tag, 'min': lo, 'max': hi} for tag, lo, hi in axes],
        'layoutFeatures': {'requested': FEATURES, 'kept': kept_features},
        'licence': {
            'nameId0': names[0],
            'nameId13': names[13],
            'nameId14': names[14],
            'nameId13AddedByScript': added_13,
            'textFile': 'src/fonts/OFL-Inter.txt',
        },
        'notInSource': [f'U+{cp:04X}' for cp in not_in_source],
        'codePoints': kept,
    }
    text = json.dumps(coverage, indent=1, ensure_ascii=False)
    # One line for the code point list (219 numbers), so the file stays readable.
    text = re.sub(r'"codePoints": \[[^\]]*\]', lambda _: '"codePoints": ' + json.dumps(kept), text)
    OUT_JSON.write_text(text + '\n', encoding='utf-8')

    print(f'source {args.source.name}: {len(source_bytes)} bytes, {len(source_cmap)} code points')
    print(f'wanted {len(wanted)} (base {len(base)}, content adds {len(set(used) - base)}), kept {len(kept)}')
    print(f'not in the source (left to the fallback): {" ".join(f"U+{cp:04X}" for cp in not_in_source) or "none"}')
    print(f'features kept: {", ".join(kept_features)}')
    print(f'name ID 13 {"added" if added_13 else "kept from the source"}')
    print(f'wrote {OUT_FONT.relative_to(APP)}: {len(data)} bytes')
    print(f'wrote {OUT_JSON.relative_to(APP)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
