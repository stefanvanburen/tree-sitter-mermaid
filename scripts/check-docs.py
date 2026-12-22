"""Check that the example diagrams in Mermaid's docs parse completely.

Usage: check-docs.py DOCS_DIR

Only covers the diagram types that the grammar supports in full.
"""

import pathlib
import re
import subprocess
import sys
import tempfile

TYPES = {
    "classDiagram",
    "erDiagram",
    "flowchart",
    "gantt",
    "gitGraph",
    "graph",
    "ishikawa-beta",
    "journey",
    "packet",
    "radar-beta",
    "sankey",
    "sequenceDiagram",
    "stateDiagram",
    "stateDiagram-v2",
    "xychart",
    "xychart-beta",
}

# Diagrams that Mermaid rejects too, by file and line.
INVALID = {"8.6.0_docs.md:82"}

FENCE = re.compile(r"^([ \t]*)```mermaid(?:-example)?[ \t]*\n(.*?)^[ \t]*```[ \t]*$", re.M | re.S)
PREAMBLE = re.compile(r"\s*(?:---\n.*?\n\s*---\n|%%\{.*?\}%%|%%[^\n]*\n)", re.S)

QUERY = pathlib.Path(__file__).with_suffix(".scm")


def diagram_type(source):
    while match := PREAMBLE.match(source):
        source = source[match.end() :]
    match = re.match(r"\s*([\w-]+)", source)
    return match and match.group(1)


docs = pathlib.Path(sys.argv[1])
with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    origins = {}
    for path in sorted(docs.rglob("*.md")):
        text = path.read_text(encoding="utf-8")
        for match in FENCE.finditer(text):
            indent, source = match.groups()
            line = text.count("\n", 0, match.start()) + 1
            if diagram_type(source) not in TYPES or f"{path.name}:{line}" in INVALID:
                continue
            file = tmp / f"{len(origins)}.mmd"
            file.write_text(re.sub(f"^{indent}", "", source, flags=re.M), encoding="utf-8")
            origins[str(file)] = f"{path}:{line}"
    if not origins:
        sys.exit(f"no diagrams found in {docs}")

    paths = tmp / "paths"
    paths.write_text("\n".join(origins))
    result = subprocess.run(
        ["tree-sitter", "query", "--captures", str(QUERY), "--paths", str(paths)],
        check=True,
        stdout=subprocess.PIPE,
        text=True,
        encoding="utf-8",
    )

failed = set()
origin = None
for line in result.stdout.splitlines():
    if line in origins:
        origin = origins[line]
        continue
    if origin not in failed:
        failed.add(origin)
        print(origin)
    print(line)
print(f"{len(origins) - len(failed)} of {len(origins)} diagrams parse completely", file=sys.stderr)
sys.exit(bool(failed))
