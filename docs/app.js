// Static GitHub Pages UI Controller (calls window.ChemEngine directly — no backend server needed!)
const Engine = window.ChemEngine;

const state = {
  currentResult: null,
  deck: [],
  quizIndex: 0,
  deckViewMode: "quiz",
  paperFile: null,
  paperResult: null,
  paperRoleFilter: "all",
  paperSearchText: "",
  darkMode: localStorage.getItem("orgchem_dark") === "true",
  aiProvider: localStorage.getItem("orgchem_ai_provider") || "",
  aiApiKey: localStorage.getItem("orgchem_ai_key") || "",
};

const els = {
  queryInput: document.getElementById("query-input"),
  autocompleteList: document.getElementById("autocomplete-list"),
  inputMode: document.getElementById("input-mode"),
  searchForm: document.getElementById("search-form"),
  presetsList: document.getElementById("presets-list"),
  errorBanner: document.getElementById("error-banner"),
  loadingState: document.getElementById("loading-state"),
  loadingText: document.getElementById("loading-text"),
  resultArea: document.getElementById("result-area"),
  molTitle: document.getElementById("mol-title"),
  molKoName: document.getElementById("mol-ko-name"),
  metaBadges: document.getElementById("meta-badges"),
  svgStage: document.getElementById("svg-stage"),
  legendBar: document.getElementById("legend-bar"),
  smilesEditor: document.getElementById("smiles-editor"),
  breakdownList: document.getElementById("breakdown-list"),
  molExplanation: document.getElementById("mol-explanation"),
  mechanismTipBox: document.getElementById("mechanism-tip-box"),
  mechanismTipText: document.getElementById("mechanism-tip-text"),
  propFormula: document.getElementById("prop-formula"),
  propMw: document.getElementById("prop-mw"),
  propSource: document.getElementById("prop-source"),
  relatedSection: document.getElementById("related-section"),
  relatedGrid: document.getElementById("related-grid"),
  optLabels: document.getElementById("opt-labels"),
  optHighlights: document.getElementById("opt-highlights"),
  optExplicitH: document.getElementById("opt-explicit-h"),
  optIndices: document.getElementById("opt-indices"),
  btnSaveDeck: document.getElementById("btn-save-deck"),
  btnApplySmiles: document.getElementById("btn-apply-smiles"),
  btnCopySmiles: document.getElementById("btn-copy-smiles"),
  btnDownloadSvg: document.getElementById("btn-download-svg"),
  btnTheme: document.getElementById("btn-theme"),
  btnAiSettings: document.getElementById("btn-ai-settings"),
  aiModal: document.getElementById("ai-modal"),
  btnCloseModal: document.getElementById("btn-close-modal"),
  aiProviderSelect: document.getElementById("ai-provider"),
  aiKeyInput: document.getElementById("ai-key"),
  btnSaveAi: document.getElementById("btn-save-ai"),
  btnClearAi: document.getElementById("btn-clear-ai"),
  deckCountBadge: document.getElementById("deck-count-badge"),
  paperCountBadge: document.getElementById("paper-count-badge"),
  paperDropzone: document.getElementById("paper-dropzone"),
  paperFileInput: document.getElementById("paper-file-input"),
  selectedFilePill: document.getElementById("selected-file-pill"),
  paperTextInput: document.getElementById("paper-text-input"),
  paperOptSolvents: document.getElementById("paper-opt-solvents"),
  paperOptAi: document.getElementById("paper-opt-ai"),
  paperOptVision: document.getElementById("paper-opt-vision"),
  visionPagesWrap: document.getElementById("vision-pages-wrap"),
  paperVisionPages: document.getElementById("paper-vision-pages"),
  paperCardSearch: document.getElementById("paper-card-search"),
  btnLoadSamplePaper: document.getElementById("btn-load-sample-paper"),
  btnExtractPaper: document.getElementById("btn-extract-paper"),
  btnClearPaper: document.getElementById("btn-clear-paper"),
  paperError: document.getElementById("paper-error"),
  paperLoading: document.getElementById("paper-loading"),
  paperLoadingText: document.getElementById("paper-loading-text"),
  paperResults: document.getElementById("paper-results"),
  paperResultFilename: document.getElementById("paper-result-filename"),
  paperResultSummary: document.getElementById("paper-result-summary"),
  btnSaveAllPaper: document.getElementById("btn-save-all-paper"),
  paperFilterBar: document.getElementById("paper-filter-bar"),
  paperCardsGrid: document.getElementById("paper-cards-grid"),
  paperUnresolvedBox: document.getElementById("paper-unresolved-box"),
  paperUnresolvedList: document.getElementById("paper-unresolved-list"),
  quizView: document.getElementById("quiz-view"),
  quizEmpty: document.getElementById("quiz-empty"),
  quizCard: document.getElementById("quiz-card"),
  quizCounter: document.getElementById("quiz-counter"),
  quizCategory: document.getElementById("quiz-category"),
  quizName: document.getElementById("quiz-name"),
  quizAnswerArea: document.getElementById("quiz-answer-area"),
  quizSvg: document.getElementById("quiz-svg"),
  quizExplanation: document.getElementById("quiz-explanation"),
  quizNote: document.getElementById("quiz-note"),
  btnReveal: document.getElementById("btn-reveal"),
  quizGradeBtns: document.getElementById("quiz-grade-btns"),
  btnAgain: document.getElementById("btn-again"),
  btnKnown: document.getElementById("btn-known"),
  btnOpenVisualizer: document.getElementById("btn-open-visualizer"),
  btnQuizMode: document.getElementById("btn-quiz-mode"),
  btnListMode: document.getElementById("btn-list-mode"),
  deckListView: document.getElementById("deck-list-view"),
  toast: document.getElementById("toast"),
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add("hidden"), 2400);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getRenderOptions() {
  return {
    width: 600,
    height: 370,
    show_position_labels: els.optLabels.checked,
    show_highlights: els.optHighlights.checked,
    show_explicit_h: els.optExplicitH.checked,
    show_atom_indices: els.optIndices.checked,
    dark_mode: state.darkMode,
  };
}

function applyTheme() {
  document.body.classList.toggle("dark", state.darkMode);
  els.btnTheme.textContent = state.darkMode ? "☀️" : "🌙";
}

function showError(message) {
  if (!message) {
    els.errorBanner.classList.add("hidden");
    els.errorBanner.textContent = "";
    return;
  }
  els.errorBanner.textContent = message;
  els.errorBanner.classList.remove("hidden");
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    const active = b.dataset.tab === tabName;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `tab-${tabName}`);
  });
  if (tabName === "flashcards") {
    loadDeck();
  }
}

function loadPresets() {
  const presets = Engine.getPresets();
  els.presetsList.innerHTML = "";
  presets.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-chip";
    btn.innerHTML = `<span class="preset-tag">${p.tag}</span><span>${p.label}</span>`;
    btn.addEventListener("click", () => {
      els.queryInput.value = p.query;
      els.inputMode.value = "auto";
      searchCompound(p.query, "auto");
    });
    els.presetsList.appendChild(btn);
  });
}

async function searchCompound(query, inputMode = "auto") {
  const q = String(query || "").trim();
  if (!q) return;

  showError("");
  els.loadingText.textContent = "RDKit.js로 분자 구조와 위치를 해석하는 중...";
  els.loadingState.classList.remove("hidden");
  els.resultArea.classList.add("hidden");

  try {
    const data = await Engine.resolveCompound(
      q,
      inputMode,
      getRenderOptions(),
      state.aiProvider,
      state.aiApiKey
    );
    state.currentResult = data;
    renderResult(data);
  } catch (err) {
    showError(err.message || "화합물을 해석하지 못했습니다.");
  } finally {
    els.loadingState.classList.add("hidden");
  }
}

function reRenderCurrent() {
  if (!state.currentResult) return;
  try {
    const rendered = Engine.renderMoleculeSvg(
      state.currentResult.smiles,
      state.currentResult.highlight_spec,
      getRenderOptions()
    );
    state.currentResult.svg = rendered.svg;
    state.currentResult.legend = rendered.legend;
    els.svgStage.innerHTML = rendered.svg;
    renderLegend(rendered.legend);
  } catch (err) {
    showToast(err.message);
  }
}

function renderLegend(legend) {
  els.legendBar.innerHTML = "";
  if (!legend || legend.length === 0) {
    els.legendBar.classList.add("hidden");
    return;
  }
  els.legendBar.classList.remove("hidden");
  legend.forEach((item) => {
    const span = document.createElement("span");
    span.className = "legend-item";
    span.innerHTML = `<span class="legend-dot" style="background:${item.color}"></span><span>${item.label}</span>`;
    els.legendBar.appendChild(span);
  });
}

function renderResult(data) {
  els.molTitle.textContent = data.display_name;
  els.molKoName.textContent = data.korean_name ? `(${data.korean_name})` : "";

  els.metaBadges.innerHTML = "";
  const badges = [{ text: data.category, cls: "" }];
  if (data.has_radical) badges.push({ text: `• 라디칼 전자 ${data.radical_count}개`, cls: "radical" });
  if (data.has_generic_atoms) badges.push({ text: "일반화 치환기 (Markush X/R)", cls: "generic" });
  if (data.formal_charge !== 0) {
    const sign = data.formal_charge > 0 ? `+${data.formal_charge}` : `${data.formal_charge}`;
    badges.push({ text: `형식 전하 ${sign}`, cls: "generic" });
  }
  badges.forEach((b) => {
    const el = document.createElement("span");
    el.className = `badge-tag ${b.cls}`;
    el.textContent = b.text;
    els.metaBadges.appendChild(el);
  });
  if (data.pubchem_cid && data.pubchem_url) {
    const link = document.createElement("a");
    link.className = "badge-tag pubchem-link";
    link.href = data.pubchem_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `PubChem CID ${data.pubchem_cid} ↗`;
    els.metaBadges.appendChild(link);
  }
  if (typeof data.xlogp === "number") {
    const el = document.createElement("span");
    el.className = "badge-tag";
    el.textContent = `XLogP ${data.xlogp}`;
    els.metaBadges.appendChild(el);
  }
  if (typeof data.tpsa === "number") {
    const el = document.createElement("span");
    el.className = "badge-tag";
    el.textContent = `TPSA ${data.tpsa} Å²`;
    els.metaBadges.appendChild(el);
  }

  els.svgStage.innerHTML = data.svg;
  renderLegend(data.legend);
  els.smilesEditor.value = data.smiles;

  els.breakdownList.innerHTML = "";
  (data.breakdown || []).forEach((b) => {
    const div = document.createElement("div");
    div.className = `breakdown-item role-${b.role || "info"}`;
    div.innerHTML = `
      <div class="breakdown-part">${escapeHtml(b.part)}</div>
      <div class="breakdown-meaning">${escapeHtml(b.meaning)}</div>
    `;
    els.breakdownList.appendChild(div);
  });

  els.molExplanation.textContent = data.explanation || "";
  if (data.mechanism_tip) {
    els.mechanismTipBox.classList.remove("hidden");
    els.mechanismTipText.textContent = data.mechanism_tip;
  } else {
    els.mechanismTipBox.classList.add("hidden");
  }

  els.propFormula.textContent = data.formula || "-";
  els.propMw.textContent = data.molecular_weight ? `${data.molecular_weight} g/mol` : "일반화 구조 (가변)";
  els.propSource.textContent = data.source || "-";

  if (data.related && data.related.length > 0) {
    els.relatedSection.classList.remove("hidden");
    els.relatedGrid.innerHTML = "";
    data.related.forEach((rel) => {
      const card = document.createElement("div");
      card.className = "related-card";
      card.innerHTML = `
        <div class="related-svg">${rel.svg || ""}</div>
        <div class="related-name">${escapeHtml(rel.name)}</div>
        <div class="related-sub">${escapeHtml(rel.subtitle || "")}</div>
      `;
      card.addEventListener("click", () => {
        els.queryInput.value = rel.query;
        searchCompound(rel.query, "auto");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      els.relatedGrid.appendChild(card);
    });
  } else {
    els.relatedSection.classList.add("hidden");
  }

  els.resultArea.classList.remove("hidden");
}

// ==================== PAPER EXTRACTOR ====================
function setPaperFile(file) {
  state.paperFile = file;
  if (file) {
    els.selectedFilePill.textContent = `선택됨: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    els.selectedFilePill.classList.remove("hidden");
  } else {
    els.selectedFilePill.textContent = "";
    els.selectedFilePill.classList.add("hidden");
    els.paperFileInput.value = "";
  }
}

function showPaperError(msg) {
  if (!msg) {
    els.paperError.classList.add("hidden");
    els.paperError.textContent = "";
    return;
  }
  els.paperError.textContent = msg;
  els.paperError.classList.remove("hidden");
}

function highlightMatchInSnippet(snippet, term) {
  const safe = escapeHtml(snippet || "");
  if (!term) return safe;
  const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    return safe.replace(new RegExp(`(${escapedTerm})`, "ig"), "<mark>$1</mark>");
  } catch {
    return safe;
  }
}

async function runPaperExtraction() {
  const textVal = els.paperTextInput.value.trim();
  if (!state.paperFile && !textVal) {
    showPaperError("논문 PDF 파일을 올리거나 초록/본문 텍스트를 붙여넣어 주세요.");
    return;
  }

  showPaperError("");
  els.paperLoading.classList.remove("hidden");
  els.paperResults.classList.add("hidden");

  try {
    let text = textVal;
    let filename = "붙여넣은 논문 텍스트";
    let pageCount = 1;

    if (state.paperFile) {
      filename = state.paperFile.name;
      if (filename.toLowerCase().endsWith(".pdf")) {
        const extracted = await Engine.extractTextFromPdfFile(state.paperFile);
        text = extracted.text;
        pageCount = extracted.pageCount;
      } else {
        text = await state.paperFile.text();
      }
    }

    const useVision = Boolean(els.paperOptVision?.checked);
    if ((els.paperOptAi.checked || useVision) && (!state.aiProvider || !state.aiApiKey)) {
      showToast("AI 옵션을 쓰려면 우측 상단 [⚙️ AI 설정]에서 Gemini/OpenAI 키를 입력해 주세요.");
    }

    if (els.paperLoadingText) {
      els.paperLoadingText.textContent = "논문 텍스트를 분석하고 화합물을 추출하는 중...";
    }
    const data = await Engine.extractStructuresFromPaper({
      text,
      filename,
      pageCount,
      pdfFile: state.paperFile,
      darkMode: state.darkMode,
      includeSolvents: els.paperOptSolvents.checked,
      useAi: els.paperOptAi.checked,
      useVision,
      visionPages: els.paperVisionPages?.value || "1-4",
      aiProvider: state.aiProvider,
      aiApiKey: state.aiApiKey,
      onProgress: (msg) => {
        if (els.paperLoadingText) els.paperLoadingText.textContent = msg;
      },
    });

    state.paperResult = data;
    state.paperRoleFilter = "all";
    state.paperSearchText = "";
    if (els.paperCardSearch) els.paperCardSearch.value = "";
    els.paperCountBadge.textContent = String(data.cards.length);
    els.paperCountBadge.classList.remove("hidden");
    renderPaperResults();
  } catch (err) {
    showPaperError(err.message || "논문 분석에 실패했습니다.");
  } finally {
    els.paperLoading.classList.add("hidden");
  }
}

async function openPaperCardInVisualizer(card) {
  switchTab("visualizer");
  if (
    card.source.includes("라이브러리") ||
    card.source.includes("규칙 파서") ||
    card.source.includes("OPSIN") ||
    card.source.includes("PubChem")
  ) {
    els.queryInput.value = card.query;
    els.inputMode.value = "auto";
    window.scrollTo({ top: 0, behavior: "smooth" });
    await searchCompound(card.query, "auto");
    return;
  }

  els.queryInput.value = card.name;
  els.inputMode.value = "auto";
  try {
    const rendered = Engine.renderMoleculeSvg(card.smiles, card.highlight_spec, getRenderOptions());
    const synthResult = {
      query: card.name,
      display_name: card.name,
      korean_name: card.korean_name,
      category: `${card.role_label} (논문 추출)`,
      source: card.source,
      smiles: card.smiles,
      ...rendered.meta,
      svg: rendered.svg,
      legend: rendered.legend,
      breakdown: [
        {
          part: `논문 속 역할: ${card.role_label}`,
          meaning: card.context_snippet ? `원문: "${card.context_snippet}"` : "논문에서 자동 추출된 구조입니다.",
          role: card.role === "radical" ? "radical" : card.role === "reagent" ? "substituent" : "scaffold",
        },
      ],
      explanation: card.explanation || "논문에서 추출된 유기화학 구조입니다.",
      mechanism_tip: card.context_snippet ? `논문 원문 발췌 (${card.mentions}회 언급): ${card.context_snippet}` : null,
      related: [],
      highlight_spec: rendered.highlight_spec,
    };
    state.currentResult = synthResult;
    renderResult(synthResult);
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    showToast(err.message);
  }
}

async function savePaperCardToDeck(card) {
  const deckTitle = card.compound_label ? `[${card.compound_label}] ${card.name}` : card.name;
  Engine.addDeckCard({
    query: card.query || card.name,
    display_name: deckTitle,
    smiles: card.smiles,
    category: card.role_label,
    explanation: card.explanation || "",
    note: card.context_snippet || "",
    dummy_labels: card.highlight_spec?.dummy_labels || {},
    atom_notes: card.highlight_spec?.atom_notes || {},
    atom_highlights: card.highlight_spec?.atom_highlights || {},
  });
  showToast(`'${deckTitle}' 단어장에 저장!`);
  await loadDeck();
}

function renderPaperResults() {
  const data = state.paperResult;
  if (!data) return;

  const aiTag = data.vision_pages?.length
    ? ` · AI Scheme 그림(p.${data.vision_pages.join(",")})`
    : data.used_ai
    ? " · AI 포함"
    : "";
  els.paperResultFilename.textContent = `📄 ${data.filename} (${data.page_count}페이지 · ${data.char_count.toLocaleString()}자 분석${aiTag})`;
  els.paperResultSummary.textContent = data.summary;

  els.paperFilterBar.querySelectorAll(".filter-chip").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.role === state.paperRoleFilter);
  });

  let filtered = data.cards;
  if (state.paperRoleFilter === "numbered") {
    filtered = filtered.filter((c) => Boolean(c.compound_label));
  } else if (state.paperRoleFilter !== "all") {
    filtered = filtered.filter((c) => c.role === state.paperRoleFilter);
  }

  const q = (state.paperSearchText || "").trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (c) =>
        (c.compound_label || "").toLowerCase().includes(q) ||
        (c.name || "").toLowerCase().includes(q) ||
        (c.korean_name || "").toLowerCase().includes(q) ||
        (c.matched_text || "").toLowerCase().includes(q)
    );
  }

  els.paperCardsGrid.innerHTML = "";
  if (filtered.length === 0) {
    els.paperCardsGrid.innerHTML = `<div class="card empty-card" style="grid-column: 1 / -1;">조건에 맞는 추출 구조가 없습니다.</div>`;
  } else {
    filtered.forEach((card) => {
      const div = document.createElement("div");
      div.className = "card paper-mol-card";
      const numBadge = card.compound_label
        ? `<span class="compound-num-badge">${escapeHtml(card.compound_label)}</span>`
        : "";
      div.innerHTML = `
        <div class="paper-card-top">
          <div class="paper-card-badges">
            ${numBadge}
            <span class="role-badge role-${card.role}">${escapeHtml(card.role_label)}</span>
          </div>
          <span class="mention-badge">${card.mentions}회 · ${escapeHtml(card.formula)}</span>
        </div>
        <div class="paper-card-svg">${card.svg}</div>
        <div>
          <div class="paper-card-name">${escapeHtml(card.name)}</div>
          ${card.korean_name ? `<div class="paper-card-ko">${escapeHtml(card.korean_name)}</div>` : ""}
        </div>
        ${
          card.context_snippet
            ? `<div class="paper-context-quote">"${highlightMatchInSnippet(card.context_snippet, card.compound_label || card.matched_text)}"</div>`
            : ""
        }
        <p class="breakdown-meaning">${escapeHtml(card.explanation || "")}</p>
        <div class="paper-card-footer">
          <div style="display:flex; gap:0.35rem; align-items:center;">
            <span class="btn btn-sm btn-ghost">상세 보기 →</span>
            ${
              card.pubchem_url
                ? `<a href="${escapeHtml(card.pubchem_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-ghost btn-pubchem-ext" title="PubChem 페이지 열기">PubChem ↗</a>`
                : ""
            }
          </div>
          <button type="button" class="btn btn-sm btn-accent btn-card-save">＋ 단어장</button>
        </div>
      `;

      div.addEventListener("click", () => openPaperCardInVisualizer(card));
      const extLink = div.querySelector(".btn-pubchem-ext");
      if (extLink) extLink.addEventListener("click", (e) => e.stopPropagation());
      div.querySelector(".btn-card-save").addEventListener("click", (e) => {
        e.stopPropagation();
        savePaperCardToDeck(card);
      });
      els.paperCardsGrid.appendChild(div);
    });
  }

  if (data.unresolved_candidates && data.unresolved_candidates.length > 0) {
    els.paperUnresolvedBox.classList.remove("hidden");
    els.paperUnresolvedList.innerHTML = "";
    data.unresolved_candidates.forEach((cand) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "preset-chip";
      chip.textContent = cand;
      chip.addEventListener("click", () => {
        switchTab("visualizer");
        els.queryInput.value = cand;
        searchCompound(cand, "auto");
      });
      els.paperUnresolvedList.appendChild(chip);
    });
  } else {
    els.paperUnresolvedBox.classList.add("hidden");
  }

  els.paperResults.classList.remove("hidden");
}

// ==================== STUDY DECK / FLASHCARDS ====================
async function loadDeck() {
  state.deck = await Engine.listDeckCards(state.darkMode);
  els.deckCountBadge.textContent = String(state.deck.length);
  renderDeckViews();
}

async function saveCurrentToDeck() {
  if (!state.currentResult) return;
  const r = state.currentResult;
  Engine.addDeckCard({
    query: r.query,
    display_name: r.display_name,
    smiles: r.smiles,
    category: r.category,
    explanation: r.explanation,
    note: r.mechanism_tip || "",
    dummy_labels: r.highlight_spec?.dummy_labels || {},
    atom_notes: r.highlight_spec?.atom_notes || {},
    atom_highlights: r.highlight_spec?.atom_highlights || {},
  });
  showToast("단어장에 저장했습니다!");
  await loadDeck();
}

function renderDeckViews() {
  const isQuiz = state.deckViewMode === "quiz";
  els.quizView.classList.toggle("hidden", !isQuiz);
  els.deckListView.classList.toggle("hidden", isQuiz);
  els.btnQuizMode.className = isQuiz ? "btn btn-primary" : "btn btn-ghost";
  els.btnListMode.className = isQuiz ? "btn btn-ghost" : "btn btn-primary";

  if (state.deck.length === 0) {
    els.quizEmpty.classList.remove("hidden");
    els.quizCard.classList.add("hidden");
    els.deckListView.innerHTML = `<div class="card empty-card">저장된 단어가 없습니다.</div>`;
    return;
  }

  els.quizEmpty.classList.add("hidden");
  els.quizCard.classList.remove("hidden");
  if (state.quizIndex >= state.deck.length) state.quizIndex = 0;

  const card = state.deck[state.quizIndex];
  els.quizCounter.textContent = `${state.quizIndex + 1} / ${state.deck.length}`;
  els.quizCategory.textContent = card.category || "유기화합물";
  els.quizName.textContent = card.display_name;
  els.quizSvg.innerHTML = card.svg || "";
  els.quizExplanation.textContent = card.explanation || "";
  els.quizNote.textContent = card.note ? `💡 ${card.note}` : "";

  els.quizAnswerArea.classList.add("hidden");
  els.btnReveal.classList.remove("hidden");
  els.quizGradeBtns.classList.add("hidden");

  els.deckListView.innerHTML = "";
  state.deck.forEach((c) => {
    const div = document.createElement("div");
    div.className = "card deck-item-card";
    div.innerHTML = `
      <div class="deck-item-top">
        <div>
          <div class="related-name">${escapeHtml(c.display_name)}</div>
          <div class="related-sub">${escapeHtml(c.category)} · 복습 ${c.review_count || 0}회</div>
        </div>
        <span class="badge-tag">${c.known ? "✓ 숙지" : "복습 필요"}</span>
      </div>
      <div class="related-svg">${c.svg || ""}</div>
      <p class="breakdown-meaning">${escapeHtml(c.explanation || "")}</p>
      <div class="deck-item-actions">
        <button class="btn btn-sm btn-ghost btn-view-card">상세 보기</button>
        <button class="btn btn-sm btn-danger btn-del-card">삭제</button>
      </div>
    `;
    div.querySelector(".btn-view-card").addEventListener("click", () => {
      switchTab("visualizer");
      els.queryInput.value = c.query;
      searchCompound(c.query, "auto");
    });
    div.querySelector(".btn-del-card").addEventListener("click", async () => {
      Engine.deleteDeckCard(c.id);
      showToast("카드를 삭제했습니다.");
      await loadDeck();
    });
    els.deckListView.appendChild(div);
  });
}

async function gradeCurrentQuiz(known) {
  const card = state.deck[state.quizIndex];
  if (!card) return;
  Engine.reviewDeckCard(card.id, known);
  state.quizIndex = (state.quizIndex + 1) % state.deck.length;
  await loadDeck();
}

// ==================== EVENTS ====================
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

els.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  hideAutocomplete();
  searchCompound(els.queryInput.value, els.inputMode.value);
});

// ==================== REALTIME PUBCHEM + LOCAL AUTOCOMPLETE ====================
let acTimer = null;
let acItems = [];
let acIndex = -1;

function hideAutocomplete() {
  els.autocompleteList?.classList.add("hidden");
  acItems = [];
  acIndex = -1;
}

function renderAutocomplete(items) {
  if (!els.autocompleteList) return;
  acItems = items;
  acIndex = -1;
  if (!items || items.length === 0) {
    els.autocompleteList.classList.add("hidden");
    return;
  }
  els.autocompleteList.innerHTML = "";
  items.forEach((item, idx) => {
    const div = document.createElement("div");
    div.className = "autocomplete-item";
    div.setAttribute("role", "option");
    div.dataset.index = String(idx);
    div.innerHTML = `
      <span class="ac-label">${escapeHtml(item.label)}</span>
      <span class="ac-tag ac-${item.kind}">${escapeHtml(item.tag)}</span>
    `;
    div.addEventListener("mousedown", (e) => {
      e.preventDefault();
      els.queryInput.value = item.query;
      hideAutocomplete();
      searchCompound(item.query, "auto");
    });
    els.autocompleteList.appendChild(div);
  });
  els.autocompleteList.classList.remove("hidden");
}

els.queryInput.addEventListener("input", () => {
  const val = els.queryInput.value.trim();
  clearTimeout(acTimer);
  if (val.length < 2 || els.inputMode.value === "smiles") {
    hideAutocomplete();
    return;
  }
  acTimer = setTimeout(async () => {
    const items = await Engine.autocompleteCompounds(val);
    if (els.queryInput.value.trim() === val) {
      renderAutocomplete(items);
    }
  }, 240);
});

els.queryInput.addEventListener("keydown", (e) => {
  if (!acItems.length || els.autocompleteList?.classList.contains("hidden")) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    acIndex = (acIndex + 1) % acItems.length;
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    acIndex = (acIndex - 1 + acItems.length) % acItems.length;
  } else if (e.key === "Enter" && acIndex >= 0) {
    e.preventDefault();
    const chosen = acItems[acIndex];
    els.queryInput.value = chosen.query;
    hideAutocomplete();
    searchCompound(chosen.query, "auto");
    return;
  } else if (e.key === "Escape") {
    hideAutocomplete();
    return;
  } else {
    return;
  }
  els.autocompleteList.querySelectorAll(".autocomplete-item").forEach((el, i) => {
    el.classList.toggle("active", i === acIndex);
  });
});

els.queryInput.addEventListener("blur", () => {
  setTimeout(hideAutocomplete, 150);
});

[els.optLabels, els.optHighlights, els.optExplicitH, els.optIndices].forEach((cb) => {
  cb.addEventListener("change", () => reRenderCurrent());
});

els.btnApplySmiles.addEventListener("click", () => {
  const smi = els.smilesEditor.value.trim();
  if (!smi) return;
  els.queryInput.value = smi;
  els.inputMode.value = "smiles";
  searchCompound(smi, "smiles");
});

els.btnCopySmiles.addEventListener("click", async () => {
  const smi = els.smilesEditor.value;
  if (!smi) return;
  try {
    await navigator.clipboard.writeText(smi);
    showToast("SMILES를 복사했습니다.");
  } catch {
    showToast("복사에 실패했습니다.");
  }
});

els.btnDownloadSvg.addEventListener("click", () => {
  if (!state.currentResult?.svg) return;
  const blob = new Blob([state.currentResult.svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${state.currentResult.display_name.replace(/[^a-zA-Z0-9_-]+/g, "_")}.svg`;
  a.click();
  URL.revokeObjectURL(url);
});

els.btnSaveDeck.addEventListener("click", saveCurrentToDeck);

els.btnTheme.addEventListener("click", async () => {
  state.darkMode = !state.darkMode;
  localStorage.setItem("orgchem_dark", String(state.darkMode));
  applyTheme();
  if (state.currentResult) {
    await searchCompound(state.currentResult.query, els.inputMode.value);
  }
  await loadDeck();
});

// Paper Extractor events
els.paperDropzone.addEventListener("click", () => els.paperFileInput.click());
els.paperDropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    els.paperFileInput.click();
  }
});
els.paperFileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (file) {
    setPaperFile(file);
    els.paperTextInput.value = "";
  }
});
["dragenter", "dragover"].forEach((ev) => {
  els.paperDropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    els.paperDropzone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach((ev) => {
  els.paperDropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    els.paperDropzone.classList.remove("dragover");
  });
});
els.paperDropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) {
    setPaperFile(file);
    els.paperTextInput.value = "";
  }
});
els.paperTextInput.addEventListener("input", () => {
  if (els.paperTextInput.value.trim() && state.paperFile) setPaperFile(null);
});
els.btnExtractPaper.addEventListener("click", runPaperExtraction);
els.btnClearPaper.addEventListener("click", () => {
  setPaperFile(null);
  els.paperTextInput.value = "";
  showPaperError("");
  els.paperResults.classList.add("hidden");
  state.paperResult = null;
  els.paperCountBadge.classList.add("hidden");
});
els.btnLoadSamplePaper.addEventListener("click", async () => {
  const sample = Engine.getSamplePaper();
  setPaperFile(null);
  els.paperTextInput.value = sample.text;
  await runPaperExtraction();
});
els.paperFilterBar.querySelectorAll(".filter-chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.paperRoleFilter = btn.dataset.role;
    renderPaperResults();
  });
});

if (els.paperCardSearch) {
  els.paperCardSearch.addEventListener("input", (e) => {
    state.paperSearchText = e.target.value;
    renderPaperResults();
  });
}

if (els.paperOptVision) {
  els.paperOptVision.addEventListener("change", () => {
    els.visionPagesWrap?.classList.toggle("hidden", !els.paperOptVision.checked);
    if (els.paperOptVision.checked && (!state.aiProvider || !state.aiApiKey)) {
      showToast("우측 상단 [⚙️ AI 설정]에서 Gemini 또는 OpenAI 키를 입력하면 PDF 그림 분석이 작동합니다.");
    }
  });
}
els.btnSaveAllPaper.addEventListener("click", async () => {
  if (!state.paperResult?.cards?.length) return;
  const targets = state.paperResult.cards.filter((c) => c.role === "radical" || c.role === "substrate");
  const list = targets.length > 0 ? targets : state.paperResult.cards;
  for (const card of list) {
    await savePaperCardToDeck(card);
  }
  showToast(`핵심 구조 ${list.length}개를 단어장에 모두 저장했습니다!`);
});

// Quiz actions
els.btnReveal.addEventListener("click", () => {
  els.quizAnswerArea.classList.remove("hidden");
  els.btnReveal.classList.add("hidden");
  els.quizGradeBtns.classList.remove("hidden");
});
els.btnAgain.addEventListener("click", () => gradeCurrentQuiz(false));
els.btnKnown.addEventListener("click", () => gradeCurrentQuiz(true));
els.btnOpenVisualizer.addEventListener("click", () => {
  const card = state.deck[state.quizIndex];
  if (!card) return;
  switchTab("visualizer");
  els.queryInput.value = card.query;
  searchCompound(card.query, "auto");
});
els.btnQuizMode.addEventListener("click", () => {
  state.deckViewMode = "quiz";
  renderDeckViews();
});
els.btnListMode.addEventListener("click", () => {
  state.deckViewMode = "list";
  renderDeckViews();
});

// AI Modal
els.btnAiSettings.addEventListener("click", () => {
  els.aiProviderSelect.value = state.aiProvider;
  els.aiKeyInput.value = state.aiApiKey;
  els.aiModal.classList.remove("hidden");
});
const closeModal = () => els.aiModal.classList.add("hidden");
els.btnCloseModal.addEventListener("click", closeModal);
els.aiModal.querySelector(".modal-backdrop").addEventListener("click", closeModal);
els.btnSaveAi.addEventListener("click", () => {
  state.aiProvider = els.aiProviderSelect.value;
  state.aiApiKey = els.aiKeyInput.value.trim();
  localStorage.setItem("orgchem_ai_provider", state.aiProvider);
  localStorage.setItem("orgchem_ai_key", state.aiApiKey);
  closeModal();
  showToast(state.aiProvider && state.aiApiKey ? `AI 설정 저장 (${state.aiProvider.toUpperCase()})` : "AI 보조 해석 비활성화");
});
els.btnClearAi.addEventListener("click", () => {
  state.aiProvider = "";
  state.aiApiKey = "";
  localStorage.removeItem("orgchem_ai_provider");
  localStorage.removeItem("orgchem_ai_key");
  els.aiProviderSelect.value = "";
  els.aiKeyInput.value = "";
  showToast("AI 설정을 초기화했습니다.");
});

// Init
(async function init() {
  applyTheme();
  loadPresets();
  try {
    await Engine.initRDKit();
    await loadDeck();
    els.queryInput.value = "alpha-benzamidoyl radical";
    await searchCompound("alpha-benzamidoyl radical", "auto");
  } catch (err) {
    els.loadingState.classList.add("hidden");
    showError(err.message || "RDKit.js 초기화에 실패했습니다.");
  }
})();
