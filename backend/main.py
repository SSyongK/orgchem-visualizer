from __future__ import annotations

from pathlib import Path
from typing import Dict, List, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .chem_knowledge import STUDY_PRESETS
from .chem_parser import resolve_compound
from .deck_store import DeckStore
from .models import (
    DeckCard,
    DeckCardCreate,
    HighlightSpec,
    MoleculeResponse,
    PaperExtractResponse,
    RenderOptions,
    ResolveRequest,
)
from .paper_extractor import SAMPLE_PAPER_TEXT, extract_structures_from_paper, extract_text_from_pdf
from .rdkit_renderer import render_molecule_svg

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="OrgChem Visualizer",
    description="유기화학 화합물 이름 → RDKit 구조식·라디칼·위치 하이라이트 학습 앱",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

deck_store = DeckStore()


@app.get("/api/health")
async def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/api/presets")
async def get_presets() -> List[Dict[str, str]]:
    return STUDY_PRESETS


@app.post("/api/resolve", response_model=MoleculeResponse)
async def api_resolve(req: ResolveRequest) -> MoleculeResponse:
    try:
        return await resolve_compound(
            query=req.query,
            input_mode=req.input_mode,
            options=req.options,
            ai_provider=req.ai_provider,
            ai_api_key=req.ai_api_key,
        )
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"구조 처리 중 오류가 발생했습니다: {e}")


class RenderOnlyRequest(BaseModel):
    smiles: str
    highlight_spec: HighlightSpec = HighlightSpec()
    options: RenderOptions = RenderOptions()


@app.post("/api/render")
async def api_render(req: RenderOnlyRequest) -> Dict[str, object]:
    try:
        svg, meta, legend, spec = render_molecule_svg(req.smiles, req.highlight_spec, req.options)
        return {"svg": svg, "meta": meta, "legend": legend, "highlight_spec": spec.model_dump()}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/deck")
async def list_deck(dark_mode: bool = False) -> List[Dict[str, object]]:
    cards = deck_store.list_cards()
    result = []
    for c in cards:
        spec = HighlightSpec(
            atom_highlights=c.atom_highlights,
            atom_notes=c.atom_notes,
            dummy_labels=c.dummy_labels,
        )
        opts = RenderOptions(width=460, height=280, show_position_labels=True, show_highlights=True, dark_mode=dark_mode)
        try:
            svg, _, legend, _ = render_molecule_svg(c.smiles, spec, opts)
        except Exception:
            svg, legend = "", []
        d = c.model_dump()
        d["svg"] = svg
        d["legend"] = legend
        result.append(d)
    return result


@app.post("/api/deck", response_model=DeckCard)
async def add_deck_card(card: DeckCardCreate) -> DeckCard:
    return deck_store.add_card(card)


@app.delete("/api/deck/{card_id}")
async def delete_deck_card(card_id: str) -> Dict[str, bool]:
    ok = deck_store.delete_card(card_id)
    if not ok:
        raise HTTPException(status_code=404, detail="카드를 찾을 수 없습니다.")
    return {"deleted": True}


class ReviewRequest(BaseModel):
    known: bool


@app.post("/api/deck/{card_id}/review", response_model=DeckCard)
async def review_deck_card(card_id: str, req: ReviewRequest) -> DeckCard:
    updated = deck_store.mark_reviewed(card_id, req.known)
    if updated is None:
        raise HTTPException(status_code=404, detail="카드를 찾을 수 없습니다.")
    return updated


@app.get("/api/paper/sample")
async def get_sample_paper() -> Dict[str, str]:
    return {
        "filename": "Sample_1,5-HAT_o-Halobenzamide_Paper.txt",
        "text": SAMPLE_PAPER_TEXT,
    }


@app.post("/api/paper/extract", response_model=PaperExtractResponse)
async def api_extract_paper(
    file: Optional[UploadFile] = File(default=None),
    text: Optional[str] = Form(default=None),
    dark_mode: bool = Form(default=False),
    include_solvents: bool = Form(default=True),
    use_ai: bool = Form(default=False),
    ai_provider: Optional[str] = Form(default=None),
    ai_api_key: Optional[str] = Form(default=None),
) -> PaperExtractResponse:
    extracted_text = ""
    filename = "붙여넣은 논문 텍스트"
    page_count = 1

    if file is not None and file.filename:
        raw = await file.read()
        if not raw:
            raise HTTPException(status_code=400, detail="업로드된 파일이 비어 있습니다.")
        filename = file.filename
        if filename.lower().endswith(".pdf"):
            try:
                extracted_text, page_count = extract_text_from_pdf(raw)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"PDF를 읽는 중 오류가 발생했습니다: {e}")
        else:
            extracted_text = raw.decode("utf-8", errors="ignore")
    elif text and text.strip():
        extracted_text = text.strip()
    else:
        raise HTTPException(status_code=400, detail="PDF 파일을 업로드하거나 논문 텍스트를 입력해 주세요.")

    try:
        return await extract_structures_from_paper(
            text=extracted_text,
            filename=filename,
            page_count=page_count,
            dark_mode=dark_mode,
            include_solvents=include_solvents,
            use_ai=use_ai,
            ai_provider=ai_provider,
            ai_api_key=ai_api_key,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"논문 구조 추출 중 오류가 발생했습니다: {e}")


app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
async def index() -> Response:
    return FileResponse(str(STATIC_DIR / "index.html"))
