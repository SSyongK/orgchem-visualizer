from __future__ import annotations

import json
import os
import re
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote

import httpx
from rdkit import Chem

from .chem_knowledge import (
    AROMATIC_SCAFFOLDS,
    CURATED_ENTRIES,
    KOREAN_ALIASES,
    SUBSTITUENTS,
)
from .models import (
    BreakdownItem,
    HighlightSpec,
    MoleculeResponse,
    RelatedStructure,
    RenderOptions,
)
from .rdkit_renderer import render_molecule_svg, render_thumbnail_svg

GREEK_MAP = {
    "α": "alpha",
    "β": "beta",
    "γ": "gamma",
    "δ": "delta",
    "ω": "omega",
}

POSITION_ALIASES = {
    "ortho": ("ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"),
    "o": ("ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"),
    "2": ("ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"),
    "meta": ("meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"),
    "m": ("meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"),
    "3": ("meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"),
    "para": ("para", "4", "1,4-위치 (기준 작용기 정반대편)"),
    "p": ("para", "4", "1,4-위치 (기준 작용기 정반대편)"),
    "4": ("para", "4", "1,4-위치 (기준 작용기 정반대편)"),
}


def normalize_query(raw: str) -> str:
    s = raw.strip()
    for g, word in GREEK_MAP.items():
        s = s.replace(g, word)
    s = re.sub(r"\s+", " ", s)
    return s


def looks_like_smiles(text: str) -> bool:
    s = text.strip()
    if not s or " " in s:
        return False
    # Typical SMILES indicators (rings, brackets, bonds, branches, dummy atoms)
    smiles_signals = any(ch in s for ch in "=#()[]@*\\/123456789")
    if not smiles_signals:
        return False
    # Reject things that look like IUPAC names such as "2-bromobenzamide" or "o-halobenzamide"
    if re.search(r"[a-z]{4,}", s):
        # Aromatic SMILES like "c1ccccc1" has lowercase c/n/o/s/p/b only
        non_aromatic_lower = re.findall(r"[a-z]", s)
        allowed_lower = set("cnospb")
        if any(ch not in allowed_lower for ch in non_aromatic_lower):
            return False
    mol = Chem.MolFromSmiles(s)
    return mol is not None


def is_generative_exception(query: str) -> bool:
    """Return True if the query is a radical/intermediate/Markush generic term that must be generated rather than looked up in PubChem."""
    norm = normalize_query(query).lower()
    if re.search(
        r"\b(radical|radicals|cation|carbocation|anion|carbanion|enolate|carbene|nitrene|benzyne|aryne)\b|라디칼|양이온|음이온|에놀레이트",
        norm,
    ):
        return True
    if re.search(
        r"\b(halo|halogen|halogeno|alkyl|aryl|alkoxy|acyl|haloketone|haloester|haloamide|halobenzamide|halobenzene|halophenol|haloaniline)\b|(?<=-)(halo|alkyl|aryl|alkoxy|acyl)",
        norm,
    ):
        return True
    if re.search(
        r"^(alpha|beta|gamma)[\s,\-]+(amino|carbonyl|keto|alkoxy|hydroxy|halo|benzamidoyl|amidoyl|unsaturated)",
        norm,
    ):
        return True
    return False


def _build_response(
    *,
    query: str,
    display_name: str,
    korean_name: Optional[str],
    category: str,
    source: str,
    smiles: str,
    highlight_spec: HighlightSpec,
    breakdown: List[BreakdownItem],
    explanation: str,
    mechanism_tip: Optional[str],
    related_raw: List[Dict[str, Any]],
    options: RenderOptions,
    pubchem_cid: Optional[int] = None,
    iupac_name: Optional[str] = None,
    xlogp: Optional[float] = None,
    tpsa: Optional[float] = None,
) -> MoleculeResponse:
    svg, meta, legend, final_spec = render_molecule_svg(smiles, highlight_spec, options)

    related_models: List[RelatedStructure] = []
    for item in related_raw:
        try:
            thumb_svg = render_thumbnail_svg(
                item["smiles"],
                item.get("dummy_labels", {}),
                dark_mode=options.dark_mode,
            )
            related_models.append(
                RelatedStructure(
                    name=item["name"],
                    subtitle=item.get("subtitle", ""),
                    smiles=item["smiles"],
                    dummy_labels=item.get("dummy_labels", {}),
                    query=item.get("query", item["name"]),
                    svg=thumb_svg,
                )
            )
        except Exception:
            continue

    return MoleculeResponse(
        query=query,
        display_name=display_name,
        korean_name=korean_name,
        category=category,
        source=source,
        smiles=smiles,
        canonical_smiles=str(meta["canonical_smiles"]),
        formula=str(meta["formula"]),
        molecular_weight=meta["molecular_weight"],  # type: ignore[arg-type]
        pubchem_cid=pubchem_cid,
        pubchem_url=f"https://pubchem.ncbi.nlm.nih.gov/compound/{pubchem_cid}" if pubchem_cid else None,
        iupac_name=iupac_name,
        xlogp=xlogp,
        tpsa=tpsa,
        has_generic_atoms=bool(meta["has_generic_atoms"]),
        has_radical=bool(meta["has_radical"]),
        radical_count=int(meta["radical_count"]),  # type: ignore[arg-type]
        formal_charge=int(meta["formal_charge"]),  # type: ignore[arg-type]
        svg=svg,
        legend=legend,
        breakdown=breakdown,
        explanation=explanation,
        mechanism_tip=mechanism_tip,
        related=related_models,
        highlight_spec=final_spec,
    )


def try_curated(query: str, options: RenderOptions) -> Optional[MoleculeResponse]:
    norm = normalize_query(query).lower()
    norm_compact = re.sub(r"[\s\-_]+", "", norm)

    for entry in CURATED_ENTRIES:
        for alias in entry["aliases"]:
            a_norm = normalize_query(alias).lower()
            if norm == a_norm or norm_compact == re.sub(r"[\s\-_]+", "", a_norm):
                spec = HighlightSpec(
                    atom_highlights={int(k): v for k, v in entry.get("atom_highlights", {}).items()},
                    atom_notes={int(k): v for k, v in entry.get("atom_notes", {}).items()},
                    dummy_labels=dict(entry.get("dummy_labels", {})),
                )
                breakdown = [BreakdownItem(**b) for b in entry.get("breakdown", [])]
                return _build_response(
                    query=query,
                    display_name=entry["display_name"],
                    korean_name=entry.get("korean_name"),
                    category=entry["category"],
                    source="로컬 유기화학 라이브러리",
                    smiles=entry["smiles"],
                    highlight_spec=spec,
                    breakdown=breakdown,
                    explanation=entry["explanation"],
                    mechanism_tip=entry.get("mechanism_tip"),
                    related_raw=entry.get("related", []),
                    options=options,
                )
    return None


def _assemble_disubstituted_benzene(
    parent_group_smiles: str,
    sub_smiles: str,
    pos_name: str,
    dummy_label: Optional[str],
    sub_note: str,
) -> Tuple[str, HighlightSpec]:
    """Assemble a 1,2 / 1,3 / 1,4-disubstituted benzene and compute exact atom highlight indices."""
    # Construct SMILES so atom 0 is always ipso(C1), followed by parent group atoms, then ring atoms & substituent
    if pos_name == "ortho":
        smi = f"c1({parent_group_smiles})c({sub_smiles})cccc1"
    elif pos_name == "meta":
        smi = f"c1({parent_group_smiles})cc({sub_smiles})ccc1"
    else:  # para
        smi = f"c1({parent_group_smiles})ccc({sub_smiles})cc1"

    mol = Chem.MolFromSmiles(smi)
    if mol is None:
        raise ValueError(f"치환 방향족 조합 실패: {smi}")

    # Identify benzene ring (6-membered aromatic ring containing atom 0)
    ring_info = mol.GetRingInfo()
    benzene_ring: List[int] = []
    for ring in ring_info.AtomRings():
        if len(ring) == 6 and 0 in ring:
            benzene_ring = list(ring)
            break

    ring_set = set(benzene_ring)

    # Traverse connected components outside the benzene ring to separate parent group vs substituent
    def collect_branch(start_ring_atom: int) -> List[int]:
        visited = set()
        stack = [
            nbr.GetIdx()
            for nbr in mol.GetAtomWithIdx(start_ring_atom).GetNeighbors()
            if nbr.GetIdx() not in ring_set
        ]
        while stack:
            cur = stack.pop()
            if cur in visited or cur in ring_set:
                continue
            visited.add(cur)
            for nbr in mol.GetAtomWithIdx(cur).GetNeighbors():
                if nbr.GetIdx() not in ring_set and nbr.GetIdx() not in visited:
                    stack.append(nbr.GetIdx())
        return sorted(visited)

    ipso_idx = 0
    parent_atoms = collect_branch(ipso_idx)

    # Find substituent attachment atom on the benzene ring
    sub_ring_idx: Optional[int] = None
    sub_atoms: List[int] = []
    for r_idx in benzene_ring:
        if r_idx == ipso_idx:
            continue
        branch = collect_branch(r_idx)
        if branch:
            sub_ring_idx = r_idx
            sub_atoms = branch
            break

    atom_highlights: Dict[int, str] = {ipso_idx: "reference"}
    for idx in parent_atoms:
        atom_highlights[idx] = "reference"
    for idx in sub_atoms:
        atom_highlights[idx] = "substituent"
    if sub_ring_idx is not None:
        atom_highlights[sub_ring_idx] = "position"

    pos_num = {"ortho": "2", "meta": "3", "para": "4"}[pos_name]
    atom_notes: Dict[int, str] = {ipso_idx: "ipso(1)"}
    if sub_ring_idx is not None:
        atom_notes[sub_ring_idx] = f"{pos_name}({pos_num})"
    if sub_atoms:
        atom_notes[sub_atoms[0]] = sub_note

    dummy_labels = {"1": dummy_label} if dummy_label else {}
    spec = HighlightSpec(
        atom_highlights=atom_highlights,
        atom_notes=atom_notes,
        dummy_labels=dummy_labels,
    )
    return smi, spec


def try_substituted_aromatic(query: str, options: RenderOptions) -> Optional[MoleculeResponse]:
    """Rule-based parser for ortho/meta/para/2/3/4-<substituent><aromatic_scaffold>."""
    norm = normalize_query(query).lower()
    # Sort scaffolds longest-first so "benzoic acid" matches before "benzene"
    scaffold_keys = sorted(AROMATIC_SCAFFOLDS.keys(), key=len, reverse=True)
    sub_keys = sorted(SUBSTITUENTS.keys(), key=len, reverse=True)

    pos_pattern = r"^(ortho|meta|para|o|m|p|2|3|4)[\s\-]+(.+)$"
    m = re.match(pos_pattern, norm)
    if not m:
        return None

    pos_raw, rest = m.group(1), m.group(2).strip()
    pos_name, pos_num, pos_desc = POSITION_ALIASES[pos_raw]

    matched_scaffold: Optional[str] = None
    sub_part: Optional[str] = None
    for sc in scaffold_keys:
        if rest.endswith(sc):
            prefix = rest[: len(rest) - len(sc)].strip().rstrip("-")
            if prefix:
                matched_scaffold = sc
                sub_part = prefix
                break

    if not matched_scaffold or not sub_part:
        return None

    # Match substituent
    matched_sub: Optional[str] = None
    for sk in sub_keys:
        if sub_part == sk:
            matched_sub = sk
            break

    if not matched_sub:
        return None

    sc_info = AROMATIC_SCAFFOLDS[matched_scaffold]
    sub_info = SUBSTITUENTS[matched_sub]

    smi, spec = _assemble_disubstituted_benzene(
        parent_group_smiles=sc_info["group_smiles"],
        sub_smiles=sub_info["smiles"],
        pos_name=pos_name,
        dummy_label=sub_info["dummy_label"],
        sub_note=sub_info["note"],
    )

    display_name = f"{pos_name}-{matched_sub}{sc_info['display']}"
    if " " in sc_info["display"]:
        display_name = f"{pos_name}-{matched_sub} {sc_info['display']}"
    korean_name = f"{ {'ortho': '오르토', 'meta': '메타', 'para': '파라'}[pos_name] }-{matched_sub} {sc_info['ko']}"

    breakdown = [
        BreakdownItem(
            part=sc_info["display"],
            meaning=f"벤젠 고리 1번(ipso)에 {sc_info['ref_desc']}가 붙은 모핵 구조",
            role="scaffold",
        ),
        BreakdownItem(
            part=f"{pos_name}- ({pos_num}-)",
            meaning=pos_desc,
            role="position",
        ),
        BreakdownItem(
            part=f"{matched_sub}-",
            meaning=sub_info["desc"],
            role="substituent",
        ),
    ]

    explanation = (
        f"{sc_info['ko']}({sc_info['display']})의 기준 작용기({sc_info['ref_desc']}, 1번 ipso 위치)에 대해 "
        f"{pos_name}({pos_num}번) 위치에 {sub_info['desc']}가 결합한 이치환 벤젠 유도체입니다."
    )

    # Build positional isomers for instant visual comparison
    related_raw: List[Dict[str, Any]] = []
    for alt_pos, alt_num in [("ortho", "1,2-위치"), ("meta", "1,3-위치"), ("para", "1,4-위치")]:
        if alt_pos == pos_name:
            continue
        alt_smi, _ = _assemble_disubstituted_benzene(
            parent_group_smiles=sc_info["group_smiles"],
            sub_smiles=sub_info["smiles"],
            pos_name=alt_pos,
            dummy_label=sub_info["dummy_label"],
            sub_note=sub_info["note"],
        )
        alt_query = f"{alt_pos}-{matched_sub}{sc_info['display']}"
        related_raw.append(
            {
                "name": alt_query,
                "subtitle": f"위치 이성질체 ({alt_num})",
                "smiles": alt_smi,
                "dummy_labels": {"1": sub_info["dummy_label"]} if sub_info["dummy_label"] else {},
                "query": alt_query,
            }
        )

    return _build_response(
        query=query,
        display_name=display_name,
        korean_name=korean_name,
        category="치환 방향족 화합물 (위치 규칙 해석)",
        source="로컬 방향족 규칙 파서",
        smiles=smi,
        highlight_spec=spec,
        breakdown=breakdown,
        explanation=explanation,
        mechanism_tip="방향족 치환 위치 기억법: 기준 작용기(ipso, 1번)를 기준으로 2번=ortho(바로 옆), 3번=meta(한 칸 건너), 4번=para(정반대)입니다.",
        related_raw=related_raw,
        options=options,
    )


async def _fetch_opsin(name: str) -> Optional[Dict[str, Any]]:
    url = f"https://opsin.ch.cam.ac.uk/opsin/{quote(name)}.json"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") == "SUCCESS" and data.get("smiles"):
                    return data
    except Exception:
        return None
    return None


async def _fetch_pubchem(name: str) -> Optional[Dict[str, Any]]:
    url = (
        f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{quote(name)}"
        "/property/IsomericSMILES,CanonicalSMILES,ConnectivitySMILES,IUPACName,XLogP,TPSA/JSON"
    )
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                props = data.get("PropertyTable", {}).get("Properties", [])
                if props:
                    p = props[0]
                    smi = (
                        p.get("IsomericSMILES")
                        or p.get("SMILES")
                        or p.get("CanonicalSMILES")
                        or p.get("ConnectivitySMILES")
                    )
                    if smi:
                        return {
                            "cid": p.get("CID"),
                            "smiles": smi,
                            "iupac": p.get("IUPACName"),
                            "xlogp": p.get("XLogP"),
                            "tpsa": p.get("TPSA"),
                        }
    except Exception:
        return None
    return None


def _replace_probe_atom_with_dummy(smiles: str, probe_atomic_num: int, dummy_label: str) -> Tuple[str, HighlightSpec]:
    """Replace a probe atom (e.g. At, atomicNum 85) with a dummy atom labeled X / R."""
    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        return smiles, HighlightSpec()

    rw = Chem.RWMol(mol)
    highlight_atoms: Dict[int, str] = {}
    atom_notes: Dict[int, str] = {}
    dummy_labels: Dict[str, str] = {}

    map_counter = 1
    for atom in rw.GetAtoms():
        if atom.GetAtomicNum() == probe_atomic_num:
            idx = atom.GetIdx()
            atom.SetAtomicNum(0)
            atom.SetIsotope(0)
            atom.SetAtomMapNum(map_counter)
            dummy_labels[str(map_counter)] = dummy_label
            highlight_atoms[idx] = "substituent"
            atom_notes[idx] = f"{dummy_label} (generic)"
            map_counter += 1

    new_mol = rw.GetMol()
    new_smi = Chem.MolToSmiles(new_mol)
    # Re-locate mapped dummy atoms in new canonical SMILES
    re_mol = Chem.MolFromSmiles(new_smi)
    final_highlights: Dict[int, str] = {}
    final_notes: Dict[int, str] = {}
    if re_mol:
        for atom in re_mol.GetAtoms():
            if atom.GetAtomicNum() == 0:
                final_highlights[atom.GetIdx()] = "substituent"
                final_notes[atom.GetIdx()] = f"{dummy_label} (F,Cl,Br,I)" if dummy_label == "X" else dummy_label
    return new_smi, HighlightSpec(
        atom_highlights=final_highlights,
        atom_notes=final_notes,
        dummy_labels=dummy_labels,
    )


async def try_external_name_apis(query: str, options: RenderOptions) -> Optional[MoleculeResponse]:
    """Query OPSIN (preferred for IUPAC/radicals) and PubChem, including smart generic 'halo' substitution."""
    norm = normalize_query(query)
    # Translate Korean alias if present
    eng_query = KOREAN_ALIASES.get(norm.strip(), norm)

    # Smart generic substitution: if 'halo' appears in a complex IUPAC name (e.g., 3-halo-4-methoxypyridine),
    # probe OPSIN with 'astato' (At, Z=85) and convert At -> X dummy atom!
    has_generic_halo = bool(re.search(r"\bhalo|(?<=-)halo", eng_query.lower()))
    if has_generic_halo:
        probe_query = re.sub(r"halo", "astato", eng_query, flags=re.IGNORECASE)
        opsin_data = await _fetch_opsin(probe_query)
        if opsin_data and opsin_data.get("smiles"):
            new_smi, spec = _replace_probe_atom_with_dummy(opsin_data["smiles"], 85, "X")
            return _build_response(
                query=query,
                display_name=query.strip(),
                korean_name=None,
                category="일반화 할로겐 화합물 (OPSIN + Markush 변환)",
                source="OPSIN + 일반화 치환기(X) 변환",
                smiles=new_smi,
                highlight_spec=spec,
                breakdown=[
                    BreakdownItem(
                        part="halo → X",
                        meaning="일반화 할로겐 위치에 X (F, Cl, Br, I) 기호를 매핑했습니다.",
                        role="substituent",
                    ),
                    BreakdownItem(
                        part=eng_query,
                        meaning="OPSIN IUPAC 파서로 전체 골격과 치환 위치를 해석했습니다.",
                        role="scaffold",
                    ),
                ],
                explanation=f"'{query}'의 골격을 IUPAC 명명법으로 해석하고, 할로겐(halo) 자리를 일반화 치환기 X로 표시했습니다.",
                mechanism_tip=None,
                related_raw=[],
                options=options,
            )

    # 1. PubChem-First lookup for standard real compounds (unless generative radical/Markush exception)
    pubchem_data = await _fetch_pubchem(eng_query)
    if pubchem_data and pubchem_data.get("smiles"):
        smi = pubchem_data["smiles"]
        cid = pubchem_data.get("cid")
        iupac = pubchem_data.get("iupac")
        breakdown = [
            BreakdownItem(
                part=f"PubChem CID {cid}" if cid else eng_query,
                meaning="PubChem 공식 데이터베이스에서 입체화학 포함 실제 화합물 구조를 조회했습니다.",
                role="scaffold",
            )
        ]
        if iupac:
            breakdown.append(BreakdownItem(part="공식 IUPAC 명칭", meaning=iupac, role="info"))
        return _build_response(
            query=query,
            display_name=eng_query,
            korean_name=query if eng_query != norm else None,
            category="PubChem 등록 화합물",
            source=f"PubChem API (CID {cid})" if cid else "PubChem API",
            smiles=smi,
            highlight_spec=HighlightSpec(),
            breakdown=breakdown,
            explanation=f"PubChem 공식 데이터베이스(CID {cid})에서 '{eng_query}'의 실제 구조를 불러와 RDKit으로 시각화했습니다." if cid else f"PubChem에서 '{eng_query}' 구조를 조회했습니다.",
            mechanism_tip=None,
            related_raw=[],
            options=options,
            pubchem_cid=cid,
            iupac_name=iupac,
            xlogp=pubchem_data.get("xlogp"),
            tpsa=pubchem_data.get("tpsa"),
        )

    # 2. Fallback to OPSIN IUPAC parser
    opsin_data = await _fetch_opsin(eng_query)
    if opsin_data and opsin_data.get("smiles"):
        smi = opsin_data["smiles"]
        spec = HighlightSpec()
        breakdown = [
            BreakdownItem(
                part=eng_query,
                meaning="OPSIN IUPAC 명명법 파서가 이름에서 직접 구조(SMILES)를 생성했습니다.",
                role="scaffold",
            )
        ]
        explanation = f"'{eng_query}'의 IUPAC/체계명을 OPSIN 파서로 해석하여 RDKit으로 시각화했습니다."
        return _build_response(
            query=query,
            display_name=eng_query,
            korean_name=query if eng_query != norm else None,
            category="표준 유기화합물 (IUPAC)",
            source="OPSIN IUPAC 파서",
            smiles=smi,
            highlight_spec=spec,
            breakdown=breakdown,
            explanation=explanation,
            mechanism_tip=None,
            related_raw=[],
            options=options,
        )

    return None


async def try_ai_fallback(
    query: str,
    options: RenderOptions,
    provider: Optional[str] = None,
    api_key: Optional[str] = None,
) -> Optional[MoleculeResponse]:
    """Optional LLM fallback (Gemini or OpenAI) for uncommon literature/textbook radical names."""
    resolved_provider = provider
    resolved_key = api_key

    if not resolved_key:
        if os.environ.get("GEMINI_API_KEY"):
            resolved_provider = "gemini"
            resolved_key = os.environ["GEMINI_API_KEY"]
        elif os.environ.get("OPENAI_API_KEY"):
            resolved_provider = "openai"
            resolved_key = os.environ["OPENAI_API_KEY"]

    if not resolved_key or not resolved_provider:
        return None

    system_prompt = (
        "You are an expert organic chemistry assistant. Given a chemical name, reactive intermediate, "
        "radical, or generic Markush term, return ONLY valid JSON with keys: "
        '{"display_name": str, "korean_name": str, "category": str, "smiles": str, '
        '"dummy_labels": {"1": "X" or "R" ...}, "explanation": str (in Korean), '
        '"mechanism_tip": str (in Korean), "breakdown": [{"part": str, "meaning": str (in Korean), "role": "scaffold"|"position"|"substituent"|"radical"|"charge"|"info"}]}. '
        "Rules for SMILES: MUST be valid RDKit SMILES. Use [CH], [CH2], [NH], [O], [c] etc. for unpaired radical electrons. "
        "Use [*:1], [*:2] for generic groups like X (halogen), R (alkyl), Ar (aryl) and map them in dummy_labels."
    )

    raw_text: Optional[str] = None
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            if resolved_provider == "gemini":
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"gemini-2.5-flash:generateContent?key={resolved_key}"
                )
                payload = {
                    "contents": [
                        {
                            "role": "user",
                            "parts": [{"text": f"{system_prompt}\n\nCompound query: {query}"}],
                        }
                    ],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1},
                }
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            elif resolved_provider == "openai":
                url = "https://api.openai.com/v1/chat/completions"
                payload = {
                    "model": "gpt-4o-mini",
                    "temperature": 0.1,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": f"Compound query: {query}"},
                    ],
                }
                resp = await client.post(
                    url,
                    headers={"Authorization": f"Bearer {resolved_key}"},
                    json=payload,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    raw_text = data["choices"][0]["message"]["content"]
    except Exception:
        return None

    if not raw_text:
        return None

    try:
        parsed = json.loads(raw_text)
        smi = parsed["smiles"]
        if Chem.MolFromSmiles(smi) is None:
            return None
        spec = HighlightSpec(dummy_labels=parsed.get("dummy_labels", {}))
        breakdown = [
            BreakdownItem(
                part=b.get("part", ""),
                meaning=b.get("meaning", ""),
                role=b.get("role", "info")
                if b.get("role") in ("scaffold", "position", "substituent", "radical", "charge", "info")
                else "info",
            )
            for b in parsed.get("breakdown", [])
        ]
        return _build_response(
            query=query,
            display_name=parsed.get("display_name", query),
            korean_name=parsed.get("korean_name"),
            category=parsed.get("category", "AI 해석 구조"),
            source=f"AI 해석 ({resolved_provider.upper()}) + RDKit 검증",
            smiles=smi,
            highlight_spec=spec,
            breakdown=breakdown,
            explanation=parsed.get("explanation", ""),
            mechanism_tip=parsed.get("mechanism_tip"),
            related_raw=[],
            options=options,
        )
    except Exception:
        return None


async def resolve_compound(
    query: str,
    input_mode: str = "auto",
    options: Optional[RenderOptions] = None,
    ai_provider: Optional[str] = None,
    ai_api_key: Optional[str] = None,
) -> MoleculeResponse:
    opts = options or RenderOptions()
    cleaned = query.strip()
    if not cleaned:
        raise ValueError("화합물 이름 또는 SMILES를 입력해 주세요.")

    # Direct SMILES mode
    if input_mode == "smiles" or (input_mode == "auto" and looks_like_smiles(cleaned)):
        mol = Chem.MolFromSmiles(cleaned)
        if mol is None:
            raise ValueError(f"유효하지 않은 SMILES 문자열입니다: {cleaned}")
        return _build_response(
            query=cleaned,
            display_name=cleaned,
            korean_name=None,
            category="SMILES 직접 입력",
            source="SMILES 직접 파싱",
            smiles=cleaned,
            highlight_spec=HighlightSpec(),
            breakdown=[
                BreakdownItem(
                    part="SMILES",
                    meaning="입력하신 SMILES 문자열을 RDKit으로 직접 렌더링했습니다. 라디칼과 전하가 있으면 자동 강조됩니다.",
                    role="info",
                )
            ],
            explanation="SMILES 코드를 직접 해석해 2D 구조식으로 그렸습니다.",
            mechanism_tip=None,
            related_raw=[],
            options=opts,
        )

    # Routing: Radical / intermediate / Markush generic -> Generative engine first!
    # Standard real compounds -> PubChem API first, then local rule/dict fallbacks!
    if is_generative_exception(cleaned):
        res = try_curated(cleaned, opts)
        if res is not None:
            return res
        res = try_substituted_aromatic(cleaned, opts)
        if res is not None:
            return res
        res = await try_external_name_apis(cleaned, opts)
        if res is not None:
            return res
        res = await try_ai_fallback(cleaned, opts, provider=ai_provider, api_key=ai_api_key)
        if res is not None:
            return res
    else:
        # 1. PubChem-First (and OPSIN) for real compounds
        res = await try_external_name_apis(cleaned, opts)
        if res is not None:
            # Enrich with positional breakdown/isomers if it's a disubstituted aromatic (e.g. meta-nitrobenzoic acid)
            arom_extra = try_substituted_aromatic(cleaned, opts)
            if arom_extra is not None:
                res.breakdown = arom_extra.breakdown + res.breakdown
                res.related = arom_extra.related
                res.mechanism_tip = arom_extra.mechanism_tip
            return res

        # 2. Local curated & aromatic rules fallback (offline safety net)
        res = try_curated(cleaned, opts)
        if res is not None:
            return res
        res = try_substituted_aromatic(cleaned, opts)
        if res is not None:
            return res

        # 3. Optional AI fallback
        res = await try_ai_fallback(cleaned, opts, provider=ai_provider, api_key=ai_api_key)
        if res is not None:
            return res

    raise LookupError(
        f"'{cleaned}' 구조를 자동으로 찾지 못했습니다. "
        "철자를 확인하거나(예: ortho-halobenzamide, alpha-benzamidoyl radical, 2-bromobenzamide), "
        "우측 상단 [AI 설정]에 Gemini/OpenAI API 키를 입력하면 논문 속 특수 라디칼/관용명도 자동 해석할 수 있습니다."
    )
