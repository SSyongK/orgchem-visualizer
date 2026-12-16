from __future__ import annotations

from typing import Dict, List, Optional, Tuple

from rdkit import Chem
from rdkit.Chem import AllChem, Descriptors, rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D

from .models import HighlightSpec, RenderOptions

# Highlight palette (RGBA tuples for RDKit, hex for UI legend)
HIGHLIGHT_PALETTE: Dict[str, Dict[str, object]] = {
    "radical": {
        "rgba": (0.94, 0.27, 0.27, 0.38),
        "hex": "#ef4444",
        "label": "라디칼 중심 (•)",
    },
    "substituent": {
        "rgba": (0.23, 0.51, 0.96, 0.30),
        "hex": "#3b82f6",
        "label": "치환기 / 일반화기 (X, R)",
    },
    "reference": {
        "rgba": (0.06, 0.73, 0.51, 0.24),
        "hex": "#10b981",
        "label": "기준 작용기",
    },
    "position": {
        "rgba": (0.96, 0.62, 0.04, 0.30),
        "hex": "#f59e0b",
        "label": "핵심 위치 (α, ortho 등)",
    },
    "charge": {
        "rgba": (0.55, 0.36, 0.96, 0.34),
        "hex": "#8b5cf6",
        "label": "형식 전하 (+ / −)",
    },
}


def prepare_molecule(
    smiles: str,
    highlight_spec: Optional[HighlightSpec] = None,
) -> Tuple[Chem.Mol, HighlightSpec]:
    """Parse SMILES, apply dummy atom labels, and auto-detect radicals/charges if missing."""
    mol = Chem.MolFromSmiles(smiles)
    if mol is None:
        raise ValueError(f"RDKit으로 해석할 수 없는 SMILES입니다: {smiles}")

    spec = (
        HighlightSpec(
            atom_highlights=dict(highlight_spec.atom_highlights),
            bond_highlights=dict(highlight_spec.bond_highlights),
            atom_notes=dict(highlight_spec.atom_notes),
            dummy_labels=dict(highlight_spec.dummy_labels),
        )
        if highlight_spec is not None
        else HighlightSpec()
    )

    # Apply dummy atom labels (via atomMapNum or atom idx string) and clear map numbers so they don't clutter drawing
    for atom in mol.GetAtoms():
        idx = atom.GetIdx()
        map_num = atom.GetAtomMapNum()
        if atom.GetAtomicNum() == 0:
            label = None
            if map_num and str(map_num) in spec.dummy_labels:
                label = spec.dummy_labels[str(map_num)]
            elif str(idx) in spec.dummy_labels:
                label = spec.dummy_labels[str(idx)]
            elif not atom.HasProp("atomLabel"):
                label = "R"
            if label:
                atom.SetProp("atomLabel", label)
            if idx not in spec.atom_highlights:
                spec.atom_highlights[idx] = "substituent"
        if map_num:
            atom.SetAtomMapNum(0)

        # Auto-highlight radicals and formal charges if not explicitly annotated
        rad = atom.GetNumRadicalElectrons()
        if rad > 0:
            spec.atom_highlights[idx] = "radical"
            if idx not in spec.atom_notes:
                spec.atom_notes[idx] = "(rad)" if rad == 1 else f"({rad} rad)"
        elif atom.GetFormalCharge() != 0 and idx not in spec.atom_highlights:
            spec.atom_highlights[idx] = "charge"

    # Compute clean 2D coordinates
    rdMolDraw2D.PrepareMolForDrawing(mol, kekulize=True, addChiralHs=True)
    if mol.GetNumConformers() == 0:
        AllChem.Compute2DCoords(mol)

    return mol, spec


def compute_mol_metadata(mol: Chem.Mol) -> Dict[str, object]:
    has_generic = any(a.GetAtomicNum() == 0 for a in mol.GetAtoms())
    radical_count = sum(a.GetNumRadicalElectrons() for a in mol.GetAtoms())
    formal_charge = Chem.GetFormalCharge(mol)

    if has_generic:
        # Build readable formula with dummy labels included
        counts: Dict[str, int] = {}
        generic_labels: List[str] = []
        mol_copy = Chem.Mol(mol)
        for atom in mol_copy.GetAtoms():
            if atom.GetAtomicNum() == 0:
                lbl = atom.GetProp("atomLabel") if atom.HasProp("atomLabel") else "R"
                generic_labels.append(lbl)
            else:
                sym = atom.GetSymbol()
                counts[sym] = counts.get(sym, 0) + 1
                total_h = atom.GetTotalNumHs()
                if total_h:
                    counts["H"] = counts.get("H", 0) + total_h
        parts: List[str] = []
        for elem in ["C", "H"] + sorted(k for k in counts if k not in ("C", "H")):
            if elem in counts and counts[elem] > 0:
                parts.append(f"{elem}{counts[elem] if counts[elem] > 1 else ''}")
        # Count generic labels
        g_counts: Dict[str, int] = {}
        for g in generic_labels:
            g_counts[g] = g_counts.get(g, 0) + 1
        for g, c in g_counts.items():
            parts.append(f"({g}){c if c > 1 else ''}")
        formula = "".join(parts)
        mw = None
    else:
        formula = rdMolDescriptors.CalcMolFormula(mol)
        mw = round(float(Descriptors.MolWt(mol)), 2)

    canonical_smiles = Chem.MolToSmiles(mol, canonical=True)
    return {
        "canonical_smiles": canonical_smiles,
        "formula": formula,
        "molecular_weight": mw,
        "has_generic_atoms": has_generic,
        "has_radical": radical_count > 0,
        "radical_count": radical_count,
        "formal_charge": formal_charge,
    }


def render_molecule_svg(
    smiles: str,
    highlight_spec: Optional[HighlightSpec] = None,
    options: Optional[RenderOptions] = None,
) -> Tuple[str, Dict[str, object], List[Dict[str, str]], HighlightSpec]:
    """Render molecule as crisp SVG with RDKit highlights, position notes, and legend."""
    opts = options or RenderOptions()
    mol, spec = prepare_molecule(smiles, highlight_spec)
    meta = compute_mol_metadata(mol)

    draw_mol = Chem.Mol(mol)

    # Clear any old atomNote properties
    for atom in draw_mol.GetAtoms():
        if atom.HasProp("atomNote"):
            atom.ClearProp("atomNote")

    # Apply position/radical notes if requested
    if opts.show_position_labels:
        for idx, note in spec.atom_notes.items():
            if 0 <= idx < draw_mol.GetNumAtoms() and note:
                draw_mol.GetAtomWithIdx(idx).SetProp("atomNote", note)

    # Optionally expand explicit hydrogens (great for seeing where H was abstracted to form a radical!)
    if opts.show_explicit_h:
        draw_mol = Chem.AddHs(draw_mol)
        AllChem.Compute2DCoords(draw_mol)

    drawer = rdMolDraw2D.MolDraw2DSVG(opts.width, opts.height)
    dopts = drawer.drawOptions()
    dopts.addStereoAnnotation = True
    dopts.addAtomIndices = opts.show_atom_indices
    dopts.dummyIsotopeLabels = False
    dopts.annotationFontScale = 0.72
    dopts.bondLineWidth = 2.0
    dopts.highlightBondWidthMultiplier = 10
    dopts.fillHighlights = True
    dopts.padding = 0.14
    dopts.baseFontSize = 0.65

    if opts.dark_mode:
        rdMolDraw2D.SetDarkMode(dopts)
        dopts.setBackgroundColour((0.08, 0.10, 0.14, 1.0))
    else:
        dopts.setBackgroundColour((1.0, 1.0, 1.0, 1.0))

    highlight_atoms: List[int] = []
    highlight_atom_colors: Dict[int, Tuple[float, float, float, float]] = {}
    highlight_atom_radii: Dict[int, float] = {}
    highlight_bonds: List[int] = []
    highlight_bond_colors: Dict[int, Tuple[float, float, float, float]] = {}
    used_categories: List[str] = []

    if opts.show_highlights:
        num_atoms = draw_mol.GetNumAtoms()
        for idx, cat in spec.atom_highlights.items():
            if 0 <= idx < num_atoms and cat in HIGHLIGHT_PALETTE:
                rgba = HIGHLIGHT_PALETTE[cat]["rgba"]
                highlight_atoms.append(idx)
                highlight_atom_colors[idx] = rgba  # type: ignore[assignment]
                highlight_atom_radii[idx] = 0.42 if cat == "radical" else 0.34
                if cat not in used_categories:
                    used_categories.append(cat)

        # Also lightly highlight bonds connecting two atoms in the same highlight group (e.g., reference functional group)
        for bond in draw_mol.GetBonds():
            a1 = bond.GetBeginAtomIdx()
            a2 = bond.GetEndAtomIdx()
            bidx = bond.GetIdx()
            if bidx in spec.bond_highlights and spec.bond_highlights[bidx] in HIGHLIGHT_PALETTE:
                cat = spec.bond_highlights[bidx]
                highlight_bonds.append(bidx)
                highlight_bond_colors[bidx] = HIGHLIGHT_PALETTE[cat]["rgba"]  # type: ignore[assignment]
                if cat not in used_categories:
                    used_categories.append(cat)
            elif (
                a1 in spec.atom_highlights
                and a2 in spec.atom_highlights
                and spec.atom_highlights[a1] == spec.atom_highlights[a2]
                and spec.atom_highlights[a1] in ("reference", "substituent")
            ):
                cat = spec.atom_highlights[a1]
                highlight_bonds.append(bidx)
                highlight_bond_colors[bidx] = HIGHLIGHT_PALETTE[cat]["rgba"]  # type: ignore[assignment]

    drawer.DrawMolecule(
        draw_mol,
        highlightAtoms=highlight_atoms,
        highlightAtomColors=highlight_atom_colors,
        highlightBonds=highlight_bonds,
        highlightBondColors=highlight_bond_colors,
        highlightAtomRadii=highlight_atom_radii,
    )
    drawer.FinishDrawing()
    svg = drawer.GetDrawingText()

    legend = [
        {
            "category": cat,
            "color": str(HIGHLIGHT_PALETTE[cat]["hex"]),
            "label": str(HIGHLIGHT_PALETTE[cat]["label"]),
        }
        for cat in used_categories
    ]

    return svg, meta, legend, spec


def render_thumbnail_svg(
    smiles: str,
    dummy_labels: Optional[Dict[str, str]] = None,
    dark_mode: bool = False,
) -> str:
    spec = HighlightSpec(dummy_labels=dummy_labels or {})
    opts = RenderOptions(
        width=260,
        height=175,
        show_position_labels=True,
        show_highlights=True,
        dark_mode=dark_mode,
    )
    svg, _, _, _ = render_molecule_svg(smiles, spec, opts)
    return svg
