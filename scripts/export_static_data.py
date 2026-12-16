#!/usr/bin/env python3
"""Export Python chemistry knowledge bases into docs/chem-data.js for GitHub Pages."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from backend.chem_knowledge import (
    AROMATIC_SCAFFOLDS,
    CURATED_ENTRIES,
    KOREAN_ALIASES,
    STUDY_PRESETS,
    SUBSTITUENTS,
)
from backend.deck_store import STARTER_CARDS
from backend.paper_extractor import PAPER_COMPOUND_DICT, ROLE_LABELS, SAMPLE_PAPER_TEXT


def main() -> None:
    docs_dir = ROOT / "docs"
    docs_dir.mkdir(parents=True, exist_ok=True)

    payload = {
        "CURATED_ENTRIES": CURATED_ENTRIES,
        "KOREAN_ALIASES": KOREAN_ALIASES,
        "AROMATIC_SCAFFOLDS": AROMATIC_SCAFFOLDS,
        "SUBSTITUENTS": SUBSTITUENTS,
        "STUDY_PRESETS": STUDY_PRESETS,
        "PAPER_COMPOUND_DICT": PAPER_COMPOUND_DICT,
        "ROLE_LABELS": ROLE_LABELS,
        "SAMPLE_PAPER_TEXT": SAMPLE_PAPER_TEXT,
        "STARTER_CARDS": STARTER_CARDS,
    }

    js_content = (
        "// Auto-generated from backend/chem_knowledge.py & backend/paper_extractor.py\n"
        "// Run: .venv/bin/python scripts/export_static_data.py\n"
        "window.CHEM_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n"
    )

    out_path = docs_dir / "chem-data.js"
    out_path.write_text(js_content, encoding="utf-8")
    (docs_dir / ".nojekyll").write_text("", encoding="utf-8")
    print(f"Exported {out_path} ({len(js_content):,} bytes)")


if __name__ == "__main__":
    main()
