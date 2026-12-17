// Browser-only Chemistry Engine powered by RDKit.js (WebAssembly) + PDF.js
(function () {
  "use strict";

  const DATA = window.CHEM_DATA;
  let RDKit = null;

  const GREEK_MAP = {
    "α": "alpha",
    "β": "beta",
    "γ": "gamma",
    "δ": "delta",
    "ω": "omega",
  };

  const POSITION_ALIASES = {
    ortho: ["ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"],
    o: ["ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"],
    "2": ["ortho", "2", "1,2-위치 (기준 작용기 바로 옆)"],
    meta: ["meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"],
    m: ["meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"],
    "3": ["meta", "3", "1,3-위치 (기준 작용기에서 한 칸 건너뜀)"],
    para: ["para", "4", "1,4-위치 (기준 작용기 정반대편)"],
    p: ["para", "4", "1,4-위치 (기준 작용기 정반대편)"],
    "4": ["para", "4", "1,4-위치 (기준 작용기 정반대편)"],
  };

  // Pastel highlight colors so atom symbols stay crisp in RDKit.js SVG
  const HIGHLIGHT_PALETTE = {
    radical: {
      lightRgb: [0.99, 0.72, 0.72],
      darkRgb: [0.65, 0.22, 0.22],
      hex: "#ef4444",
      label: "라디칼 중심 (•)",
    },
    substituent: {
      lightRgb: [0.75, 0.86, 0.99],
      darkRgb: [0.18, 0.36, 0.65],
      hex: "#3b82f6",
      label: "치환기 / 일반화기 (X, R)",
    },
    reference: {
      lightRgb: [0.73, 0.95, 0.85],
      darkRgb: [0.12, 0.44, 0.34],
      hex: "#10b981",
      label: "기준 작용기",
    },
    position: {
      lightRgb: [0.99, 0.88, 0.65],
      darkRgb: [0.58, 0.38, 0.10],
      hex: "#f59e0b",
      label: "핵심 위치 (α, ortho 등)",
    },
    charge: {
      lightRgb: [0.86, 0.78, 0.99],
      darkRgb: [0.40, 0.24, 0.65],
      hex: "#8b5cf6",
      label: "형식 전하 (+ / −)",
    },
  };

  const ATOMIC_SYMBOLS = {
    0: "*", 1: "H", 5: "B", 6: "C", 7: "N", 8: "O", 9: "F",
    14: "Si", 15: "P", 16: "S", 17: "Cl", 35: "Br", 50: "Sn", 53: "I", 85: "At",
  };

  const ROLE_ORDER = { radical: 0, substrate: 1, reagent: 2, solvent: 3 };

  async function initRDKit() {
    if (RDKit) return RDKit;
    if (typeof window.initRDKitModule !== "function") {
      throw new Error("RDKit.js 스크립트를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.");
    }
    RDKit = await window.initRDKitModule();
    return RDKit;
  }

  function normalizeQuery(raw) {
    let s = String(raw || "").trim();
    for (const [g, word] of Object.entries(GREEK_MAP)) {
      s = s.split(g).join(word);
    }
    return s.replace(/\s+/g, " ");
  }

  function looksLikeSmiles(text) {
    const s = String(text || "").trim();
    if (!s || /\s/.test(s)) return false;
    if (!/[=#()[\]@*\\/123456789]/.test(s)) return false;
    if (/[a-z]{4,}/.test(s)) {
      const lowers = s.match(/[a-z]/g) || [];
      const allowed = new Set(["c", "n", "o", "s", "p", "b"]);
      if (lowers.some((ch) => !allowed.has(ch))) return false;
    }
    if (!RDKit) return false;
    const m = RDKit.get_mol(s);
    if (!m) return false;
    const ok = m.is_valid();
    m.delete();
    return ok;
  }

  function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function cloneHighlightSpec(spec) {
    const s = spec || {};
    return {
      atom_highlights: { ...(s.atom_highlights || {}) },
      bond_highlights: { ...(s.bond_highlights || {}) },
      atom_notes: { ...(s.atom_notes || {}) },
      dummy_labels: { ...(s.dummy_labels || {}) },
    };
  }

  function parseCommonChem(mol) {
    try {
      const parsed = JSON.parse(mol.get_json());
      const m0 = parsed.molecules?.[0];
      return {
        atoms: m0?.atoms || [],
        bonds: m0?.bonds || [],
      };
    } catch {
      return { atoms: [], bonds: [] };
    }
  }

  // Strip [*:1] map numbers into [*] while remembering which atom index had which map number
  function inspectAndStripMapNumbers(smiles) {
    const mol = RDKit.get_mol(smiles);
    if (!mol || !mol.is_valid()) {
      if (mol) mol.delete();
      throw new Error(`RDKit으로 해석할 수 없는 SMILES입니다: ${smiles}`);
    }
    const { atoms, bonds } = parseCommonChem(mol);
    // Find map numbers in SMILES order using regex on dummy/mapped atoms
    const mapByDummyOrder = [];
    const reMap = /\[\*:(\d+)\]/g;
    let m;
    while ((m = reMap.exec(smiles)) !== null) {
      mapByDummyOrder.push(m[1]);
    }
    const dummyMapByIdx = {};
    let dIdx = 0;
    atoms.forEach((a, idx) => {
      if ((a.z ?? 6) === 0) {
        if (dIdx < mapByDummyOrder.length) {
          dummyMapByIdx[idx] = mapByDummyOrder[dIdx];
        }
        dIdx++;
      }
    });

    const cleanSmiles = smiles.replace(/\[\*:\d+\]/g, "[*]");
    const canonical = mol.get_smiles();
    let mw = null;
    try {
      const desc = JSON.parse(mol.get_descriptors());
      if (typeof desc.amw === "number") mw = Math.round(desc.amw * 100) / 100;
      else if (typeof desc.exactmw === "number") mw = Math.round(desc.exactmw * 100) / 100;
    } catch {
      mw = null;
    }
    mol.delete();

    return { atoms, bonds, dummyMapByIdx, cleanSmiles, canonical, mw };
  }

  function computeMetadata(atoms, dummyLabelsByAtomIdx, canonical, mw) {
    let hasGeneric = false;
    let radicalCount = 0;
    let formalCharge = 0;
    const counts = {};
    const genericLabels = [];

    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      const z = a.z ?? 6;
      const rad = a.rad || 0;
      const chg = a.chg || 0;
      const impHs = a.impHs || 0;

      radicalCount += rad;
      formalCharge += chg;

      if (z === 0) {
        hasGeneric = true;
        genericLabels.push(dummyLabelsByAtomIdx[i] || "R");
      } else {
        const sym = ATOMIC_SYMBOLS[z] || `Z${z}`;
        counts[sym] = (counts[sym] || 0) + 1;
        if (impHs > 0) counts.H = (counts.H || 0) + impHs;
      }
    }

    const order = ["C", "H", ...Object.keys(counts).filter((k) => k !== "C" && k !== "H").sort()];
    const parts = [];
    for (const el of order) {
      if (counts[el] > 0) {
        parts.push(el + (counts[el] > 1 ? String(counts[el]) : ""));
      }
    }
    if (genericLabels.length > 0) {
      const gCounts = {};
      for (const g of genericLabels) gCounts[g] = (gCounts[g] || 0) + 1;
      for (const [g, c] of Object.entries(gCounts)) {
        parts.push(`(${g})` + (c > 1 ? String(c) : ""));
      }
    }
    if (formalCharge > 0) parts.push(formalCharge === 1 ? "+" : `+${formalCharge}`);
    else if (formalCharge < 0) parts.push(formalCharge === -1 ? "-" : String(formalCharge));

    return {
      canonical_smiles: canonical,
      formula: parts.join("") || "-",
      molecular_weight: hasGeneric ? null : mw,
      has_generic_atoms: hasGeneric,
      has_radical: radicalCount > 0,
      radical_count: radicalCount,
      formal_charge: formalCharge,
    };
  }

  function buildCxSmilesWithNotes(cleanSmiles, atomNotes, showNotes) {
    if (!showNotes) return cleanSmiles;
    const props = [];
    for (const [idxStr, rawNote] of Object.entries(atomNotes || {})) {
      if (!rawNote) continue;
      // CXSMILES atomProp separator is ':' and '.' — sanitize note safely
      const safe = String(rawNote).replace(/[:|.,]/g, " ").replace(/\s+/g, " ").trim();
      if (safe) {
        props.push(`${idxStr}.atomNote.${safe}`);
      }
    }
    if (props.length === 0) return cleanSmiles;
    return `${cleanSmiles} |atomProp:${props.join(":")}|`;
  }

  function renderMoleculeSvg(smiles, highlightSpec, options) {
    const opts = {
      width: 580,
      height: 360,
      show_position_labels: true,
      show_atom_indices: false,
      show_explicit_h: false,
      show_highlights: true,
      dark_mode: false,
      ...(options || {}),
    };

    const spec = cloneHighlightSpec(highlightSpec);
    const info = inspectAndStripMapNumbers(smiles);
    const { atoms, bonds, dummyMapByIdx, cleanSmiles, canonical, mw } = info;

    const atomLabels = {};
    const dummyLabelsByAtomIdx = {};

    atoms.forEach((a, idx) => {
      const z = a.z ?? 6;
      if (z === 0) {
        const mapNum = dummyMapByIdx[idx];
        let lbl = null;
        if (mapNum && spec.dummy_labels[String(mapNum)]) {
          lbl = spec.dummy_labels[String(mapNum)];
        } else if (spec.dummy_labels[String(idx)]) {
          lbl = spec.dummy_labels[String(idx)];
        } else {
          lbl = "R";
        }
        atomLabels[idx] = lbl;
        dummyLabelsByAtomIdx[idx] = lbl;
        if (!spec.atom_highlights[idx]) {
          spec.atom_highlights[idx] = "substituent";
        }
      }

      const rad = a.rad || 0;
      if (rad > 0) {
        spec.atom_highlights[idx] = "radical";
        if (!spec.atom_notes[idx]) {
          spec.atom_notes[idx] = rad === 1 ? "(rad)" : `(${rad} rad)`;
        }
      } else if ((a.chg || 0) !== 0 && !spec.atom_highlights[idx]) {
        spec.atom_highlights[idx] = "charge";
      }
    });

    const meta = computeMetadata(atoms, dummyLabelsByAtomIdx, canonical, mw);

    // Build CXSMILES with atomNotes so RDKit.js renders position labels cleanly
    const cxSmiles = buildCxSmilesWithNotes(cleanSmiles, spec.atom_notes, opts.show_position_labels);
    let mol = RDKit.get_mol(cxSmiles);
    if (!mol || !mol.is_valid()) {
      if (mol) mol.delete();
      mol = RDKit.get_mol(cleanSmiles);
    }
    if (!mol || !mol.is_valid()) {
      if (mol) mol.delete();
      throw new Error(`RDKit.js 분자 생성 실패: ${smiles}`);
    }

    let drawMol = mol;
    try {
      if (opts.show_explicit_h) {
        const hBlock = mol.add_hs();
        const expanded = RDKit.get_mol(hBlock);
        if (expanded && expanded.is_valid()) {
          drawMol = expanded;
        } else if (expanded) {
          expanded.delete();
        }
      }

      const highlightAtoms = [];
      const highlightAtomColors = {};
      const highlightAtomRadii = {};
      const highlightBonds = [];
      const highlightBondColors = {};
      const usedCategories = [];

      if (opts.show_highlights) {
        for (const [idxStr, cat] of Object.entries(spec.atom_highlights)) {
          const idx = Number(idxStr);
          if (idx >= 0 && idx < atoms.length && HIGHLIGHT_PALETTE[cat]) {
            const pal = HIGHLIGHT_PALETTE[cat];
            highlightAtoms.push(idx);
            highlightAtomColors[idx] = opts.dark_mode ? pal.darkRgb : pal.lightRgb;
            highlightAtomRadii[idx] = cat === "radical" ? 0.42 : 0.34;
            if (!usedCategories.includes(cat)) usedCategories.push(cat);
          }
        }

        bonds.forEach((b, bIdx) => {
          const [a1, a2] = b.atoms || [];
          const c1 = spec.atom_highlights[a1];
          const c2 = spec.atom_highlights[a2];
          if (c1 && c1 === c2 && (c1 === "reference" || c1 === "substituent") && HIGHLIGHT_PALETTE[c1]) {
            const pal = HIGHLIGHT_PALETTE[c1];
            highlightBonds.push(bIdx);
            highlightBondColors[bIdx] = opts.dark_mode ? pal.darkRgb : pal.lightRgb;
          }
        });
      }

      const drawDetails = {
        width: opts.width,
        height: opts.height,
        addStereoAnnotation: true,
        addAtomIndices: Boolean(opts.show_atom_indices),
        dummyIsotopeLabels: false,
        annotationFontScale: 0.72,
        bondLineWidth: 2.0,
        padding: 0.14,
        baseFontSize: 0.65,
        atomLabels,
        atoms: highlightAtoms,
        bonds: highlightBonds,
        highlightAtomColors,
        highlightBondColors,
        highlightAtomRadii,
        backgroundColour: opts.dark_mode ? [0.08, 0.10, 0.14, 1.0] : [1.0, 1.0, 1.0, 1.0],
      };

      if (opts.dark_mode) {
        drawDetails.symbolColour = [0.92, 0.94, 0.98];
        drawDetails.atomColourPalette = {
          6: [0.90, 0.92, 0.96],
          7: [0.45, 0.72, 1.0],
          8: [1.0, 0.48, 0.48],
          9: [0.45, 0.92, 0.62],
          15: [1.0, 0.68, 0.35],
          16: [0.96, 0.88, 0.38],
          17: [0.42, 0.90, 0.56],
          35: [0.95, 0.55, 0.42],
          53: [0.78, 0.52, 0.98],
          0: [0.55, 0.78, 1.0],
        };
      }

      let svg = drawMol.get_svg_with_highlights(JSON.stringify(drawDetails));
      // Ensure dark-mode carbon bonds render clearly on dark canvas
      if (opts.dark_mode) {
        svg = svg.replace(/stroke:#000000/gi, "stroke:#d8e1ee").replace(/fill:#000000/gi, "fill:#e2e8f0");
      }

      const legend = usedCategories.map((cat) => ({
        category: cat,
        color: HIGHLIGHT_PALETTE[cat].hex,
        label: HIGHLIGHT_PALETTE[cat].label,
      }));

      return { svg, meta, legend, highlight_spec: spec };
    } finally {
      if (drawMol !== mol) drawMol.delete();
      mol.delete();
    }
  }

  function renderThumbnailSvg(smiles, dummyLabels, darkMode) {
    const res = renderMoleculeSvg(
      smiles,
      { dummy_labels: dummyLabels || {} },
      {
        width: 260,
        height: 170,
        show_position_labels: true,
        show_highlights: true,
        dark_mode: Boolean(darkMode),
      }
    );
    return res.svg;
  }

  function isGenerativeException(query) {
    const norm = normalizeQuery(query).toLowerCase();
    if (
      /\b(radical|radicals|cation|carbocation|anion|carbanion|enolate|carbene|nitrene|benzyne|aryne)\b|라디칼|양이온|음이온|에놀레이트/i.test(
        norm
      )
    ) {
      return true;
    }
    if (
      /\b(halo|halogen|halogeno|alkyl|aryl|alkoxy|acyl|haloketone|haloester|haloamide|halobenzamide|halobenzene|halophenol|haloaniline)\b|(?<=-)(halo|alkyl|aryl|alkoxy|acyl)/i.test(
        norm
      )
    ) {
      return true;
    }
    if (/^(alpha|beta|gamma)[\s,\-]+(amino|carbonyl|keto|alkoxy|hydroxy|halo|benzamidoyl|amidoyl|unsaturated)/i.test(norm)) {
      return true;
    }
    return false;
  }

  function buildResponse({
    query,
    display_name,
    korean_name,
    category,
    source,
    smiles,
    highlight_spec,
    breakdown,
    explanation,
    mechanism_tip,
    related_raw,
    options,
    pubchem_cid = null,
    iupac_name = null,
    xlogp = null,
    tpsa = null,
  }) {
    const rendered = renderMoleculeSvg(smiles, highlight_spec, options);
    const related = [];
    for (const item of related_raw || []) {
      try {
        related.push({
          name: item.name,
          subtitle: item.subtitle || "",
          smiles: item.smiles,
          dummy_labels: item.dummy_labels || {},
          query: item.query || item.name,
          svg: renderThumbnailSvg(item.smiles, item.dummy_labels, options?.dark_mode),
        });
      } catch {
        // skip invalid thumbnail
      }
    }

    return {
      query,
      display_name,
      korean_name: korean_name || null,
      category,
      source,
      smiles,
      ...rendered.meta,
      pubchem_cid: pubchem_cid || null,
      pubchem_url: pubchem_cid ? `https://pubchem.ncbi.nlm.nih.gov/compound/${pubchem_cid}` : null,
      iupac_name: iupac_name || null,
      xlogp: typeof xlogp === "number" ? xlogp : null,
      tpsa: typeof tpsa === "number" ? tpsa : null,
      svg: rendered.svg,
      legend: rendered.legend,
      breakdown: breakdown || [],
      explanation: explanation || "",
      mechanism_tip: mechanism_tip || null,
      related,
      highlight_spec: rendered.highlight_spec,
    };
  }

  // ==================== 1. CURATED LIBRARY ====================
  function tryCurated(query, options) {
    const norm = normalizeQuery(query).toLowerCase();
    const compact = norm.replace(/[\s\-_]+/g, "");

    for (const entry of DATA.CURATED_ENTRIES) {
      for (const alias of entry.aliases) {
        const aNorm = normalizeQuery(alias).toLowerCase();
        if (norm === aNorm || compact === aNorm.replace(/[\s\-_]+/g, "")) {
          return buildResponse({
            query,
            display_name: entry.display_name,
            korean_name: entry.korean_name,
            category: entry.category,
            source: "로컬 유기화학 라이브러리 (RDKit.js)",
            smiles: entry.smiles,
            highlight_spec: {
              atom_highlights: entry.atom_highlights || {},
              atom_notes: entry.atom_notes || {},
              dummy_labels: entry.dummy_labels || {},
            },
            breakdown: entry.breakdown || [],
            explanation: entry.explanation,
            mechanism_tip: entry.mechanism_tip,
            related_raw: entry.related || [],
            options,
          });
        }
      }
    }
    return null;
  }

  // ==================== 2. SUBSTITUTED AROMATIC RULE PARSER ====================
  function findSixRingContainingZero(atoms, bonds) {
    const adj = Array.from({ length: atoms.length }, () => []);
    for (const b of bonds) {
      const [u, v] = b.atoms;
      adj[u].push(v);
      adj[v].push(u);
    }
    // Find a simple 6-cycle containing atom 0
    const path = [0];
    function dfs(curr) {
      if (path.length === 6) {
        return adj[curr].includes(0);
      }
      for (const nxt of adj[curr]) {
        if (!path.includes(nxt)) {
          path.push(nxt);
          if (dfs(nxt)) return true;
          path.pop();
        }
      }
      return false;
    }
    if (dfs(0)) return { ring: path, adj };
    return { ring: [], adj };
  }

  function assembleDisubstitutedBenzene(parentGroupSmiles, subSmiles, posName, dummyLabel, subNote) {
    let smi;
    if (posName === "ortho") smi = `c1(${parentGroupSmiles})c(${subSmiles})cccc1`;
    else if (posName === "meta") smi = `c1(${parentGroupSmiles})cc(${subSmiles})ccc1`;
    else smi = `c1(${parentGroupSmiles})ccc(${subSmiles})cc1`;

    const info = inspectAndStripMapNumbers(smi);
    const { ring, adj } = findSixRingContainingZero(info.atoms, info.bonds);
    const ringSet = new Set(ring);

    function collectBranch(startRingAtom) {
      const visited = new Set();
      const stack = (adj[startRingAtom] || []).filter((n) => !ringSet.has(n));
      while (stack.length > 0) {
        const cur = stack.pop();
        if (visited.has(cur) || ringSet.has(cur)) continue;
        visited.add(cur);
        for (const nbr of adj[cur] || []) {
          if (!ringSet.has(nbr) && !visited.has(nbr)) stack.push(nbr);
        }
      }
      return Array.from(visited).sort((a, b) => a - b);
    }

    const ipsoIdx = 0;
    const parentAtoms = collectBranch(ipsoIdx);

    let subRingIdx = null;
    let subAtoms = [];
    for (const rIdx of ring) {
      if (rIdx === ipsoIdx) continue;
      const branch = collectBranch(rIdx);
      if (branch.length > 0) {
        subRingIdx = rIdx;
        subAtoms = branch;
        break;
      }
    }

    const atom_highlights = { [ipsoIdx]: "reference" };
    for (const idx of parentAtoms) atom_highlights[idx] = "reference";
    for (const idx of subAtoms) atom_highlights[idx] = "substituent";
    if (subRingIdx !== null) atom_highlights[subRingIdx] = "position";

    const posNum = { ortho: "2", meta: "3", para: "4" }[posName];
    const atom_notes = { [ipsoIdx]: "ipso(1)" };
    if (subRingIdx !== null) atom_notes[subRingIdx] = `${posName}(${posNum})`;
    if (subAtoms.length > 0 && subNote) atom_notes[subAtoms[0]] = subNote;

    return {
      smi,
      spec: {
        atom_highlights,
        atom_notes,
        dummy_labels: dummyLabel ? { "1": dummyLabel } : {},
      },
    };
  }

  function trySubstitutedAromatic(query, options) {
    const norm = normalizeQuery(query).toLowerCase();
    const m = norm.match(/^(ortho|meta|para|o|m|p|2|3|4)[\s\-]+(.+)$/);
    if (!m) return null;

    const [posName, posNum, posDesc] = POSITION_ALIASES[m[1]];
    const rest = m[2].trim();

    const scaffoldKeys = Object.keys(DATA.AROMATIC_SCAFFOLDS).sort((a, b) => b.length - a.length);
    const subKeys = Object.keys(DATA.SUBSTITUENTS).sort((a, b) => b.length - a.length);

    let matchedScaffold = null;
    let subPart = null;
    for (const sc of scaffoldKeys) {
      if (rest.endsWith(sc)) {
        const prefix = rest.slice(0, rest.length - sc.length).trim().replace(/-+$/, "");
        if (prefix) {
          matchedScaffold = sc;
          subPart = prefix;
          break;
        }
      }
    }
    if (!matchedScaffold || !subPart) return null;

    const matchedSub = subKeys.find((sk) => subPart === sk);
    if (!matchedSub) return null;

    const scInfo = DATA.AROMATIC_SCAFFOLDS[matchedScaffold];
    const subInfo = DATA.SUBSTITUENTS[matchedSub];
    const { smi, spec } = assembleDisubstitutedBenzene(
      scInfo.group_smiles,
      subInfo.smiles,
      posName,
      subInfo.dummy_label,
      subInfo.note
    );

    const displayName = scInfo.display.includes(" ")
      ? `${posName}-${matchedSub} ${scInfo.display}`
      : `${posName}-${matchedSub}${scInfo.display}`;
    const koPos = { ortho: "오르토", meta: "메타", para: "파라" }[posName];
    const koreanName = `${koPos}-${matchedSub} ${scInfo.ko}`;

    const relatedRaw = [];
    for (const [altPos, altDesc] of [["ortho", "1,2-위치"], ["meta", "1,3-위치"], ["para", "1,4-위치"]]) {
      if (altPos === posName) continue;
      const alt = assembleDisubstitutedBenzene(
        scInfo.group_smiles,
        subInfo.smiles,
        altPos,
        subInfo.dummy_label,
        subInfo.note
      );
      const altQuery = `${altPos}-${matchedSub}${scInfo.display}`;
      relatedRaw.push({
        name: altQuery,
        subtitle: `위치 이성질체 (${altDesc})`,
        smiles: alt.smi,
        dummy_labels: subInfo.dummy_label ? { "1": subInfo.dummy_label } : {},
        query: altQuery,
      });
    }

    return buildResponse({
      query,
      display_name: displayName,
      korean_name: koreanName,
      category: "치환 방향족 화합물 (위치 규칙 해석)",
      source: "로컬 방향족 규칙 파서 (RDKit.js)",
      smiles: smi,
      highlight_spec: spec,
      breakdown: [
        { part: scInfo.display, meaning: `벤젠 고리 1번(ipso)에 ${scInfo.ref_desc}가 붙은 모핵 구조`, role: "scaffold" },
        { part: `${posName}- (${posNum}-)`, meaning: posDesc, role: "position" },
        { part: `${matchedSub}-`, meaning: subInfo.desc, role: "substituent" },
      ],
      explanation: `${scInfo.ko}(${scInfo.display})의 기준 작용기(${scInfo.ref_desc}, 1번 ipso 위치)에 대해 ${posName}(${posNum}번) 위치에 ${subInfo.desc}가 결합한 이치환 벤젠 유도체입니다.`,
      mechanism_tip: "방향족 치환 위치 기억법: 기준 작용기(ipso, 1번)를 기준으로 2번=ortho(바로 옆), 3번=meta(한 칸 건너), 4번=para(정반대)입니다.",
      related_raw: relatedRaw,
      options,
    });
  }

  // ==================== 3. EXTERNAL OPSIN & PUBCHEM APIS ====================
  async function fetchWithTimeout(url, timeoutMs = 7000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchOpsin(name) {
    try {
      const resp = await fetchWithTimeout(`https://opsin.ch.cam.ac.uk/opsin/${encodeURIComponent(name)}.json`, 7000);
      if (resp.ok) {
        const data = await resp.json();
        if (data.status === "SUCCESS" && data.smiles) return data;
      }
    } catch {
      return null;
    }
    return null;
  }

  const pubchemCache = new Map();

  async function fetchPubchem(name) {
    const key = String(name || "").trim().toLowerCase();
    if (!key) return null;
    if (pubchemCache.has(key)) return pubchemCache.get(key);
    try {
      const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(
        name.trim()
      )}/property/IsomericSMILES,CanonicalSMILES,ConnectivitySMILES,IUPACName,XLogP,TPSA/JSON`;
      const resp = await fetchWithTimeout(url, 7000);
      if (resp.ok) {
        const data = await resp.json();
        const props = data?.PropertyTable?.Properties;
        if (props && props.length > 0) {
          const p = props[0];
          const smi = p.IsomericSMILES || p.SMILES || p.CanonicalSMILES || p.ConnectivitySMILES;
          if (smi) {
            const hit = {
              cid: p.CID || null,
              smiles: smi,
              iupac: p.IUPACName || null,
              xlogp: typeof p.XLogP === "number" ? p.XLogP : null,
              tpsa: typeof p.TPSA === "number" ? p.TPSA : null,
            };
            pubchemCache.set(key, hit);
            return hit;
          }
        }
      }
    } catch {
      return null;
    }
    pubchemCache.set(key, null);
    return null;
  }

  async function autocompleteCompounds(prefix) {
    const raw = String(prefix || "").trim();
    if (raw.length < 2) return [];
    const low = normalizeQuery(raw).toLowerCase();

    // 1. Local generative/radical suggestions
    const localHits = [];
    const seen = new Set();
    for (const e of DATA.CURATED_ENTRIES) {
      const match =
        e.display_name.toLowerCase().includes(low) ||
        (e.korean_name && e.korean_name.toLowerCase().includes(low)) ||
        e.aliases.some((a) => normalizeQuery(a).toLowerCase().includes(low));
      if (match && !seen.has(e.aliases[0].toLowerCase())) {
        seen.add(e.aliases[0].toLowerCase());
        localHits.push({
          label: e.display_name,
          query: e.aliases[0],
          tag: "생성(라디칼/일반화)",
          kind: "local",
        });
        if (localHits.length >= 3) break;
      }
    }

    // 2. PubChem Autocomplete API (official, free, CORS-enabled)
    const pubchemHits = [];
    const engPrefix = DATA.KOREAN_ALIASES[raw] || raw;
    if (/^[a-zA-Z0-9,\-\s'()]+$/.test(engPrefix)) {
      try {
        const url = `https://pubchem.ncbi.nlm.nih.gov/rest/autocomplete/compound/${encodeURIComponent(
          engPrefix
        )}/json?limit=6`;
        const resp = await fetchWithTimeout(url, 3500);
        if (resp.ok) {
          const data = await resp.json();
          const terms = data?.dictionary_terms?.compound || [];
          for (const t of terms) {
            const k = t.toLowerCase();
            if (!seen.has(k)) {
              seen.add(k);
              pubchemHits.push({
                label: t,
                query: t,
                tag: "PubChem",
                kind: "pubchem",
              });
            }
          }
        }
      } catch {
        // ignore network hiccup
      }
    }

    return [...localHits, ...pubchemHits].slice(0, 8);
  }

  async function runBatched(items, batchSize, delayMs, worker, onProgress) {
    const results = [];
    for (let i = 0; i < items.length; i += batchSize) {
      const slice = items.slice(i, i + batchSize);
      const batchRes = await Promise.all(slice.map((item) => worker(item)));
      results.push(...batchRes);
      if (typeof onProgress === "function") {
        onProgress(Math.min(i + slice.length, items.length), items.length);
      }
      if (i + batchSize < items.length && delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
    return results;
  }

  async function tryExternalApis(query, options) {
    const norm = normalizeQuery(query);
    const engQuery = DATA.KOREAN_ALIASES[norm.trim()] || norm;

    // Smart generic 'halo' -> 'astato' ([At]) -> dummy X substitution
    if (/\bhalo|(?<=-)halo/i.test(engQuery)) {
      const probeQuery = engQuery.replace(/halo/gi, "astato");
      const opsin = await fetchOpsin(probeQuery);
      if (opsin?.smiles && opsin.smiles.includes("[At]")) {
        const genericSmi = opsin.smiles.replace(/\[At\]/g, "[*:1]");
        return buildResponse({
          query,
          display_name: query.trim(),
          korean_name: null,
          category: "일반화 할로겐 화합물 (OPSIN + Markush 변환)",
          source: "OPSIN + 일반화 치환기(X) 변환",
          smiles: genericSmi,
          highlight_spec: { dummy_labels: { "1": "X" } },
          breakdown: [
            { part: "halo → X", meaning: "일반화 할로겐 위치에 X (F, Cl, Br, I) 기호를 매핑했습니다.", role: "substituent" },
            { part: engQuery, meaning: "OPSIN IUPAC 파서로 전체 골격과 치환 위치를 해석했습니다.", role: "scaffold" },
          ],
          explanation: `'${query}'의 골격을 IUPAC 명명법으로 해석하고, 할로겐(halo) 자리를 일반화 치환기 X로 표시했습니다.`,
          mechanism_tip: null,
          related_raw: [],
          options,
        });
      }
    }

    // Try PubChem first in browser (full CORS support, stereochemistry, CID, XLogP, TPSA)
    const pubchem = await fetchPubchem(engQuery);
    if (pubchem?.smiles) {
      const cid = pubchem.cid;
      const breakdown = [
        {
          part: cid ? `PubChem CID ${cid}` : engQuery,
          meaning: "PubChem 공식 데이터베이스에서 입체화학이 포함된 실제 화합물 구조를 조회했습니다.",
          role: "scaffold",
        },
      ];
      if (pubchem.iupac) breakdown.push({ part: "공식 IUPAC 명칭", meaning: pubchem.iupac, role: "info" });
      return buildResponse({
        query,
        display_name: engQuery,
        korean_name: engQuery !== norm ? query : null,
        category: "PubChem 등록 화합물",
        source: cid ? `PubChem API (CID ${cid})` : "PubChem API",
        smiles: pubchem.smiles,
        highlight_spec: {},
        breakdown,
        explanation: cid
          ? `PubChem 공식 데이터베이스(CID ${cid})에서 '${engQuery}'의 실제 구조를 불러와 RDKit.js로 렌더링했습니다.`
          : `PubChem에서 '${engQuery}' 구조를 조회하여 RDKit.js로 렌더링했습니다.`,
        mechanism_tip: null,
        related_raw: [],
        options,
        pubchem_cid: cid,
        iupac_name: pubchem.iupac,
        xlogp: pubchem.xlogp,
        tpsa: pubchem.tpsa,
      });
    }

    const opsin = await fetchOpsin(engQuery);
    if (opsin?.smiles) {
      return buildResponse({
        query,
        display_name: engQuery,
        korean_name: engQuery !== norm ? query : null,
        category: "표준 유기화합물 (IUPAC)",
        source: "OPSIN IUPAC 파서",
        smiles: opsin.smiles,
        highlight_spec: {},
        breakdown: [
          { part: engQuery, meaning: "OPSIN IUPAC 명명법 파서가 이름에서 직접 구조(SMILES)를 생성했습니다.", role: "scaffold" },
        ],
        explanation: `'${engQuery}'의 IUPAC/체계명을 OPSIN 파서로 해석하여 RDKit.js로 시각화했습니다.`,
        mechanism_tip: null,
        related_raw: [],
        options,
      });
    }

    return null;
  }

  // ==================== 4. OPTIONAL AI FALLBACK ====================
  async function callLlmJson(prompt, provider, apiKey) {
    if (!provider || !apiKey) return null;
    try {
      if (provider === "gemini") {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        return JSON.parse(data.candidates[0].content.parts[0].text);
      }
      if (provider === "openai") {
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [{ role: "user", content: prompt }],
          }),
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        return JSON.parse(data.choices[0].message.content);
      }
    } catch {
      return null;
    }
    return null;
  }

  async function callLlmVisionJson(prompt, base64Images, provider, apiKey) {
    if (!provider || !apiKey || !Array.isArray(base64Images) || base64Images.length === 0) return null;
    try {
      if (provider === "gemini") {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        const parts = [{ text: prompt }];
        for (const b64 of base64Images) {
          parts.push({ inline_data: { mime_type: "image/jpeg", data: b64 } });
        }
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
          }),
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        return JSON.parse(data.candidates[0].content.parts[0].text);
      }
      if (provider === "openai") {
        const content = [{ type: "text", text: prompt }];
        for (const b64 of base64Images) {
          content.push({
            type: "image_url",
            image_url: { url: `data:image/jpeg;base64,${b64}`, detail: "high" },
          });
        }
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [{ role: "user", content }],
          }),
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        return JSON.parse(data.choices[0].message.content);
      }
    } catch {
      return null;
    }
    return null;
  }

  async function tryAiFallback(query, options, aiProvider, aiApiKey) {
    if (!aiProvider || !aiApiKey) return null;
    const prompt =
      'You are an expert organic chemistry assistant. Given a chemical name, reactive intermediate, radical, or generic Markush term, return ONLY valid JSON: ' +
      '{"display_name": str, "korean_name": str, "category": str, "smiles": str, "dummy_labels": {"1": "X" or "R"}, "explanation": str (Korean), "mechanism_tip": str (Korean), "breakdown": [{"part": str, "meaning": str (Korean), "role": "scaffold"|"position"|"substituent"|"radical"|"charge"|"info"}]}. ' +
      'SMILES MUST be valid RDKit SMILES. Use [CH], [CH2], [NH], [O], [c] for radical centers and [*:1], [*:2] with dummy_labels for generic X/R/Ar groups.\n\n' +
      `Compound query: ${query}`;

    const parsed = await callLlmJson(prompt, aiProvider, aiApiKey);
    if (!parsed?.smiles) return null;

    const testMol = RDKit.get_mol(parsed.smiles.replace(/\[\*:\d+\]/g, "[*]"));
    if (!testMol || !testMol.is_valid()) {
      if (testMol) testMol.delete();
      return null;
    }
    testMol.delete();

    return buildResponse({
      query,
      display_name: parsed.display_name || query,
      korean_name: parsed.korean_name || null,
      category: parsed.category || "AI 해석 구조",
      source: `AI 해석 (${aiProvider.toUpperCase()}) + RDKit.js 검증`,
      smiles: parsed.smiles,
      highlight_spec: { dummy_labels: parsed.dummy_labels || {} },
      breakdown: parsed.breakdown || [],
      explanation: parsed.explanation || "",
      mechanism_tip: parsed.mechanism_tip || null,
      related_raw: [],
      options,
    });
  }

  async function resolveCompound(query, inputMode = "auto", options = {}, aiProvider = "", aiApiKey = "") {
    await initRDKit();
    const cleaned = String(query || "").trim();
    if (!cleaned) throw new Error("화합물 이름 또는 SMILES를 입력해 주세요.");

    if (inputMode === "smiles" || (inputMode === "auto" && looksLikeSmiles(cleaned))) {
      return buildResponse({
        query: cleaned,
        display_name: cleaned,
        korean_name: null,
        category: "SMILES 직접 입력",
        source: "SMILES 직접 파싱 (RDKit.js)",
        smiles: cleaned,
        highlight_spec: {},
        breakdown: [
          { part: "SMILES", meaning: "입력하신 SMILES 문자열을 RDKit.js로 직접 렌더링했습니다. 라디칼과 전하가 있으면 자동 강조됩니다.", role: "info" },
        ],
        explanation: "SMILES 코드를 직접 해석해 2D 구조식으로 그렸습니다.",
        mechanism_tip: null,
        related_raw: [],
        options,
      });
    }

    // Routing strategy:
    // A) Radical / reaction intermediate / generic Markush (halo, alkyl, alpha-...) -> Generative engine first!
    // B) All standard real compounds (reagents, substrates, products, CAS, IUPAC) -> PubChem API first, then local fallback!
    if (isGenerativeException(cleaned)) {
      const curated = tryCurated(cleaned, options);
      if (curated) return curated;

      const aromatic = trySubstitutedAromatic(cleaned, options);
      if (aromatic) return aromatic;

      const external = await tryExternalApis(cleaned, options);
      if (external) return external;

      const aiRes = await tryAiFallback(cleaned, options, aiProvider, aiApiKey);
      if (aiRes) return aiRes;
    } else {
      // 1. PubChem-First (exact real compound with CID, IsomericSMILES, IUPAC, XLogP, TPSA)
      const external = await tryExternalApis(cleaned, options);
      if (external) {
        // Enrich with local positional explanation & isomers if it is a disubstituted aromatic (e.g. meta-nitrobenzoic acid, 2-bromobenzamide)
        const aromExtra = trySubstitutedAromatic(cleaned, options);
        if (aromExtra) {
          external.breakdown = [...aromExtra.breakdown, ...external.breakdown];
          external.related = aromExtra.related;
          external.mechanism_tip = aromExtra.mechanism_tip;
          if (!external.korean_name && aromExtra.korean_name) {
            external.korean_name = aromExtra.korean_name;
          }
        }
        // Enrich with Korean explanation from reagent dictionary if available
        const normLow = normalizeQuery(cleaned).toLowerCase();
        const dictHit = DATA.PAPER_COMPOUND_DICT.find(
          (it) =>
            it.aliases.some((a) => normalizeQuery(a).toLowerCase() === normLow) ||
            it.name.toLowerCase() === normLow
        );
        if (dictHit) {
          if (!external.korean_name && dictHit.korean_name) external.korean_name = dictHit.korean_name;
          external.explanation = `${dictHit.explanation} (${external.source})`;
        }
        return external;
      }

      // 2. Offline/fallback: curated -> aromatic rules -> local paper dictionary -> AI
      const curated = tryCurated(cleaned, options);
      if (curated) return curated;

      const aromatic = trySubstitutedAromatic(cleaned, options);
      if (aromatic) return aromatic;

      const normLow = normalizeQuery(cleaned).toLowerCase();
      for (const item of DATA.PAPER_COMPOUND_DICT) {
        if (item.aliases.some((a) => normalizeQuery(a).toLowerCase() === normLow) || item.name.toLowerCase() === normLow) {
          return buildResponse({
            query: cleaned,
            display_name: item.name,
            korean_name: item.korean_name || null,
            category: DATA.ROLE_LABELS[item.role] || "유기화합물",
            source: "내장 유기화학 시약/골격 사전",
            smiles: item.smiles,
            highlight_spec: { dummy_labels: item.dummy_labels || {} },
            breakdown: [{ part: item.name, meaning: item.explanation, role: item.role === "reagent" ? "substituent" : "scaffold" }],
            explanation: item.explanation,
            mechanism_tip: null,
            related_raw: [],
            options,
          });
        }
      }

      const aiRes = await tryAiFallback(cleaned, options, aiProvider, aiApiKey);
      if (aiRes) return aiRes;
    }

    throw new Error(
      `'${cleaned}' 구조를 PubChem과 로컬 엔진에서 찾지 못했습니다. 철자를 확인하거나(자동완성 참고), 우측 상단 [AI 설정]에 Gemini/OpenAI API 키를 입력해 보세요.`
    );
  }

  // ==================== 5. PAPER PDF & TEXT STRUCTURE EXTRACTOR ====================
  function cleanPaperText(text) {
    let s = String(text || "")
      .replace(/[\u2010\u2011\u2012\u2013\u2212]/g, "-")
      .replace(/([A-Za-z0-9αβγ])-\s*\n\s*([A-Za-z])/g, "$1-$2")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n");
    return s.trim();
  }

  async function extractTextFromPdfFile(file) {
    if (!window.pdfjsLib) {
      throw new Error("PDF.js 라이브러리가 로드되지 않았습니다.");
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      const pageText = tc.items.map((it) => it.str + (it.hasEOL ? "\n" : " ")).join("");
      pages.push(pageText);
    }
    return {
      text: cleanPaperText(pages.join("\n\n")),
      pageCount: pdf.numPages,
    };
  }

  function findContextSnippet(text, regex) {
    const gFlags = regex.flags.includes("g") ? regex.flags : regex.flags + "g";
    const re = new RegExp(regex.source, gFlags);
    let count = 0;
    let firstMatch = null;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (count === 0) firstMatch = m;
      count++;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (!firstMatch) return { count: 0, snippet: "" };

    const start = firstMatch.index;
    const end = start + firstMatch[0].length;
    const leftBound = Math.max(text.lastIndexOf(".", start), text.lastIndexOf("\n", start));
    const left = leftBound !== -1 ? leftBound + 1 : Math.max(0, start - 90);
    const dotRight = text.indexOf(".", end);
    const nlRight = text.indexOf("\n", end);
    const rightCandidates = [dotRight, nlRight].filter((i) => i !== -1);
    const right = rightCandidates.length > 0 ? Math.min(...rightCandidates) + 1 : Math.min(text.length, end + 110);

    let snippet = text.slice(left, right).replace(/\s+/g, " ").trim();
    if (snippet.length > 190) {
      const relStart = Math.max(0, start - left - 60);
      snippet = (relStart > 0 ? "…" : "") + snippet.slice(relStart, relStart + 185).trim() + "…";
    }
    return { count, snippet };
  }

  function inferCuratedRole(entry) {
    const cat = entry.category || "";
    const name = (entry.display_name || "").toLowerCase();
    if (/라디칼|양이온|음이온|중간체/.test(cat) || /radical|cation|enolate/.test(name)) {
      return "radical";
    }
    return "substrate";
  }

  function parsePageRange(spec, maxPages) {
    const raw = String(spec || "1-4").trim();
    const pages = new Set();
    for (const part of raw.split(",")) {
      const p = part.trim();
      if (!p) continue;
      const range = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (range) {
        const start = Math.max(1, Math.min(Number(range[1]), maxPages));
        const end = Math.max(start, Math.min(Number(range[2]), maxPages));
        for (let i = start; i <= end && pages.size < 6; i++) pages.add(i);
      } else if (/^\d+$/.test(p)) {
        const num = Number(p);
        if (num >= 1 && num <= maxPages && pages.size < 6) pages.add(num);
      }
    }
    if (pages.size === 0) {
      for (let i = 1; i <= Math.min(4, maxPages); i++) pages.add(i);
    }
    return Array.from(pages).sort((a, b) => a - b);
  }

  async function renderPdfPagesToImages(file, pageSpec = "1-4") {
    if (!window.pdfjsLib) throw new Error("PDF.js 라이브러리가 로드되지 않았습니다.");
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageNums = parsePageRange(pageSpec, pdf.numPages);
    const images = [];

    for (const num of pageNums) {
      const page = await pdf.getPage(num);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      images.push(dataUrl.split(",")[1]);
    }
    return { images, analyzedPages: pageNums };
  }

  const INVALID_LABEL_RE =
    /^(?:1H|2H|13C|15N|19F|31P|2D|3D|1e|2e|1s|2s|2p|3p|3d|4f|\d+(?:mg|mL|ml|uL|ul|kg|hr|min|sec|eq|equiv|mol|mmol|umol|nm|mm|cm|kV|eV|Hz|MHz|GHz|bar|atm|wt|vol|M|N|K|C))$/;

  const STOP_PRECEDING_WORDS = new Set([
    "of", "from", "with", "to", "in", "by", "as", "and", "or", "the", "a", "an",
    "for", "using", "via", "into", "afforded", "gave", "yielded", "furnished",
    "provided", "produced", "generated", "formed", "delivered", "isolated",
    "prepared", "synthesized", "synthesis", "preparation", "compound", "product",
    "substrate", "intermediate", "derivative", "derivatives", "such",
    "namely", "example", "examples", "including", "obtained", "converted",
    "nucleophilic", "electrophilic", "corresponding", "desired", "target",
    "substituted", "unsubstituted", "various", "novel", "key", "major", "minor",
    "free", "cyclic", "acyclic", "aromatic", "aliphatic", "primary", "secondary", "tertiary",
  ]);

  function isValidCompoundLabel(lbl) {
    const s = String(lbl || "").trim();
    if (!s || s.length > 6) return false;
    if (INVALID_LABEL_RE.test(s)) return false;
    return /^(?:\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})$/.test(s);
  }

  function cleanExtractedChemPhrase(raw) {
    const s = String(raw || "").replace(/^[ \t\r\n.,;:()[\]{}"']+|[ \t\r\n.,;:()[\]{}"']+$/g, "");
    if (!s) return "";
    const tokens = s.split(/\s+/);
    const kept = [];
    for (let i = tokens.length - 1; i >= 0; i--) {
      const low = tokens[i].toLowerCase().replace(/[.,;:]+$/g, "");
      if (STOP_PRECEDING_WORDS.has(low)) break;
      kept.push(tokens[i]);
      if (kept.length >= 5) break;
    }
    const candidate = kept
      .reverse()
      .join(" ")
      .replace(/^[ \t\r\n.,;:()[\]{}"']+|[ \t\r\n.,;:()[\]{}"']+$/g, "");
    if (candidate.length < 5 || !/[a-zA-Z]{4,}/.test(candidate)) return "";
    const chemHint =
      /(?:amide|one|ol|al|ane|ene|yne|ate|ite|ide|ine|acid|ester|ketone|ether|radical|benzene|phenyl|benzyl|benzoyl|indole|indolin|pyridine|pyrrole|furan|thiophene|quinoline|lactam|lactone|nitrile|silane|borane|urea|oxime|hydraz|azo|nitro|chloro|bromo|iodo|fluoro|halo|methyl|ethyl|propyl|butyl|methoxy|ethoxy|amino|hydroxy|\d+-|N-|N,N-|o-|m-|p-|ortho-|meta-|para-|alpha-|beta-|α-|β-)/i;
    return chemHint.test(candidate) ? candidate : "";
  }

  function extractNumberedCompounds(text) {
    const found = [];
    const seenLabels = new Set();

    // Pattern 1: "<chemical name> (10a)" or "<chemical name> (12a)."
    const parenRe = /\((\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})\)/g;
    let m;
    while ((m = parenRe.exec(text)) !== null) {
      const label = m[1];
      if (!isValidCompoundLabel(label) || seenLabels.has(label)) continue;
      const winStart = Math.max(0, m.index - 110);
      const before = text.slice(winStart, m.index);
      const parts = before.split(/(?:\n|\.\s+|;\s+|:\s+|,\s+)/);
      const chunk = parts[parts.length - 1] || before;
      const name = cleanExtractedChemPhrase(chunk);
      if (name) {
        seenLabels.add(label);
        const { snippet } = findContextSnippet(text, new RegExp(`\\(${escapeRegex(label)}\\)`, "g"));
        found.push({ label, name, snippet });
      }
    }

    // Pattern 2: "Compound 10a: <chemical name>" or "10a: <chemical name>"
    const colonRe = /(?:^|\n|\.\s+)(?:Compound\s+)?(\d{1,3}[a-z]{1,2}'?|S\d{1,3}[a-z]{0,2})\s*:\s*([^\n.;]{5,90})/gi;
    while ((m = colonRe.exec(text)) !== null) {
      const label = m[1];
      if (!isValidCompoundLabel(label) || seenLabels.has(label)) continue;
      const name = cleanExtractedChemPhrase(m[2]);
      if (name) {
        seenLabels.add(label);
        const { snippet } = findContextSnippet(text, new RegExp(`\\b${escapeRegex(label)}\\s*:`, "g"));
        found.push({ label, name, snippet });
      }
    }

    return found;
  }

  function findAdjacentLabel(text, matchedPhrase) {
    if (!matchedPhrase) return null;
    const pat = new RegExp(
      `${escapeRegex(matchedPhrase)}s?\\s*(?:\\(\\s*(\\d{1,3}[a-z]{1,2}'?|S\\d{1,3}[a-z]{0,2})\\s*\\)|\\s+(\\d{1,3}[a-z]{1,2}'?))(?![A-Za-z0-9])`,
      "i"
    );
    const m = pat.exec(text);
    if (m) {
      const lbl = m[1] || m[2];
      if (lbl && isValidCompoundLabel(lbl)) return lbl;
    }
    return null;
  }

  function extractIupacCandidates(text) {
    const suffixes =
      "benzamide|benzamides|benzoic acid|benzaldehyde|aniline|phenol|toluene|anisole|" +
      "acetophenone|styrene|benzonitrile|nitrobenzene|acetanilide|benzene|" +
      "pyridine|indole|quinoline|isoquinoline|pyrrole|furan|thiophene|carbazole|" +
      "oxindole|isoindolinone|phenanthridinone|lactam|lactone|ketone|ester|amide|" +
      "aldehyde|amine|alcohol|bromide|chloride|iodide|fluoride|nitrile|silane|borane|" +
      "acrylate|alkene|alkyne|epoxide|cyclohexanone|cyclopentanone|formamide|acetamide|" +
      "urea|hydroxylamine|radical";
    const locant =
      "(?:[0-9]+'?|N'?|O'?|S'?|C'?|[RSEZ]|o|m|p|ortho|meta|para|" +
      "tert|sec|iso|cis|trans|alpha|beta|gamma|delta|α|β|γ|δ)";
    const prefixUnit = `\\(?${locant}(?:,${locant})*\\)?-`;
    const re = new RegExp(
      `(?<![A-Za-z0-9,\\-'])(?:${prefixUnit})+[a-zA-Z0-9,\\-'\\(\\)]{2,45}(?:${suffixes})(?![A-Za-z0-9])`,
      "gi"
    );
    const seen = new Map();
    let m;
    while ((m = re.exec(text)) !== null) {
      let cleaned = m[0].replace(/^[.,;:()[\]{}]+|[.,;:()[\]{}]+$/g, "");
      if (/(amides|radicals|ketones|esters|anilines|phenols|styrenes|indoles|lactams)$/i.test(cleaned)) {
        cleaned = cleaned.slice(0, -1);
      }
      const key = cleaned.toLowerCase();
      if (!seen.has(key) && cleaned.length >= 6) {
        seen.set(key, cleaned);
      }
    }
    return Array.from(seen.values());
  }

  async function extractStructuresFromPaper({
    text,
    filename = "붙여넣은 논문 텍스트",
    pageCount = 1,
    pdfFile = null,
    darkMode = false,
    includeSolvents = true,
    useAi = false,
    useVision = false,
    visionPages = "1-4",
    aiProvider = "",
    aiApiKey = "",
    onProgress = null,
  }) {
    await initRDKit();
    const cleanedText = cleanPaperText(text);
    if ((!cleanedText || cleanedText.length < 10) && !(useVision && pdfFile)) {
      throw new Error("분석할 논문 텍스트가 비어 있거나 너무 짧습니다. (스캔된 이미지 PDF라면 'PDF Scheme 그림도 AI로 분석' 옵션을 사용해 보세요.)");
    }

    const normText = normalizeQuery(cleanedText);
    const renderOpts = {
      width: 340,
      height: 215,
      show_position_labels: true,
      show_highlights: true,
      dark_mode: Boolean(darkMode),
    };

    const cardsByKey = new Map();
    const matchedLower = new Set();
    let usedAi = false;
    let visionPagesAnalyzed = [];

    function addCardIfNew(card) {
      const dummySig = Object.entries(card.highlight_spec?.dummy_labels || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join(",");
      const key = `${card.canonical_smiles}|${dummySig}`;
      if (!cardsByKey.has(key)) {
        cardsByKey.set(key, card);
      } else {
        const existing = cardsByKey.get(key);
        existing.mentions = Math.max(existing.mentions, card.mentions);
        if (card.compound_label && !existing.compound_label) {
          existing.compound_label = card.compound_label;
        } else if (
          card.compound_label &&
          existing.compound_label &&
          !existing.compound_label.split(", ").includes(card.compound_label)
        ) {
          existing.compound_label = `${existing.compound_label}, ${card.compound_label}`;
        }
      }
    }

    const unresolved = [];

    // 0. Numbered compounds in Experimental/SI/body text: PubChem-first for real compounds, generative engine for radical/Markush exceptions!
    const numberedPairs = extractNumberedCompounds(normText).slice(0, 25);
    if (numberedPairs.length > 0) {
      if (typeof onProgress === "function") {
        onProgress(`번호 화합물 (${numberedPairs.length}개) PubChem / 구조 엔진 조회 중...`);
      }
      const numResolved = await runBatched(
        numberedPairs,
        4,
        220,
        async (pair) => {
          const { label, name, snippet } = pair;
          let res = null;
          if (isGenerativeException(name)) {
            res = tryCurated(name, renderOpts) || trySubstitutedAromatic(name, renderOpts);
          } else {
            try {
              res = await tryExternalApis(name, renderOpts);
            } catch {
              res = null;
            }
            if (!res) {
              res = tryCurated(name, renderOpts) || trySubstitutedAromatic(name, renderOpts);
            }
          }
          if (!res) {
            const low = name.toLowerCase();
            const dItem = DATA.PAPER_COMPOUND_DICT.find((it) =>
              it.aliases.some((a) => a.toLowerCase() === low)
            );
            if (dItem) {
              try {
                const rendered = renderMoleculeSvg(
                  dItem.smiles,
                  { dummy_labels: dItem.dummy_labels || {} },
                  renderOpts
                );
                return { label, name, snippet, dictHit: { dItem, rendered } };
              } catch {
                // fall through
              }
            }
          }
          return { label, name, snippet, res };
        },
        (done, total) => {
          if (typeof onProgress === "function") {
            onProgress(`번호 화합물 구조 조회 중... (${done} / ${total})`);
          }
        }
      );

      for (const item of numResolved) {
        const { label, name, snippet, res, dictHit } = item;
        matchedLower.add(name.toLowerCase());
        const lblCount = findContextSnippet(
          normText,
          new RegExp(`(?<![A-Za-z0-9])${escapeRegex(label)}(?![A-Za-z0-9])`, "g")
        ).count;

        if (dictHit) {
          const { dItem, rendered } = dictHit;
          addCardIfNew({
            id: String(Math.random()).slice(2, 10),
            compound_label: label,
            name: dItem.name,
            korean_name: dItem.korean_name || null,
            matched_text: `${name} (${label})`,
            query: dItem.aliases[0],
            role: dItem.role,
            role_label: DATA.ROLE_LABELS[dItem.role],
            category: `논문 번호 화합물 (${label})`,
            source: "논문 번호-구조 자동 매칭",
            smiles: dItem.smiles,
            canonical_smiles: rendered.meta.canonical_smiles,
            formula: rendered.meta.formula,
            pubchem_cid: null,
            pubchem_url: null,
            has_radical: rendered.meta.has_radical,
            has_generic_atoms: rendered.meta.has_generic_atoms,
            mentions: Math.max(lblCount, 1),
            context_snippet: snippet,
            explanation: dItem.explanation,
            svg: rendered.svg,
            legend: rendered.legend,
            highlight_spec: rendered.highlight_spec,
          });
        } else if (res) {
          const role = res.has_radical || name.toLowerCase().includes("radical") ? "radical" : "substrate";
          addCardIfNew({
            id: String(Math.random()).slice(2, 10),
            compound_label: label,
            name: res.display_name,
            korean_name: res.korean_name,
            matched_text: `${name} (${label})`,
            query: name,
            role,
            role_label: DATA.ROLE_LABELS[role],
            category: `논문 번호 화합물 (${label})`,
            source: `논문 번호 매칭 + ${res.source}`,
            smiles: res.smiles,
            canonical_smiles: res.canonical_smiles,
            formula: res.formula,
            pubchem_cid: res.pubchem_cid || null,
            pubchem_url: res.pubchem_url || null,
            has_radical: res.has_radical,
            has_generic_atoms: res.has_generic_atoms,
            mentions: Math.max(lblCount, 1),
            context_snippet: snippet,
            explanation: res.explanation,
            svg: res.svg,
            legend: res.legend,
            highlight_spec: res.highlight_spec,
          });
        } else {
          unresolved.push(`${label}: ${name}`);
        }
      }
    }

    // 1. Curated entries
    for (const entry of DATA.CURATED_ENTRIES) {
      let bestCount = 0;
      let bestSnippet = "";
      let bestAlias = "";
      for (const alias of entry.aliases) {
        const aNorm = normalizeQuery(alias);
        const pat = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(aNorm)}s?(?![A-Za-z0-9])`, "gi");
        const { count, snippet } = findContextSnippet(normText, pat);
        if (count > bestCount) {
          bestCount = count;
          bestSnippet = snippet;
          bestAlias = alias;
        }
      }
      if (bestCount > 0) {
        matchedLower.add(bestAlias.toLowerCase());
        const res = tryCurated(entry.aliases[0], renderOpts);
        if (res) {
          const role = inferCuratedRole(entry);
          addCardIfNew({
            id: crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : String(Math.random()).slice(2, 10),
            compound_label: findAdjacentLabel(normText, bestAlias),
            name: res.display_name,
            korean_name: res.korean_name,
            matched_text: bestAlias,
            query: entry.aliases[0],
            role,
            role_label: DATA.ROLE_LABELS[role],
            category: res.category,
            source: res.source,
            smiles: res.smiles,
            canonical_smiles: res.canonical_smiles,
            formula: res.formula,
            has_radical: res.has_radical,
            has_generic_atoms: res.has_generic_atoms,
            mentions: bestCount,
            context_snippet: bestSnippet,
            explanation: res.explanation,
            svg: res.svg,
            legend: res.legend,
            highlight_spec: res.highlight_spec,
          });
        }
      }
    }

    // 2. Substituted aromatics
    const scaffoldAlt = Object.keys(DATA.AROMATIC_SCAFFOLDS)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegex)
      .join("|");
    const subAlt = Object.keys(DATA.SUBSTITUENTS)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegex)
      .join("|");
    const aromRe = new RegExp(
      `(?<![A-Za-z0-9])((?:ortho|meta|para|o|m|p|2|3|4)[\\s\\-]+(?:${subAlt})[\\s\\-]*(?:${scaffoldAlt}))s?(?![A-Za-z0-9])`,
      "gi"
    );
    const seenArom = new Set();
    let am;
    while ((am = aromRe.exec(normText)) !== null) {
      const phrase = am[1].replace(/\s+/g, " ").trim();
      const low = phrase.toLowerCase();
      if (seenArom.has(low) || matchedLower.has(low)) continue;
      seenArom.add(low);
      const res = trySubstitutedAromatic(phrase, renderOpts);
      if (res) {
        const { count, snippet } = findContextSnippet(normText, new RegExp(escapeRegex(phrase), "gi"));
        matchedLower.add(low);
        addCardIfNew({
          id: String(Math.random()).slice(2, 10),
          compound_label: findAdjacentLabel(normText, phrase),
          name: res.display_name,
          korean_name: res.korean_name,
          matched_text: phrase,
          query: phrase,
          role: "substrate",
          role_label: DATA.ROLE_LABELS.substrate,
          category: res.category,
          source: res.source,
          smiles: res.smiles,
          canonical_smiles: res.canonical_smiles,
          formula: res.formula,
          has_radical: res.has_radical,
          has_generic_atoms: res.has_generic_atoms,
          mentions: Math.max(count, 1),
          context_snippet: snippet,
          explanation: res.explanation,
          svg: res.svg,
          legend: res.legend,
          highlight_spec: res.highlight_spec,
        });
      }
    }

    // 3. Common reagents, heterocycles, substrates, solvents
    for (const item of DATA.PAPER_COMPOUND_DICT) {
      if (item.role === "solvent" && !includeSolvents) continue;
      const flags = item.case_sensitive ? "g" : "gi";
      let totalCnt = 0;
      let firstSnip = "";
      let firstMatch = "";
      for (const alias of item.aliases) {
        const pat = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(alias)}(?![A-Za-z0-9])`, flags);
        const { count, snippet } = findContextSnippet(cleanedText, pat);
        if (count > 0) {
          totalCnt += count;
          if (!firstSnip) {
            firstSnip = snippet;
            firstMatch = alias;
          }
        }
      }
      if (totalCnt > 0) {
        matchedLower.add(firstMatch.toLowerCase());
        try {
          const rendered = renderMoleculeSvg(
            item.smiles,
            { dummy_labels: item.dummy_labels || {} },
            renderOpts
          );
          addCardIfNew({
            id: String(Math.random()).slice(2, 10),
            compound_label: findAdjacentLabel(cleanedText, firstMatch),
            name: item.name,
            korean_name: item.korean_name || null,
            matched_text: firstMatch,
            query: item.aliases[0],
            role: item.role,
            role_label: DATA.ROLE_LABELS[item.role],
            category: DATA.ROLE_LABELS[item.role],
            source: "논문 시약/골격 사전",
            smiles: item.smiles,
            canonical_smiles: rendered.meta.canonical_smiles,
            formula: rendered.meta.formula,
            has_radical: rendered.meta.has_radical,
            has_generic_atoms: rendered.meta.has_generic_atoms,
            mentions: totalCnt,
            context_snippet: firstSnip,
            explanation: item.explanation,
            svg: rendered.svg,
            legend: rendered.legend,
            highlight_spec: rendered.highlight_spec,
          });
        } catch {
          // ignore
        }
      }
    }

    // 4. Systematic IUPAC candidates via batched PubChem/OPSIN (4 at a time to respect PubChem rate limit!)
    const iupacCandidates = extractIupacCandidates(normText)
      .filter((c) => !matchedLower.has(c.toLowerCase()))
      .slice(0, 20);

    if (iupacCandidates.length > 0) {
      if (typeof onProgress === "function") {
        onProgress(`IUPAC 후보 (${iupacCandidates.length}개) PubChem 배치 조회 중...`);
      }
      const resolved = await runBatched(
        iupacCandidates,
        4,
        220,
        async (cand) => {
          try {
            const res = await tryExternalApis(cand, renderOpts);
            return [cand, res];
          } catch {
            return [cand, null];
          }
        },
        (done, total) => {
          if (typeof onProgress === "function") {
            onProgress(`PubChem 구조 조회 중... (${done} / ${total})`);
          }
        }
      );
      for (const [cand, res] of resolved) {
        if (res) {
          const { count, snippet } = findContextSnippet(normText, new RegExp(escapeRegex(cand), "gi"));
          const role = res.has_radical || cand.toLowerCase().includes("radical") ? "radical" : "substrate";
          addCardIfNew({
            id: String(Math.random()).slice(2, 10),
            compound_label: findAdjacentLabel(normText, cand),
            name: res.display_name,
            korean_name: res.korean_name,
            matched_text: cand,
            query: cand,
            role,
            role_label: DATA.ROLE_LABELS[role],
            category: res.category,
            source: res.source,
            smiles: res.smiles,
            canonical_smiles: res.canonical_smiles,
            formula: res.formula,
            pubchem_cid: res.pubchem_cid || null,
            pubchem_url: res.pubchem_url || null,
            has_radical: res.has_radical,
            has_generic_atoms: res.has_generic_atoms,
            mentions: Math.max(count, 1),
            context_snippet: snippet,
            explanation: res.explanation,
            svg: res.svg,
            legend: res.legend,
            highlight_spec: res.highlight_spec,
          });
        } else {
          unresolved.push(cand);
        }
      }
    }

    // 5. Optional AI extraction (text + optional PDF Scheme multimodal Vision!)
    if ((useAi || useVision) && aiProvider && aiApiKey) {
      let aiData = null;

      if (useVision && pdfFile && pdfFile.name.toLowerCase().endsWith(".pdf")) {
        try {
          const { images, analyzedPages } = await renderPdfPagesToImages(pdfFile, visionPages);
          visionPagesAnalyzed = analyzedPages;
          const visionPrompt =
            "You are an expert organic chemistry paper analyzer reading PDF page images (Schemes, Tables, Equations). " +
            "Extract up to 18 drawn chemical structures that have compound number labels (such as 1a, 2a, 10a, 12a, 12b, etc.) " +
            "or key reactive intermediates/radicals/products drawn in the Schemes. " +
            "Return ONLY valid JSON: " +
            '{"compounds": [{"compound_label": str or null (e.g. "10a", "12a"), "name": str (IUPAC or descriptive name), "korean_name": str, "matched_text": str, "role": "radical"|"substrate"|"reagent"|"solvent", "smiles": str, "dummy_labels": {"1": "X" or "R"}, "explanation": str (Korean, 1-2 sentences describing what this compound is in the Scheme/Table, including yield if visible)}]}. ' +
            "CRITICAL: SMILES MUST be valid RDKit SMILES. Double-check ring closures and valences. Use [CH], [CH2], [NH], [O], [c] for radical centers and [*:1], [*:2] with dummy_labels for generic R/X/Ar groups.\n\n" +
            `Context text excerpt:\n${cleanedText.slice(0, 6000)}`;
          aiData = await callLlmVisionJson(visionPrompt, images, aiProvider, aiApiKey);
        } catch {
          aiData = null;
        }
      }

      if (!aiData && useAi && cleanedText.length >= 10) {
        const excerpt = cleanedText.slice(0, 16000);
        const prompt =
          "You are an expert organic chemistry paper analyzer. Extract up to 16 key chemical structures mentioned in the following organic chemistry paper text " +
          '(focus on synthesized numbered compounds like 10a, 12a, reactive intermediates/radicals, substrates, products, and key reagents/catalysts). Return ONLY valid JSON: ' +
          '{"compounds": [{"compound_label": str or null (e.g. "10a", "12a"), "name": str, "korean_name": str, "matched_text": str, "role": "radical"|"substrate"|"reagent"|"solvent", "smiles": str, "dummy_labels": {"1": "X" or "R"}, "explanation": str (Korean, 1-2 sentences)}]}. ' +
          "SMILES MUST be valid RDKit SMILES.\n\nPaper text:\n" +
          excerpt;
        aiData = await callLlmJson(prompt, aiProvider, aiApiKey);
      }

      if (Array.isArray(aiData?.compounds) && aiData.compounds.length > 0) {
        usedAi = true;
        const srcTag = visionPagesAnalyzed.length > 0
          ? `AI Scheme 그림 분석 (p.${visionPagesAnalyzed.join(",")}) + RDKit.js 검증`
          : "AI 논문 추출 + RDKit.js 검증";
        for (const item of aiData.compounds) {
          if (!item?.smiles) continue;
          const role = DATA.ROLE_LABELS[item.role] ? item.role : "substrate";
          if (role === "solvent" && !includeSolvents) continue;
          try {
            const rendered = renderMoleculeSvg(
              item.smiles,
              { dummy_labels: item.dummy_labels || {} },
              renderOpts
            );
            const lbl = item.compound_label ? String(item.compound_label).trim() : null;
            const matched = item.matched_text || lbl || item.name || "";
            const { count, snippet } = matched
              ? findContextSnippet(cleanedText, new RegExp(escapeRegex(matched), "gi"))
              : { count: 1, snippet: "" };
            addCardIfNew({
              id: String(Math.random()).slice(2, 10),
              compound_label: lbl,
              name: item.name || matched,
              korean_name: item.korean_name || null,
              matched_text: matched,
              query: item.smiles,
              role,
              role_label: DATA.ROLE_LABELS[role],
              category: lbl ? `Scheme/논문 추출 (${lbl})` : `AI 추출 (${DATA.ROLE_LABELS[role]})`,
              source: srcTag,
              smiles: item.smiles,
              canonical_smiles: rendered.meta.canonical_smiles,
              formula: rendered.meta.formula,
              has_radical: rendered.meta.has_radical,
              has_generic_atoms: rendered.meta.has_generic_atoms,
              mentions: Math.max(count, 1),
              context_snippet: snippet,
              explanation: item.explanation || "",
              svg: rendered.svg,
              legend: rendered.legend,
              highlight_spec: rendered.highlight_spec,
            });
          } catch {
            // invalid SMILES from AI -> skip
          }
        }
      }
    }

    const cards = Array.from(cardsByKey.values()).sort(
      (a, b) =>
        (a.compound_label ? 0 : 1) - (b.compound_label ? 0 : 1) ||
        (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9) ||
        b.mentions - a.mentions ||
        a.name.localeCompare(b.name)
    );

    const numCnt = cards.filter((c) => Boolean(c.compound_label)).length;
    const radCnt = cards.filter((c) => c.role === "radical").length;
    const subCnt = cards.filter((c) => c.role === "substrate").length;
    const reagCnt = cards.filter((c) => c.role === "reagent").length;
    const solvCnt = cards.filter((c) => c.role === "solvent").length;

    return {
      filename,
      page_count: pageCount,
      char_count: cleanedText.length,
      used_ai: usedAi,
      vision_pages: visionPagesAnalyzed,
      summary: `총 ${cards.length}개 구조 추출 (번호 화합물 ${numCnt} · 라디칼/중간체 ${radCnt} · 기질/생성물 ${subCnt} · 시약/촉매 ${reagCnt} · 용매 ${solvCnt})`,
      cards,
      unresolved_candidates: unresolved.slice(0, 15),
    };
  }

  // ==================== 6. LOCALSTORAGE STUDY DECK ====================
  const DECK_KEY = "orgchem_study_deck_v1";

  function loadRawDeck() {
    try {
      const raw = localStorage.getItem(DECK_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const starters = JSON.parse(JSON.stringify(DATA.STARTER_CARDS || []));
    saveRawDeck(starters);
    return starters;
  }

  function saveRawDeck(items) {
    try {
      localStorage.setItem(DECK_KEY, JSON.stringify(items));
    } catch {
      // ignore quota
    }
  }

  async function listDeckCards(darkMode = false) {
    await initRDKit();
    const items = loadRawDeck();
    return items.map((c) => {
      let svg = "";
      let legend = [];
      try {
        const res = renderMoleculeSvg(
          c.smiles,
          {
            atom_highlights: c.atom_highlights || {},
            atom_notes: c.atom_notes || {},
            dummy_labels: c.dummy_labels || {},
          },
          {
            width: 460,
            height: 280,
            show_position_labels: true,
            show_highlights: true,
            dark_mode: Boolean(darkMode),
          }
        );
        svg = res.svg;
        legend = res.legend;
      } catch {
        // ignore
      }
      return { ...c, svg, legend };
    });
  }

  function addDeckCard(card) {
    const items = loadRawDeck();
    const idx = items.findIndex((i) => (i.query || "").toLowerCase() === (card.query || "").toLowerCase());
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...card };
      saveRawDeck(items);
      return items[idx];
    }
    const newCard = {
      id: String(Math.random()).slice(2, 10),
      created_at: new Date().toISOString(),
      review_count: 0,
      known: false,
      ...card,
    };
    items.unshift(newCard);
    saveRawDeck(items);
    return newCard;
  }

  function deleteDeckCard(cardId) {
    const items = loadRawDeck().filter((i) => i.id !== cardId);
    saveRawDeck(items);
  }

  function reviewDeckCard(cardId, known) {
    const items = loadRawDeck();
    const found = items.find((i) => i.id === cardId);
    if (found) {
      found.review_count = (found.review_count || 0) + 1;
      found.known = Boolean(known);
      saveRawDeck(items);
    }
  }

  window.ChemEngine = {
    initRDKit,
    isGenerativeException,
    autocompleteCompounds,
    resolveCompound,
    renderMoleculeSvg,
    extractTextFromPdfFile,
    extractStructuresFromPaper,
    listDeckCards,
    addDeckCard,
    deleteDeckCard,
    reviewDeckCard,
    getPresets: () => DATA.STUDY_PRESETS,
    getSamplePaper: () => ({
      filename: "Sample_1,5-HAT_o-Halobenzamide_Paper.txt",
      text: DATA.SAMPLE_PAPER_TEXT,
    }),
  };
})();
