from __future__ import annotations

import asyncio
import io
import json
import os
import re
import uuid
from typing import Any, Dict, List, Optional, Tuple

import httpx
from pypdf import PdfReader
from rdkit import Chem

from .chem_knowledge import AROMATIC_SCAFFOLDS, CURATED_ENTRIES, SUBSTITUENTS
from .chem_parser import (
    normalize_query,
    try_curated,
    try_external_name_apis,
    try_substituted_aromatic,
)
from .models import ExtractedCard, HighlightSpec, PaperExtractResponse, RenderOptions
from .rdkit_renderer import render_molecule_svg

ROLE_LABELS = {
    "radical": "라디칼 / 중간체",
    "substrate": "기질 / 생성물",
    "reagent": "시약 / 개시제 / 촉매",
    "solvent": "용매",
}

ROLE_ORDER = {"radical": 0, "substrate": 1, "reagent": 2, "solvent": 3}

# Frequently occurring organic chemistry paper reagents, initiators, heterocycles, substrates, and solvents.
# case_sensitive=True is used for short abbreviations (TEMPO, AIBN, NBS, THF, etc.) to avoid false positives.
PAPER_COMPOUND_DICT: List[Dict[str, Any]] = [
    # --- Reagents / Radical Initiators / Catalysts ---
    {
        "name": "AIBN (Azobisisobutyronitrile)",
        "korean_name": "아조비스아이소부티로나이트릴 (라디칼 개시제)",
        "aliases": ["AIBN", "azobisisobutyronitrile"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CC(C)(C#N)N=NC(C)(C)C#N",
        "explanation": "가열 시 N2 가스를 방출하며 2-시아노프로필 라디칼을 생성하는 대표적인 열적 라디칼 개시제입니다.",
    },
    {
        "name": "TEMPO",
        "korean_name": "템포 (라디칼 포획제)",
        "aliases": ["TEMPO"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CC1(C)CCCC(C)(C)N1[O]",
        "explanation": "안정한 나이트록사이드 자유 라디칼로, 탄소 라디칼 중간체를 포획해 라디칼 메커니즘을 증명(TEMPO trapping)할 때 필수적으로 쓰입니다.",
    },
    {
        "name": "Bu3SnH (Tributyltin hydride)",
        "korean_name": "트라이부틸주석 하이드라이드",
        "aliases": ["Bu3SnH", "n-Bu3SnH", "tributyltin hydride", "TBTH"],
        "case_sensitive": False,
        "role": "reagent",
        "smiles": "CCCC[SnH](CCCC)CCCC",
        "explanation": "아릴/알킬 할라이드(C–Br, C–I)에서 할로겐을 떼어내 라디칼을 생성하고 H 원자를 공급하는 고전적 라디칼 매개체입니다.",
    },
    {
        "name": "TTMSS (Tris(trimethylsilyl)silane)",
        "korean_name": "트리스(트라이메틸실릴)실레인",
        "aliases": ["TTMSS", "(TMS)3SiH", "tris(trimethylsilyl)silane"],
        "case_sensitive": False,
        "role": "reagent",
        "smiles": "C[Si](C)(C)[SiH]([Si](C)(C)C)[Si](C)(C)C",
        "explanation": "독성이 있는 Bu3SnH를 대체하는 친환경 실레인계 라디칼 매개체(수소 공여체)입니다.",
    },
    {
        "name": "NBS (N-Bromosuccinimide)",
        "korean_name": "N-브로모석신이미드",
        "aliases": ["NBS", "N-bromosuccinimide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "O=C1CCC(=O)N1Br",
        "explanation": "알릴릭/벤질릭 라디칼 브롬화(Wohl–Ziegler 반응) 및 친전자성 브롬화 시약입니다.",
    },
    {
        "name": "NCS (N-Chlorosuccinimide)",
        "korean_name": "N-클로로석신이미드",
        "aliases": ["NCS", "N-chlorosuccinimide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "O=C1CCC(=O)N1Cl",
        "explanation": "선택적 염소화 시약으로 쓰이는 N-할로이미드입니다.",
    },
    {
        "name": "NIS (N-Iodosuccinimide)",
        "korean_name": "N-아이오도석신이미드",
        "aliases": ["NIS", "N-iodosuccinimide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "O=C1CCC(=O)N1I",
        "explanation": "아이오딘화 시약 및 라디칼 산화제로 활용됩니다.",
    },
    {
        "name": "BPO (Benzoyl peroxide)",
        "korean_name": "과산화벤조일",
        "aliases": ["BPO", "benzoyl peroxide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "O=C(OOC(=O)c1ccccc1)c1ccccc1",
        "explanation": "O–O 결합이 쉽게 균일 분해되어 벤조일옥시/페닐 라디칼을 만드는 라디칼 개시제입니다.",
    },
    {
        "name": "DTBP (Di-tert-butyl peroxide)",
        "korean_name": "다이-터트-부틸 퍼옥사이드",
        "aliases": ["DTBP", "di-tert-butyl peroxide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CC(C)(C)OOC(C)(C)C",
        "explanation": "가열 시 tert-부톡시 라디칼(tBuO•)을 생성해 C–H 결합에서 수소를 떼어내는 산화제/개시제입니다.",
    },
    {
        "name": "TBHP (tert-Butyl hydroperoxide)",
        "korean_name": "터트-부틸 하이드로퍼옥사이드",
        "aliases": ["TBHP", "tert-butyl hydroperoxide"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CC(C)(C)OO",
        "explanation": "라디칼 산화 및 에폭시화 반응에 자주 사용되는 과산화물 시약입니다.",
    },
    {
        "name": "BHT (Butylated hydroxytoluene)",
        "korean_name": "부틸화 하이드록시톨루엔 (라디칼 억제제)",
        "aliases": ["BHT"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "Cc1cc(C(C)(C)C)c(O)c(C(C)(C)C)c1",
        "explanation": "입체 장애가 큰 페놀계 라디칼 포획제(scavenger)로, 반응이 라디칼 경로인지 검증할 때 첨가합니다.",
    },
    {
        "name": "DBU",
        "korean_name": "1,8-다이아자바이사이클로[5.4.0]운데크-7-엔",
        "aliases": ["DBU"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "C1CCC2=NCCCN2CC1",
        "explanation": "친핵성이 낮은 강유기염기(non-nucleophilic base)입니다.",
    },
    {
        "name": "DMAP",
        "korean_name": "4-다이메틸아미노피리딘",
        "aliases": ["DMAP"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CN(C)c1ccncc1",
        "explanation": "아실화/에스터화 반응의 대표적인 친핵성 촉매입니다.",
    },
    {
        "name": "DIPEA (Hünig's base)",
        "korean_name": "다이아이소프로필에틸아민",
        "aliases": ["DIPEA", "i-Pr2NEt", "DIEA"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CCN(C(C)C)C(C)C",
        "explanation": "입체 장애가 큰 3차 아민 염기이자 광촉매 반응의 희생 전자 공여체입니다.",
    },
    {
        "name": "Triethylamine (Et3N)",
        "korean_name": "트라이에틸아민",
        "aliases": ["Et3N", "TEA", "triethylamine"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "CCN(CC)CC",
        "explanation": "유기합성에서 가장 흔한 3차 아민 염기 및 광촉매 전자 공여체입니다.",
    },
    {
        "name": "TFA (Trifluoroacetic acid)",
        "korean_name": "트라이플루오로아세트산",
        "aliases": ["TFA", "trifluoroacetic acid"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "O=C(O)C(F)(F)F",
        "explanation": "강산성 유기산으로 Boc 탈보호 및 산 촉매 반응에 쓰입니다.",
    },
    {
        "name": "Hantzsch ester",
        "korean_name": "한치 에스터 (수소/전자 공여체)",
        "aliases": ["Hantzsch ester", "HEH"],
        "case_sensitive": False,
        "role": "reagent",
        "smiles": "CCOC(=O)C1=C(C)NC(C)=C(C(=O)OCC)C1",
        "explanation": "NADH 모방체로, 가시광 광산화환원(photoredox) 반응에서 환원제 및 수소 원자 공여체(HAT)로 쓰입니다.",
    },
    {
        "name": "4CzIPN",
        "korean_name": "4CzIPN (유기 광촉매)",
        "aliases": ["4CzIPN"],
        "case_sensitive": True,
        "role": "reagent",
        "smiles": "N#Cc1c(N2c3ccccc3c3ccccc32)c(C#N)c(N2c3ccccc3c3ccccc32)c(N2c3ccccc3c3ccccc32)c1N1c2ccccc2c2ccccc21",
        "explanation": "금속 없이 가시광선으로 단일전자 이동(SET)을 유도하는 대표적인 유기 광산화환원 촉매입니다.",
    },
    # --- Common Substrates / Products / Heterocycles ---
    {
        "name": "Benzamide",
        "korean_name": "벤즈아마이드",
        "aliases": ["benzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "NC(=O)c1ccccc1",
        "explanation": "벤젠 고리에 1차 아마이드기(-CONH2)가 결합한 기본 모핵입니다.",
    },
    {
        "name": "N-Alkylbenzamide",
        "korean_name": "N-알킬벤즈아마이드",
        "aliases": ["N-alkylbenzamide", "N-alkylbenzamides", "N-alkyl benzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "c1ccccc1C(=O)NC[*:1]",
        "dummy_labels": {"1": "R"},
        "explanation": "아마이드 질소(N)에 알킬 사슬이 치환된 벤즈아마이드로, 질소 옆 α-C–H가 1,5-HAT의 표적이 됩니다.",
    },
    {
        "name": "N-Methylbenzamide",
        "korean_name": "N-메틸벤즈아마이드",
        "aliases": ["N-methylbenzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "CNC(=O)c1ccccc1",
        "explanation": "가장 간단한 N-알킬 벤즈아마이드 기질입니다.",
    },
    {
        "name": "N-Benzylbenzamide",
        "korean_name": "N-벤질벤즈아마이드",
        "aliases": ["N-benzylbenzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=C(NCc1ccccc1)c1ccccc1",
        "explanation": "질소 옆 α-위치가 벤질릭 탄소인 벤즈아마이드로 α-라디칼 생성이 매우 유리합니다.",
    },
    {
        "name": "N,N-Dimethylbenzamide",
        "korean_name": "N,N-다이메틸벤즈아마이드",
        "aliases": ["N,N-dimethylbenzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "CN(C)C(=O)c1ccccc1",
        "explanation": "아마이드 질소(N)에 메틸기 2개가 치환된 대표적인 3차 벤즈아마이드 기질입니다. 질소 옆 α-메틸 C–H가 HAT/산화 반응의 표적이 됩니다.",
    },
    {
        "name": "N,N-Diethylbenzamide",
        "korean_name": "N,N-다이에틸벤즈아마이드",
        "aliases": ["N,N-diethylbenzamide"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "CCN(CC)C(=O)c1ccccc1",
        "explanation": "아마이드 질소에 에틸기 2개가 결합한 3차 벤즈아마이드로, 2차 α-CH2에서 1,5-HAT를 통해 안정한 α-벤즈아미도일 라디칼을 형성합니다.",
    },
    {
        "name": "Isoindolinone (Phthalimidine)",
        "korean_name": "아이소인돌리논",
        "aliases": ["isoindolinone", "isoindolinones", "phthalimidine"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=C1NCc2ccccc12",
        "explanation": "벤젠 고리에 5원자 락탐(γ-lactam)이 융합된 헤테로고리로, ortho-할로벤즈아마이드 라디칼 고리화의 대표 생성물입니다.",
    },
    {
        "name": "Oxindole",
        "korean_name": "옥신돌",
        "aliases": ["oxindole", "oxindoles"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=C1Cc2ccccc2N1",
        "explanation": "아크릴아마이드/아닐라이드 라디칼 고리화로 합성되는 중요한 생리활성 락탐 골격입니다.",
    },
    {
        "name": "Phenanthridinone",
        "korean_name": "페난트리디논",
        "aliases": ["phenanthridinone", "phenanthridinones"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=c1[nH]c2ccccc2c2ccccc12",
        "explanation": "N-아릴 벤즈아마이드의 라디칼 방향족 고리화로 형성되는 3고리 락탐 골격입니다.",
    },
    {
        "name": "2-Pyrrolidone (γ-Lactam)",
        "korean_name": "감마-락탐 (2-피롤리돈)",
        "aliases": ["gamma-lactam", "γ-lactam", "2-pyrrolidone"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=C1CCCN1",
        "explanation": "5원자 고리형 아마이드(γ-락탐) 기본 골격입니다.",
    },
    {
        "name": "Indole",
        "korean_name": "인돌",
        "aliases": ["indole"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "c1ccc2[nH]ccc2c1",
        "explanation": "벤젠과 피롤이 융합된 대표적인 질소 헤테로고리입니다.",
    },
    {
        "name": "Quinoline",
        "korean_name": "퀴놀린",
        "aliases": ["quinoline"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "c1ccc2ncccc2c1",
        "explanation": "벤젠과 피리딘이 융합된 헤테로방향족 화합물입니다.",
    },
    {
        "name": "Pyridine",
        "korean_name": "피리딘",
        "aliases": ["pyridine"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "c1ccncc1",
        "explanation": "6원자 질소 방향족 고리이자 염기/리간드로 널리 쓰입니다.",
    },
    {
        "name": "Styrene",
        "korean_name": "스타이렌",
        "aliases": ["styrene", "styrenes"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "C=Cc1ccccc1",
        "explanation": "라디칼 첨가 시 안정한 벤질 라디칼 중간체를 형성하는 대표적인 알켄 기질입니다.",
    },
    {
        "name": "Acrylonitrile",
        "korean_name": "아크릴로나이트릴",
        "aliases": ["acrylonitrile"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "C=CC#N",
        "explanation": "친핵성 라디칼(예: α-아미노/α-벤즈아미도일 라디칼)이 매우 빠르게 첨가되는 전자 부족 알켄(Giese 수용체)입니다.",
    },
    {
        "name": "Methyl acrylate",
        "korean_name": "메틸 아크릴레이트",
        "aliases": ["methyl acrylate"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "C=CC(=O)OC",
        "explanation": "대표적인 마이클/Giese 라디칼 수용체 알켄입니다.",
    },
    {
        "name": "Benzoic acid",
        "korean_name": "벤조산",
        "aliases": ["benzoic acid"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=C(O)c1ccccc1",
        "explanation": "방향족 카복실산 기본 골격입니다.",
    },
    {
        "name": "Benzaldehyde",
        "korean_name": "벤즈알데하이드",
        "aliases": ["benzaldehyde"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "O=Cc1ccccc1",
        "explanation": "방향족 알데하이드로, HAT를 통해 벤조일 라디칼의 전구체가 됩니다.",
    },
    {
        "name": "Aniline",
        "korean_name": "아닐린",
        "aliases": ["aniline"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "Nc1ccccc1",
        "explanation": "벤젠에 아미노기(-NH2)가 붙은 방향족 아민입니다.",
    },
    {
        "name": "Phenol",
        "korean_name": "페놀",
        "aliases": ["phenol"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "Oc1ccccc1",
        "explanation": "벤젠 고리에 하이드록시기(-OH)가 직접 결합한 화합물입니다.",
    },
    {
        "name": "Acetophenone",
        "korean_name": "아세토페논",
        "aliases": ["acetophenone"],
        "case_sensitive": False,
        "role": "substrate",
        "smiles": "CC(=O)c1ccccc1",
        "explanation": "가장 간단한 방향족 메틸 케톤입니다.",
    },
    # --- Common Solvents ---
    {
        "name": "DMF (N,N-Dimethylformamide)",
        "korean_name": "다이메틸폼아마이드 (용매)",
        "aliases": ["DMF", "N,N-dimethylformamide"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "CN(C)C=O",
        "explanation": "극성 비양성자성 용매입니다.",
    },
    {
        "name": "DMSO (Dimethyl sulfoxide)",
        "korean_name": "다이메틸 설폭사이드 (용매)",
        "aliases": ["DMSO", "dimethyl sulfoxide"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "CS(=O)C",
        "explanation": "고비점 극성 비양성자성 용매입니다.",
    },
    {
        "name": "MeCN (Acetonitrile)",
        "korean_name": "아세토나이트릴 (용매)",
        "aliases": ["MeCN", "CH3CN", "acetonitrile"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "CC#N",
        "explanation": "광산화환원(photoredox) 및 전기화학 반응에서 가장 널리 쓰이는 극성 용매입니다.",
    },
    {
        "name": "THF (Tetrahydrofuran)",
        "korean_name": "테트라하이드로퓨란 (용매)",
        "aliases": ["THF", "tetrahydrofuran"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "C1CCOC1",
        "explanation": "고리형 에터 용매입니다. 산소 옆 α-C–H가 약해 라디칼 HAT 반응에 참여하기도 합니다.",
    },
    {
        "name": "DCM (Dichloromethane)",
        "korean_name": "다이클로로메테인 (용매)",
        "aliases": ["DCM", "CH2Cl2", "dichloromethane"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "ClCCl",
        "explanation": "저비점 비극성/중간극성 할로겐 용매입니다.",
    },
    {
        "name": "Toluene",
        "korean_name": "톨루엔 (용매)",
        "aliases": ["toluene", "PhMe"],
        "case_sensitive": False,
        "role": "solvent",
        "smiles": "Cc1ccccc1",
        "explanation": "고온 라디칼 반응(예: AIBN/Bu3SnH 환류)에 자주 쓰이는 방향족 탄화수소 용매입니다.",
    },
    {
        "name": "Benzene",
        "korean_name": "벤젠 (용매)",
        "aliases": ["benzene"],
        "case_sensitive": False,
        "role": "solvent",
        "smiles": "c1ccccc1",
        "explanation": "C–H 결합이 매우 강해 라디칼 HAT 부반응이 적은 고전적 라디칼 반응 용매입니다.",
    },
    {
        "name": "1,4-Dioxane",
        "korean_name": "1,4-다이옥세인 (용매)",
        "aliases": ["1,4-dioxane", "dioxane"],
        "case_sensitive": False,
        "role": "solvent",
        "smiles": "C1COCCO1",
        "explanation": "물과 섞이는 고비점 고리형 에터 용매입니다.",
    },
    {
        "name": "DCE (1,2-Dichloroethane)",
        "korean_name": "1,2-다이클로로에테인 (용매)",
        "aliases": ["DCE", "1,2-dichloroethane"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "ClCCCl",
        "explanation": "DCM보다 끓는점이 높아 가열 반응에 많이 쓰이는 용매입니다.",
    },
    {
        "name": "HFIP",
        "korean_name": "헥사플루오로아이소프로판올 (용매)",
        "aliases": ["HFIP", "hexafluoroisopropanol"],
        "case_sensitive": True,
        "role": "solvent",
        "smiles": "OC(C(F)(F)F)C(F)(F)F",
        "explanation": "강한 수소결합 공여 능력으로 양이온/라디칼 중간체를 안정화하는 특수 불소 알코올 용매입니다.",
    },
]

SAMPLE_PAPER_TEXT = """Title: Radical Translocation via 1,5-Hydrogen Atom Transfer of ortho-Halobenzamides: Generation and Trapping of α-Benzamidoyl Radicals

Abstract:
Radical translocation from sp2 aryl radicals to sp3 carbon centers provides a powerful strategy for remote C(sp3)–H functionalization without harsh bases. Herein, we report a practical generation of α-benzamidoyl radicals from readily available N-alkyl ortho-halobenzamide derivatives such as 2-bromo-N,N-dimethylbenzamide (10a) and 2-iodobenzamide (10b). Treatment of ortho-halobenzamide (10a) with Bu3SnH (or TTMSS) and AIBN in refluxing toluene or benzene initiates C–X homolysis to furnish an intermediate ortho-aryl radical of benzamide (11a). Subsequent intramolecular 1,5-hydrogen atom transfer (1,5-HAT) selectively abstracts the α-C–H adjacent to the amide nitrogen, delivering the nucleophilic α-benzamidoyl radical (11b).

Mechanistic Discussion & Scope:
Unlike nitrogen-centered benzamidyl radicals or acyl-type benzoyl radicals, the carbon-centered α-benzamidoyl radical (11b) exhibits strong nucleophilic reactivity toward electron-deficient alkenes such as acrylonitrile and methyl acrylate (Giese-type addition), or undergoes intramolecular cyclization to furnish isoindolinone and gamma-lactam derivatives. Control experiments in the presence of TEMPO or BHT completely suppressed product formation, confirming a free-radical pathway. Notably, positional isomers such as meta-halobenzamide and para-halobenzamide failed to undergo 1,5-HAT due to geometric constraints. Under photoredox conditions using 4CzIPN and DIPEA in MeCN (or DMF), analogous α-amino radicals and α-carbonyl radicals can also be generated cleanly, while competing benzylic stabilization is observed with N-benzylbenzamide substrates.

Experimental Section (Selected Synthesized Compounds):
2-bromo-N,N-dimethylbenzamide (10a). Prepared from 2-bromobenzoyl chloride and dimethylamine (92% yield).
2-methylisoindolin-1-one (12a). Isolated as a white solid in 85% yield via radical cyclization of 10a.
2-benzylisoindolin-1-one (12b). Isolated in 78% yield from N-benzyl-2-bromobenzamide (10c).
"""


def extract_text_from_pdf(pdf_bytes: bytes) -> Tuple[str, int]:
    """Extract and clean text from PDF bytes using pypdf."""
    reader = PdfReader(io.BytesIO(pdf_bytes))
    pages_text: List[str] = []
    for page in reader.pages:
        txt = page.extract_text() or ""
        pages_text.append(txt)
    full_text = "\n\n".join(pages_text)
    return clean_paper_text(full_text), len(reader.pages)


def clean_paper_text(text: str) -> str:
    # Normalize unicode dashes/hyphens
    s = text.replace("\u2010", "-").replace("\u2011", "-").replace("\u2012", "-").replace("\u2013", "-").replace("\u2212", "-")
    # Rejoin hyphenated line breaks inside chemical words (e.g. "ortho-halo-\nbenzamide")
    s = re.sub(r"([A-Za-z0-9αβγ])-\s*\n\s*([A-Za-z])", r"\1-\2", s)
    # Collapse excessive whitespace while keeping sentence breaks
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def find_context_snippet(text: str, pattern: re.Pattern[str]) -> Tuple[int, str]:
    matches = list(pattern.finditer(text))
    if not matches:
        return 0, ""
    first = matches[0]
    start = first.start()
    end = first.end()

    # Expand to surrounding sentence boundary
    left_bound = max(text.rfind(".", 0, start), text.rfind("\n", 0, start))
    left = left_bound + 1 if left_bound != -1 else max(0, start - 90)
    right_candidates = [idx for idx in (text.find(".", end), text.find("\n", end)) if idx != -1]
    right = min(right_candidates) + 1 if right_candidates else min(len(text), end + 110)

    snippet = text[left:right].strip()
    snippet = re.sub(r"\s+", " ", snippet)
    if len(snippet) > 190:
        rel_start = max(0, start - left - 60)
        snippet = ("…" if rel_start > 0 else "") + snippet[rel_start : rel_start + 185].strip() + "…"
    return len(matches), snippet


def _infer_curated_role(entry: Dict[str, Any]) -> str:
    cat = entry.get("category", "")
    name = entry.get("display_name", "").lower()
    if any(k in cat for k in ("라디칼", "양이온", "음이온", "중간체")) or "radical" in name or "cation" in name or "enolate" in name:
        return "radical"
    return "substrate"


_INVALID_LABEL_RE = re.compile(
    r"^(?:1H|2H|13C|15N|19F|31P|2D|3D|1e|2e|1s|2s|2p|3p|3d|4f|"
    r"\d+(?:mg|mL|ml|uL|ul|kg|hr|min|sec|eq|equiv|mol|mmol|umol|nm|mm|cm|kV|eV|Hz|MHz|GHz|bar|atm|wt|vol|M|N|K|C))$"
)

_STOP_PRECEDING_WORDS = {
    "of", "from", "with", "to", "in", "by", "as", "and", "or", "the", "a", "an",
    "for", "using", "via", "into", "afforded", "gave", "yielded", "furnished",
    "provided", "produced", "generated", "formed", "delivered", "isolated",
    "prepared", "synthesized", "synthesis", "preparation", "compound", "product",
    "substrate", "intermediate", "derivative", "derivatives", "such",
    "namely", "example", "examples", "including", "obtained", "converted",
    "nucleophilic", "electrophilic", "corresponding", "desired", "target",
    "substituted", "unsubstituted", "various", "novel", "key", "major", "minor",
    "free", "cyclic", "acyclic", "aromatic", "aliphatic", "primary", "secondary", "tertiary",
}


def _is_valid_compound_label(lbl: str) -> bool:
    s = lbl.strip()
    if not s or len(s) > 6:
        return False
    if _INVALID_LABEL_RE.match(s):
        return False
    return bool(re.match(r"^(?:\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})$", s))


def _clean_extracted_chem_phrase(raw: str) -> str:
    s = raw.strip(" \t\r\n.,;:()[]{}\"'")
    if not s:
        return ""
    tokens = s.split()
    kept: List[str] = []
    for tok in reversed(tokens):
        low = tok.lower().strip(".,;:")
        if low in _STOP_PRECEDING_WORDS:
            break
        kept.append(tok)
        if len(kept) >= 5:
            break
    candidate = " ".join(reversed(kept)).strip(" \t\r\n.,;:()[]{}\"'")
    if len(candidate) < 5 or not re.search(r"[a-zA-Z]{4,}", candidate):
        return ""
    chem_hint = re.search(
        r"(?:amide|one|ol|al|ane|ene|yne|ate|ite|ide|ine|acid|ester|ketone|ether|radical|"
        r"benzene|phenyl|benzyl|benzoyl|indole|indolin|pyridine|pyrrole|furan|thiophene|"
        r"quinoline|lactam|lactone|nitrile|silane|borane|urea|oxime|hydraz|azo|nitro|"
        r"chloro|bromo|iodo|fluoro|halo|methyl|ethyl|propyl|butyl|methoxy|ethoxy|amino|hydroxy|"
        r"\d+-|N-|N,N-|o-|m-|p-|ortho-|meta-|para-|alpha-|beta-|α-|β-)",
        candidate,
        flags=re.IGNORECASE,
    )
    if not chem_hint:
        return ""
    return candidate


def _extract_numbered_compounds(text: str) -> List[Tuple[str, str, str]]:
    found: List[Tuple[str, str, str]] = []
    seen_labels: set[str] = set()

    paren_re = re.compile(r"\((\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})\)")
    for m in paren_re.finditer(text):
        label = m.group(1)
        if not _is_valid_compound_label(label) or label in seen_labels:
            continue
        win_start = max(0, m.start() - 110)
        before = text[win_start : m.start()]
        parts = re.split(r"(?:\n|\.\s+|;\s+|:\s+|,\s+)", before)
        chunk = parts[-1] if parts else before
        name = _clean_extracted_chem_phrase(chunk)
        if name:
            seen_labels.add(label)
            _, snip = find_context_snippet(text, re.compile(rf"\({re.escape(label)}\)"))
            found.append((label, name, snip))

    colon_re = re.compile(
        r"(?:^|\n|\.\s+)(?:Compound\s+)?(\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})\s*:\s*([^\n.;]{5,90})",
        flags=re.IGNORECASE,
    )
    for m in colon_re.finditer(text):
        label = m.group(1)
        if not _is_valid_compound_label(label) or label in seen_labels:
            continue
        name = _clean_extracted_chem_phrase(m.group(2))
        if name:
            seen_labels.add(label)
            _, snip = find_context_snippet(text, re.compile(rf"\b{re.escape(label)}\s*:"))
            found.append((label, name, snip))

    return found


def _find_adjacent_label(text: str, matched_phrase: str) -> Optional[str]:
    if not matched_phrase:
        return None
    pat = re.compile(
        rf"{re.escape(matched_phrase)}s?\s*(?:\(\s*(\d{{1,3}}[a-z]{{1,2}}'?|S\d{{1,3}}[a-z]{{0,2}})\s*\)|\s+(\d{{1,3}}[a-z]{{1,2}}'?))(?![A-Za-z0-9])",
        flags=re.IGNORECASE,
    )
    m = pat.search(text)
    if m:
        lbl = m.group(1) or m.group(2)
        if lbl and _is_valid_compound_label(lbl):
            return lbl
    return None


def _extract_iupac_candidates(text: str) -> List[str]:
    """Regex sweep for systematic IUPAC-like organic compound names (including N,N-, N,O-, 2,6-, etc.)."""
    suffixes = (
        "benzamide|benzamides|benzoic acid|benzaldehyde|aniline|phenol|toluene|anisole|"
        "acetophenone|styrene|benzonitrile|nitrobenzene|acetanilide|benzene|"
        "pyridine|indole|quinoline|isoquinoline|pyrrole|furan|thiophene|carbazole|"
        "oxindole|isoindolinone|phenanthridinone|lactam|lactone|ketone|ester|amide|"
        "aldehyde|amine|alcohol|bromide|chloride|iodide|fluoride|nitrile|silane|borane|"
        "acrylate|alkene|alkyne|epoxide|cyclohexanone|cyclopentanone|formamide|acetamide|"
        "urea|hydroxylamine|radical"
    )
    locant = (
        r"(?:[0-9]+'?|N'?|O'?|S'?|C'?|[RSEZ]|o|m|p|ortho|meta|para|"
        r"tert|sec|iso|cis|trans|alpha|beta|gamma|delta|α|β|γ|δ)"
    )
    prefix_unit = rf"\(?{locant}(?:,{locant})*\)?-"
    pattern = re.compile(
        rf"(?<![A-Za-z0-9,\-'])(?:{prefix_unit})+[a-zA-Z0-9,\-'\(\)]{{2,45}}(?:{suffixes})(?![A-Za-z0-9])",
        flags=re.IGNORECASE,
    )
    seen: Dict[str, str] = {}
    for m in pattern.finditer(text):
        raw = m.group(0).strip(".,;:()[]{}")
        # Strip plural trailing 's' for lookup (e.g., "2-bromobenzamides" -> "2-bromobenzamide")
        cleaned = (
            raw[:-1]
            if raw.lower().endswith(
                ("amides", "radicals", "ketones", "esters", "anilines", "phenols", "styrenes", "indoles", "lactams")
            )
            else raw
        )
        key = cleaned.lower()
        if key not in seen and len(cleaned) >= 6:
            seen[key] = cleaned
    return list(seen.values())


async def _extract_with_ai(
    text: str,
    provider: Optional[str],
    api_key: Optional[str],
) -> List[Dict[str, Any]]:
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
        return []

    excerpt = text[:16000]
    prompt = (
        "You are an expert organic chemistry paper analyzer. Extract up to 16 key chemical structures mentioned "
        "in the following organic chemistry paper text (focus on synthesized numbered compounds like 10a, 12a, "
        "reactive intermediates/radicals, substrates, products, and key reagents/catalysts; skip trivial inorganic salts unless organic). "
        "Return ONLY valid JSON: "
        '{"compounds": [{"compound_label": str or null (e.g. "10a", "12a"), "name": str, "korean_name": str, "matched_text": str, '
        '"role": "radical"|"substrate"|"reagent"|"solvent", "smiles": str, '
        '"dummy_labels": {"1": "X" or "R"}, "explanation": str (Korean, 1-2 sentences explaining its role in THIS paper)}]}. '
        "SMILES MUST be valid RDKit SMILES. Use [CH], [CH2], [NH], [O], [c] for radical centers and [*:1], [*:2] with dummy_labels for generic X/R/Ar groups.\n\n"
        f"Paper text:\n{excerpt}"
    )

    raw_text: Optional[str] = None
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            if resolved_provider == "gemini":
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"gemini-2.5-flash:generateContent?key={resolved_key}"
                )
                payload = {
                    "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1},
                }
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    raw_text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
            elif resolved_provider == "openai":
                url = "https://api.openai.com/v1/chat/completions"
                payload = {
                    "model": "gpt-4o-mini",
                    "temperature": 0.1,
                    "response_format": {"type": "json_object"},
                    "messages": [{"role": "user", "content": prompt}],
                }
                resp = await client.post(
                    url,
                    headers={"Authorization": f"Bearer {resolved_key}"},
                    json=payload,
                )
                if resp.status_code == 200:
                    raw_text = resp.json()["choices"][0]["message"]["content"]
    except Exception:
        return []

    if not raw_text:
        return []

    try:
        data = json.loads(raw_text)
        items = data.get("compounds", [])
        return items if isinstance(items, list) else []
    except Exception:
        return []


async def extract_structures_from_paper(
    *,
    text: str,
    filename: str = "붙여넣은 논문 텍스트",
    page_count: int = 1,
    dark_mode: bool = False,
    include_solvents: bool = True,
    use_ai: bool = False,
    ai_provider: Optional[str] = None,
    ai_api_key: Optional[str] = None,
) -> PaperExtractResponse:
    cleaned_text = clean_paper_text(text)
    if not cleaned_text or len(cleaned_text) < 10:
        raise ValueError("분석할 논문 텍스트가 비어 있거나 너무 짧습니다. (스캔된 이미지 PDF인 경우 텍스트 추출이 되지 않을 수 있습니다.)")

    norm_text = normalize_query(cleaned_text)
    render_opts = RenderOptions(
        width=340,
        height=215,
        show_position_labels=True,
        show_highlights=True,
        dark_mode=dark_mode,
    )

    cards_by_key: Dict[str, ExtractedCard] = {}
    matched_lower_terms: set[str] = set()
    used_ai = False

    def add_card_if_new(card: ExtractedCard) -> None:
        dummy_sig = ",".join(f"{k}:{v}" for k, v in sorted(card.highlight_spec.dummy_labels.items()))
        dedup_key = f"{card.canonical_smiles}|{dummy_sig}"
        if dedup_key not in cards_by_key:
            cards_by_key[dedup_key] = card
        else:
            existing = cards_by_key[dedup_key]
            existing.mentions = max(existing.mentions, card.mentions)
            if card.compound_label and not existing.compound_label:
                existing.compound_label = card.compound_label
            elif card.compound_label and existing.compound_label and card.compound_label not in existing.compound_label.split(", "):
                existing.compound_label = f"{existing.compound_label}, {card.compound_label}"

    # 0. Numbered compounds in Experimental/SI/body text: e.g. "2-methylisoindolin-1-one (12a)", "2-bromo-N,N-dimethylbenzamide (10a)"
    numbered_pairs = _extract_numbered_compounds(norm_text)
    unresolved: List[str] = []

    if numbered_pairs:
        async def _resolve_numbered(pair: Tuple[str, str, str]) -> Tuple[str, str, str, Optional[Any]]:
            lbl, name, snip = pair
            res = try_curated(name, render_opts) or try_substituted_aromatic(name, render_opts)
            if res is None:
                low_name = name.lower()
                for d_item in PAPER_COMPOUND_DICT:
                    if any(a.lower() == low_name for a in d_item["aliases"]):
                        spec = HighlightSpec(dummy_labels=dict(d_item.get("dummy_labels", {})))
                        try:
                            svg, meta, legend, final_spec = render_molecule_svg(d_item["smiles"], spec, render_opts)
                            return (lbl, name, snip, {"dict_item": d_item, "svg": svg, "meta": meta, "legend": legend, "spec": final_spec})
                        except Exception:
                            break
                try:
                    res = await try_external_name_apis(name, render_opts)
                except Exception:
                    res = None
            return lbl, name, snip, res

        num_results = await asyncio.gather(*(_resolve_numbered(p) for p in numbered_pairs[:25]))
        for lbl, name, snip, res in num_results:
            matched_lower_terms.add(name.lower())
            lbl_cnt, _ = find_context_snippet(norm_text, re.compile(rf"(?<![A-Za-z0-9]){re.escape(lbl)}(?![A-Za-z0-9])"))
            if isinstance(res, dict) and "dict_item" in res:
                d_item = res["dict_item"]
                role = d_item["role"]
                add_card_if_new(
                    ExtractedCard(
                        id=str(uuid.uuid4())[:8],
                        compound_label=lbl,
                        name=d_item["name"],
                        korean_name=d_item.get("korean_name"),
                        matched_text=f"{name} ({lbl})",
                        query=d_item["aliases"][0],
                        role=role,
                        role_label=ROLE_LABELS[role],
                        category=f"논문 번호 화합물 ({lbl})",
                        source="논문 번호-구조 자동 매칭",
                        smiles=d_item["smiles"],
                        canonical_smiles=str(res["meta"]["canonical_smiles"]),
                        formula=str(res["meta"]["formula"]),
                        has_radical=bool(res["meta"]["has_radical"]),
                        has_generic_atoms=bool(res["meta"]["has_generic_atoms"]),
                        mentions=max(lbl_cnt, 1),
                        context_snippet=snip,
                        explanation=d_item["explanation"],
                        svg=res["svg"],
                        legend=res["legend"],
                        highlight_spec=res["spec"],
                    )
                )
            elif res is not None:
                role = "radical" if res.has_radical or "radical" in name.lower() else "substrate"
                add_card_if_new(
                    ExtractedCard(
                        id=str(uuid.uuid4())[:8],
                        compound_label=lbl,
                        name=res.display_name,
                        korean_name=res.korean_name,
                        matched_text=f"{name} ({lbl})",
                        query=name,
                        role=role,  # type: ignore[arg-type]
                        role_label=ROLE_LABELS[role],
                        category=f"논문 번호 화합물 ({lbl})",
                        source=f"논문 번호 매칭 + {res.source}",
                        smiles=res.smiles,
                        canonical_smiles=res.canonical_smiles,
                        formula=res.formula,
                        has_radical=res.has_radical,
                        has_generic_atoms=res.has_generic_atoms,
                        mentions=max(lbl_cnt, 1),
                        context_snippet=snip,
                        explanation=res.explanation,
                        svg=res.svg,
                        legend=res.legend,
                        highlight_spec=res.highlight_spec,
                    )
                )
            else:
                unresolved.append(f"{lbl}: {name}")

    # 1. Curated organic chemistry radicals, intermediates & Markush structures
    for entry in CURATED_ENTRIES:
        best_count = 0
        best_snippet = ""
        best_alias = ""
        for alias in entry["aliases"]:
            a_norm = normalize_query(alias)
            # Match singular or plural (e.g., "alpha-benzamidoyl radicals")
            pat = re.compile(rf"(?<![A-Za-z0-9]){re.escape(a_norm)}s?(?![A-Za-z0-9])", flags=re.IGNORECASE)
            cnt, snip = find_context_snippet(norm_text, pat)
            if cnt > best_count:
                best_count = cnt
                best_snippet = snip
                best_alias = alias
        if best_count > 0:
            matched_lower_terms.add(best_alias.lower())
            res = try_curated(entry["aliases"][0], render_opts)
            if res:
                role = _infer_curated_role(entry)
                add_card_if_new(
                    ExtractedCard(
                        id=str(uuid.uuid4())[:8],
                        compound_label=_find_adjacent_label(norm_text, best_alias),
                        name=res.display_name,
                        korean_name=res.korean_name,
                        matched_text=best_alias,
                        query=entry["aliases"][0],
                        role=role,  # type: ignore[arg-type]
                        role_label=ROLE_LABELS[role],
                        category=res.category,
                        source=res.source,
                        smiles=res.smiles,
                        canonical_smiles=res.canonical_smiles,
                        formula=res.formula,
                        has_radical=res.has_radical,
                        has_generic_atoms=res.has_generic_atoms,
                        mentions=best_count,
                        context_snippet=best_snippet,
                        explanation=res.explanation,
                        svg=res.svg,
                        legend=res.legend,
                        highlight_spec=res.highlight_spec,
                    )
                )

    # 2. Rule-based substituted aromatics mentioned in the paper (e.g. meta-halobenzamide, 2-bromobenzamide, p-nitroaniline)
    scaffold_alt = "|".join(re.escape(k) for k in sorted(AROMATIC_SCAFFOLDS.keys(), key=len, reverse=True))
    sub_alt = "|".join(re.escape(k) for k in sorted(SUBSTITUENTS.keys(), key=len, reverse=True))
    arom_pat = re.compile(
        rf"(?<![A-Za-z0-9])((?:ortho|meta|para|o|m|p|2|3|4)[\s\-]+(?:{sub_alt})[\s\-]*(?:{scaffold_alt}))s?(?![A-Za-z0-9])",
        flags=re.IGNORECASE,
    )
    seen_arom: set[str] = set()
    for m in arom_pat.finditer(norm_text):
        phrase = re.sub(r"\s+", " ", m.group(1)).strip()
        key = phrase.lower()
        if key in seen_arom or key in matched_lower_terms:
            continue
        seen_arom.add(key)
        res = try_substituted_aromatic(phrase, render_opts)
        if res:
            cnt, snip = find_context_snippet(norm_text, re.compile(re.escape(phrase), flags=re.IGNORECASE))
            matched_lower_terms.add(key)
            add_card_if_new(
                ExtractedCard(
                    id=str(uuid.uuid4())[:8],
                    compound_label=_find_adjacent_label(norm_text, phrase),
                    name=res.display_name,
                    korean_name=res.korean_name,
                    matched_text=phrase,
                    query=phrase,
                    role="substrate",
                    role_label=ROLE_LABELS["substrate"],
                    category=res.category,
                    source=res.source,
                    smiles=res.smiles,
                    canonical_smiles=res.canonical_smiles,
                    formula=res.formula,
                    has_radical=res.has_radical,
                    has_generic_atoms=res.has_generic_atoms,
                    mentions=max(cnt, 1),
                    context_snippet=snip,
                    explanation=res.explanation,
                    svg=res.svg,
                    legend=res.legend,
                    highlight_spec=res.highlight_spec,
                )
            )

    # 3. Common organic paper reagents, catalysts, substrates, heterocycles, and solvents
    for item in PAPER_COMPOUND_DICT:
        if item["role"] == "solvent" and not include_solvents:
            continue
        flags = 0 if item.get("case_sensitive") else re.IGNORECASE
        total_cnt = 0
        first_snip = ""
        first_match = ""
        for alias in item["aliases"]:
            pat = re.compile(rf"(?<![A-Za-z0-9]){re.escape(alias)}(?![A-Za-z0-9])", flags=flags)
            cnt, snip = find_context_snippet(cleaned_text, pat)
            if cnt > 0:
                total_cnt += cnt
                if not first_snip:
                    first_snip = snip
                    first_match = alias
        if total_cnt > 0:
            matched_lower_terms.add(first_match.lower())
            spec = HighlightSpec(dummy_labels=dict(item.get("dummy_labels", {})))
            try:
                svg, meta, legend, final_spec = render_molecule_svg(item["smiles"], spec, render_opts)
                role = item["role"]
                add_card_if_new(
                    ExtractedCard(
                        id=str(uuid.uuid4())[:8],
                        compound_label=_find_adjacent_label(cleaned_text, first_match),
                        name=item["name"],
                        korean_name=item.get("korean_name"),
                        matched_text=first_match,
                        query=item["aliases"][0],
                        role=role,
                        role_label=ROLE_LABELS[role],
                        category=ROLE_LABELS[role],
                        source="논문 시약/골격 사전",
                        smiles=item["smiles"],
                        canonical_smiles=str(meta["canonical_smiles"]),
                        formula=str(meta["formula"]),
                        has_radical=bool(meta["has_radical"]),
                        has_generic_atoms=bool(meta["has_generic_atoms"]),
                        mentions=total_cnt,
                        context_snippet=first_snip,
                        explanation=item["explanation"],
                        svg=svg,
                        legend=legend,
                        highlight_spec=final_spec,
                    )
                )
            except Exception:
                continue

    # 4. Systematic IUPAC candidates -> parallel OPSIN/PubChem resolution (capped at 20 for responsiveness)
    iupac_candidates = [
        cand for cand in _extract_iupac_candidates(norm_text) if cand.lower() not in matched_lower_terms
    ][:20]

    if iupac_candidates:
        async def _lookup_candidate(cand: str) -> Tuple[str, Optional[Any]]:
            try:
                res = await try_external_name_apis(cand, render_opts)
                return cand, res
            except Exception:
                return cand, None

        results = await asyncio.gather(*(_lookup_candidate(c) for c in iupac_candidates))
        for cand, res in results:
            if res is not None:
                cnt, snip = find_context_snippet(norm_text, re.compile(re.escape(cand), flags=re.IGNORECASE))
                role = "radical" if res.has_radical or "radical" in cand.lower() else "substrate"
                add_card_if_new(
                    ExtractedCard(
                        id=str(uuid.uuid4())[:8],
                        compound_label=_find_adjacent_label(norm_text, cand),
                        name=res.display_name,
                        korean_name=res.korean_name,
                        matched_text=cand,
                        query=cand,
                        role=role,  # type: ignore[arg-type]
                        role_label=ROLE_LABELS[role],
                        category=res.category,
                        source=res.source,
                        smiles=res.smiles,
                        canonical_smiles=res.canonical_smiles,
                        formula=res.formula,
                        has_radical=res.has_radical,
                        has_generic_atoms=res.has_generic_atoms,
                        mentions=max(cnt, 1),
                        context_snippet=snip,
                        explanation=res.explanation,
                        svg=res.svg,
                        legend=res.legend,
                        highlight_spec=res.highlight_spec,
                    )
                )
            else:
                unresolved.append(cand)

    # 5. Optional AI extraction (extracts novel paper-specific substrates/products/intermediates & RDKit-validates them)
    if use_ai:
        ai_items = await _extract_with_ai(cleaned_text, ai_provider, ai_api_key)
        if ai_items:
            used_ai = True
            for item in ai_items:
                smi = item.get("smiles", "")
                if not smi or Chem.MolFromSmiles(smi) is None:
                    continue
                role = item.get("role", "substrate")
                if role not in ROLE_LABELS:
                    role = "substrate"
                if role == "solvent" and not include_solvents:
                    continue
                spec = HighlightSpec(dummy_labels=item.get("dummy_labels", {}) or {})
                try:
                    svg, meta, legend, final_spec = render_molecule_svg(smi, spec, render_opts)
                    matched = item.get("matched_text") or item.get("name", "")
                    cnt, snip = (
                        find_context_snippet(cleaned_text, re.compile(re.escape(matched), flags=re.IGNORECASE))
                        if matched
                        else (1, "")
                    )
                    add_card_if_new(
                        ExtractedCard(
                            id=str(uuid.uuid4())[:8],
                            compound_label=item.get("compound_label") or None,
                            name=item.get("name", matched),
                            korean_name=item.get("korean_name"),
                            matched_text=matched,
                            query=smi,
                            role=role,  # type: ignore[arg-type]
                            role_label=ROLE_LABELS[role],
                            category=f"AI 추출 ({ROLE_LABELS[role]})",
                            source="AI 논문 추출 + RDKit 검증",
                            smiles=smi,
                            canonical_smiles=str(meta["canonical_smiles"]),
                            formula=str(meta["formula"]),
                            has_radical=bool(meta["has_radical"]),
                            has_generic_atoms=bool(meta["has_generic_atoms"]),
                            mentions=max(cnt, 1),
                            context_snippet=snip,
                            explanation=item.get("explanation", ""),
                            svg=svg,
                            legend=legend,
                            highlight_spec=final_spec,
                        )
                    )
                except Exception:
                    continue

    cards = sorted(
        cards_by_key.values(),
        key=lambda c: (0 if c.compound_label else 1, ROLE_ORDER.get(c.role, 9), -c.mentions, c.name.lower()),
    )

    num_cnt = sum(1 for c in cards if c.compound_label)
    rad_cnt = sum(1 for c in cards if c.role == "radical")
    sub_cnt = sum(1 for c in cards if c.role == "substrate")
    reag_cnt = sum(1 for c in cards if c.role == "reagent")
    solv_cnt = sum(1 for c in cards if c.role == "solvent")
    summary = (
        f"총 {len(cards)}개 구조 추출 "
        f"(번호 화합물 {num_cnt} · 라디칼/중간체 {rad_cnt} · 기질/생성물 {sub_cnt} · 시약/촉매 {reag_cnt} · 용매 {solv_cnt})"
    )

    return PaperExtractResponse(
        filename=filename,
        page_count=page_count,
        char_count=len(cleaned_text),
        used_ai=used_ai,
        summary=summary,
        cards=cards,
        unresolved_candidates=unresolved[:10],
    )
