from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List

from .models import DeckCard, DeckCardCreate

DEFAULT_DECK_PATH = Path(__file__).resolve().parent.parent / "study_deck.json"

STARTER_CARDS: List[dict] = [
    {
        "id": "starter-1",
        "query": "alpha-benzamidoyl radical",
        "display_name": "α-Benzamidoyl radical",
        "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
        "category": "탄소 라디칼 (1,5-HAT)",
        "explanation": "N-알킬 벤즈아마이드에서 질소(N) 바로 옆 α-탄소에 라디칼(•)이 생성된 구조.",
        "note": "ortho-halobenzamide → 아릴 라디칼 → 1,5-HAT로 생성",
        "dummy_labels": {"1": "R", "2": "R'"},
        "atom_notes": {"6": "C=O", "8": "N", "10": "alpha (rad)"},
        "atom_highlights": {"6": "reference", "7": "reference", "8": "reference", "10": "radical"},
        "created_at": "2026-01-01T00:00:00+00:00",
        "review_count": 0,
        "known": False,
    },
    {
        "id": "starter-2",
        "query": "ortho-halobenzamide",
        "display_name": "ortho-Halobenzamide",
        "smiles": "[*:1]c1ccccc1C(=O)N",
        "category": "방향족 아마이드 (일반화)",
        "explanation": "벤즈아마이드 1번(-CONH2) 기준 바로 옆 2번(ortho)에 할로겐 X(F,Cl,Br,I)가 치환된 구조.",
        "note": "ortho = 1,2-위치",
        "dummy_labels": {"1": "X"},
        "atom_notes": {"0": "X (F,Cl,Br,I)", "1": "ortho(2)", "6": "ipso(1)"},
        "atom_highlights": {"0": "substituent", "1": "position", "6": "reference", "7": "reference", "8": "reference", "9": "reference"},
        "created_at": "2026-01-01T00:00:00+00:00",
        "review_count": 0,
        "known": False,
    },
    {
        "id": "starter-3",
        "query": "benzamidyl radical",
        "display_name": "Benzamidyl radical (N-centered)",
        "smiles": "c1ccccc1C(=O)[NH]",
        "category": "질소 라디칼",
        "explanation": "α-benzamidoyl radical과 구별! 질소(N) 원자 자체에 홀전자(•)가 있는 라디칼.",
        "note": "N-H 절단으로 생성",
        "dummy_labels": {},
        "atom_notes": {"6": "C=O", "8": "N (rad)"},
        "atom_highlights": {"6": "reference", "7": "reference", "8": "radical"},
        "created_at": "2026-01-01T00:00:00+00:00",
        "review_count": 0,
        "known": False,
    },
]


class DeckStore:
    def __init__(self, path: Path = DEFAULT_DECK_PATH) -> None:
        self.path = path
        self._ensure_initialized()

    def _ensure_initialized(self) -> None:
        if not self.path.exists():
            self._save(STARTER_CARDS)

    def _load(self) -> List[dict]:
        try:
            return json.loads(self.path.read_text(encoding="utf-8"))
        except Exception:
            return []

    def _save(self, items: List[dict]) -> None:
        self.path.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")

    def list_cards(self) -> List[DeckCard]:
        return [DeckCard(**item) for item in self._load()]

    def add_card(self, card: DeckCardCreate) -> DeckCard:
        items = self._load()
        # Update existing card if same query already exists
        for item in items:
            if item.get("query", "").lower() == card.query.lower():
                item.update(card.model_dump())
                self._save(items)
                return DeckCard(**item)

        new_card = DeckCard(
            id=str(uuid.uuid4())[:8],
            created_at=datetime.now(timezone.utc).isoformat(),
            **card.model_dump(),
        )
        items.insert(0, new_card.model_dump())
        self._save(items)
        return new_card

    def delete_card(self, card_id: str) -> bool:
        items = self._load()
        filtered = [i for i in items if i.get("id") != card_id]
        if len(filtered) == len(items):
            return False
        self._save(filtered)
        return True

    def mark_reviewed(self, card_id: str, known: bool) -> DeckCard | None:
        items = self._load()
        for item in items:
            if item.get("id") == card_id:
                item["review_count"] = int(item.get("review_count", 0)) + 1
                item["known"] = known
                self._save(items)
                return DeckCard(**item)
        return None
