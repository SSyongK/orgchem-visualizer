# OrgChem Visualizer

유기화학 화합물 이름(표준 IUPAC, 관용명, 라디칼 중간체, 일반화 치환기 구조)과 **논문 PDF**를 입력하면 **RDKit**으로 2D 구조식을 그려주고, **라디칼 위치(`•`)·치환 위치(`α, β, ortho, meta, para`)·기준 작용기**를 색상과 주석으로 강조해 주는 학습용 웹 앱입니다.

**두 가지 실행 방식을 모두 지원합니다:**
1. **GitHub Pages 정적 웹 버전 (`docs/`)** — `RDKit.js (WebAssembly)` + `PDF.js`로 서버 없이 브라우저 단독 실행
2. **로컬 Python 서버 버전 (`backend/` + `static/`)** — Python `RDKit` + `FastAPI` + `pypdf`

---

## 주요 기능

- **구조 탐색**: `alpha-benzamidoyl radical`, `ortho-halobenzamide`, `meta-nitrobenzoic acid`, `2-bromobenzamide` 등 라디칼/중간체 라이브러리 + 방향족 치환 규칙 파서 + OPSIN/PubChem API + 선택적 AI 보조 해석
- **RDKit 하이라이트 & 주석**: 라디칼 중심(`•`), 치환기(`X`, `R`), 기준 작용기, 위치 주석(`alpha (rad)`, `ortho(2)`, `ipso(1)`), 명시적 수소(`H`) 토글, SMILES 편집, SVG 저장
- **📄 논문 구조 추출**: PDF 업로드 또는 텍스트 붙여넣기 → 라디칼·기질·시약·용매별 RDKit 구조 카드 자동 정리 + 원문 등장 문맥 하이라이트 + 카드 클릭 시 상세 뷰어 연동
- **플래시카드 복습 모드**: 이름만 보고 머릿속으로 떠올린 뒤 구조 확인

---

## GitHub Pages로 배포하기 (무료·서버 불필요)

1. GitHub에서 새 저장소(예: `orgchem-visualizer`)를 생성합니다.
2. 아래 명령어로 로컬 저장소를 GitHub에 푸시합니다:

```bash
cd /Users/sooyongkim/.gemini/antigravity/scratch/orgchem-visualizer
git remote add origin https://github.com/<본인_GitHub_아이디>/orgchem-visualizer.git
git push -u origin main
```

3. GitHub 저장소의 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Source**를 `Deploy from a branch`로 두고, Branch를 **`main`**, Folder를 **`/docs`**로 선택한 뒤 **Save**를 누릅니다.
5. 1~2분 뒤 `https://<본인_GitHub_아이디>.github.io/orgchem-visualizer/` 주소로 접속하면 어디서든 사용할 수 있습니다!

> 나중에 `backend/chem_knowledge.py`나 `backend/paper_extractor.py`에 새 화합물을 추가한 경우, 아래 명령어로 `docs/chem-data.js`를 동기화한 뒤 푸시하세요:
> ```bash
> ./.venv/bin/python scripts/export_static_data.py
> ```

---

## 로컬 Python 서버로 실행하기

```bash
cd /Users/sooyongkim/.gemini/antigravity/scratch/orgchem-visualizer
./run.sh
```

브라우저에서 `http://127.0.0.1:8000`에 접속하면 됩니다.
