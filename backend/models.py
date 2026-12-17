from __future__ import annotations

from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class RenderOptions(BaseModel):
    width: int = Field(default=560, ge=160, le=1200)
    height: int = Field(default=360, ge=120, le=900)
    show_position_labels: bool = True
    show_atom_indices: bool = False
    show_explicit_h: bool = False
    show_highlights: bool = True
    dark_mode: bool = False


class BreakdownItem(BaseModel):
    part: str
    meaning: str
    role: Literal["scaffold", "position", "substituent", "radical", "charge", "info"] = "info"


class RelatedStructure(BaseModel):
    name: str
    subtitle: str
    smiles: str
    dummy_labels: Dict[str, str] = Field(default_factory=dict)
    query: str
    svg: Optional[str] = None


class HighlightSpec(BaseModel):
    atom_highlights: Dict[int, str] = Field(default_factory=dict)  # atom_idx -> category
    bond_highlights: Dict[int, str] = Field(default_factory=dict)  # bond_idx -> category
    atom_notes: Dict[int, str] = Field(default_factory=dict)       # atom_idx -> note text
    dummy_labels: Dict[str, str] = Field(default_factory=dict)     # map_num or atom_idx str -> "X", "R", "R'", "Ar"


class ResolveRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=300)
    input_mode: Literal["auto", "name", "smiles"] = "auto"
    options: RenderOptions = Field(default_factory=RenderOptions)
    ai_provider: Optional[Literal["gemini", "openai"]] = None
    ai_api_key: Optional[str] = None


class MoleculeResponse(BaseModel):
    query: str
    display_name: str
    korean_name: Optional[str] = None
    category: str
    source: str
    smiles: str
    canonical_smiles: str
    formula: str
    molecular_weight: Optional[float] = None
    pubchem_cid: Optional[int] = None
    pubchem_url: Optional[str] = None
    iupac_name: Optional[str] = None
    xlogp: Optional[float] = None
    tpsa: Optional[float] = None
    has_generic_atoms: bool = False
    has_radical: bool = False
    radical_count: int = 0
    formal_charge: int = 0
    svg: str
    legend: List[Dict[str, str]] = Field(default_factory=list)
    breakdown: List[BreakdownItem] = Field(default_factory=list)
    explanation: str = ""
    mechanism_tip: Optional[str] = None
    related: List[RelatedStructure] = Field(default_factory=list)
    highlight_spec: HighlightSpec = Field(default_factory=HighlightSpec)


class DeckCardCreate(BaseModel):
    query: str
    display_name: str
    smiles: str
    category: str = "유기화합물"
    explanation: str = ""
    note: str = ""
    dummy_labels: Dict[str, str] = Field(default_factory=dict)
    atom_notes: Dict[int, str] = Field(default_factory=dict)
    atom_highlights: Dict[int, str] = Field(default_factory=dict)


class DeckCard(DeckCardCreate):
    id: str
    created_at: str
    review_count: int = 0
    known: bool = False


class ExtractedCard(BaseModel):
    id: str
    compound_label: Optional[str] = None
    name: str
    korean_name: Optional[str] = None
    matched_text: str
    query: str
    role: Literal["radical", "substrate", "reagent", "solvent"] = "substrate"
    role_label: str
    category: str
    source: str
    smiles: str
    canonical_smiles: str
    formula: str
    pubchem_cid: Optional[int] = None
    pubchem_url: Optional[str] = None
    has_radical: bool = False
    has_generic_atoms: bool = False
    mentions: int = 1
    context_snippet: str = ""
    explanation: str = ""
    svg: str
    legend: List[Dict[str, str]] = Field(default_factory=list)
    highlight_spec: HighlightSpec = Field(default_factory=HighlightSpec)


class PaperExtractResponse(BaseModel):
    filename: str
    page_count: int
    char_count: int
    used_ai: bool = False
    summary: str
    cards: List[ExtractedCard] = Field(default_factory=list)
    unresolved_candidates: List[str] = Field(default_factory=list)

