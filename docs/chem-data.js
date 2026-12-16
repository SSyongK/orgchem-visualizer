// Auto-generated from backend/chem_knowledge.py & backend/paper_extractor.py
// Run: .venv/bin/python scripts/export_static_data.py
window.CHEM_DATA = {
  "CURATED_ENTRIES": [
    {
      "id": "alpha-benzamidoyl-radical",
      "display_name": "α-Benzamidoyl radical (α-Benzamidoalkyl radical)",
      "korean_name": "알파-벤즈아미도일 라디칼",
      "category": "탄소 라디칼 (α-아미노/아미도 라디칼)",
      "aliases": [
        "alpha-benzamidoyl radical",
        "α-benzamidoyl radical",
        "a-benzamidoyl radical",
        "alpha benzamidoyl radical",
        "alpha-benzamidoalkyl radical",
        "α-benzamidoalkyl radical",
        "alpha-amidoyl radical",
        "α-amidoyl radical",
        "alpha-benzamido radical",
        "α-benzamido radical",
        "알파 벤즈아미도일 라디칼",
        "알파-벤즈아미도일 라디칼",
        "벤즈아미도일 라디칼"
      ],
      "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "6": "reference",
        "7": "reference",
        "8": "reference",
        "10": "radical"
      },
      "atom_notes": {
        "6": "C=O",
        "8": "N",
        "10": "alpha (rad)"
      },
      "breakdown": [
        {
          "part": "benzamido- (Ph-C(=O)-N(R)-)",
          "meaning": "벤젠 고리에 카보닐(C=O)과 질소(N)가 이어진 벤즈아마이드 기준 작용기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "아마이드 질소(N) 바로 옆에 직접 결합한 첫 번째 탄소 위치",
          "role": "position"
        },
        {
          "part": "radical (•)",
          "meaning": "α-탄소의 C–H 결합에서 수소 원자(H•)가 떨어져 나가 홀전자 1개가 생긴 자리",
          "role": "radical"
        }
      ],
      "explanation": "N-알킬 벤즈아마이드(Ph-C(=O)-N(R)-CH2-R')에서 질소(N) 바로 옆의 α-탄소에 홀전자(•)가 생성된 탄소 중심 라디칼입니다. 인접한 질소의 비공유 전자쌍과 공명/상호작용하여 일반 알킬 라디칼보다 안정합니다.",
      "mechanism_tip": "생성 경로 (1,5-HAT): ortho-halobenzamide에서 할로겐(X)이 떨어져 ortho-아릴 라디칼이 생긴 뒤, 공간을 통한 1,5-수소 원자 이동(1,5-HAT)으로 질소 옆 α-탄소의 H를 떼어오면 바로 이 α-benzamidoyl radical이 만들어집니다!",
      "related": [
        {
          "name": "N-Alkyl o-halobenzamide",
          "subtitle": "1,5-HAT 출발 물질 (ortho에 X)",
          "smiles": "[*:1]c1ccccc1C(=O)N([*:2])C[*:3]",
          "dummy_labels": {
            "1": "X",
            "2": "R",
            "3": "R'"
          },
          "query": "ortho-halobenzamide"
        },
        {
          "name": "o-Aryl radical intermediate",
          "subtitle": "X 이탈 직후 (1,5-HAT 전)",
          "smiles": "[c]1ccccc1C(=O)N([*:1])C[*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "ortho-aryl radical of benzamide"
        },
        {
          "name": "Benzamidyl radical (N-centered)",
          "subtitle": "비교: 질소(N)에 라디칼이 있는 경우",
          "smiles": "c1ccccc1C(=O)[NH]",
          "dummy_labels": {},
          "query": "benzamidyl radical"
        },
        {
          "name": "Benzoyl radical (Acyl)",
          "subtitle": "비교: 카보닐 탄소(C=O) 라디칼",
          "smiles": "c1ccccc1[C]=O",
          "dummy_labels": {},
          "query": "benzoyl radical"
        }
      ]
    },
    {
      "id": "ortho-aryl-radical-benzamide",
      "display_name": "ortho-Aryl radical of N-alkylbenzamide",
      "korean_name": "벤즈아마이드 오르토-아릴 라디칼",
      "category": "아릴 라디칼 (1,5-HAT 중간체)",
      "aliases": [
        "ortho-aryl radical of benzamide",
        "o-aryl radical of benzamide",
        "ortho-benzamidoyl aryl radical",
        "2-carbamoylphenyl radical"
      ],
      "smiles": "[c]1ccccc1C(=O)N([*:1])C[*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "0": "radical",
        "5": "position",
        "6": "reference",
        "7": "reference",
        "8": "reference",
        "10": "position"
      },
      "atom_notes": {
        "0": "ortho (rad)",
        "5": "ipso",
        "10": "alpha-CH2 (H-donor)"
      },
      "breakdown": [
        {
          "part": "ortho-aryl radical",
          "meaning": "ortho-halobenzamide에서 C–X 결합이 끊어져 벤젠 2번 탄소에 생성된 고에너지 sp² 라디칼",
          "role": "radical"
        },
        {
          "part": "α-CH₂ (5번 원거리 H)",
          "meaning": "6원자 고리 전이상태를 통해 1,5-HAT로 수소를 넘겨줄 자리",
          "role": "position"
        }
      ],
      "explanation": "ortho-halobenzamide의 C–X 결합이 환원적/라디칼적으로 끊어지면 벤젠 고리의 ortho(2번) 탄소에 매우 반응성이 큰 아릴 라디칼이 생깁니다. 이 라디칼은 곧바로 아마이드 질소 옆 α-탄소에서 H를 떼어와 더 안정한 α-benzamidoyl radical로 전환됩니다.",
      "mechanism_tip": "아릴 C(sp²)–H 결합이 알킬 α-C(sp³)–H 결합보다 훨씬 강하므로 1,5-HAT는 열역학적으로 매우 유리합니다.",
      "related": [
        {
          "name": "ortho-Halobenzamide",
          "subtitle": "출발 물질",
          "smiles": "[*:1]c1ccccc1C(=O)N",
          "dummy_labels": {
            "1": "X"
          },
          "query": "ortho-halobenzamide"
        },
        {
          "name": "α-Benzamidoyl radical",
          "subtitle": "1,5-HAT 생성물",
          "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-benzamidoyl radical"
        }
      ]
    },
    {
      "id": "ortho-halobenzamide",
      "display_name": "ortho-Halobenzamide (2-Halobenzamide)",
      "korean_name": "오르토-할로벤즈아마이드",
      "category": "방향족 아마이드 (일반화 구조)",
      "aliases": [
        "ortho-halobenzamide",
        "o-halobenzamide",
        "2-halobenzamide",
        "ortho halobenzamide",
        "오르토 할로벤즈아마이드",
        "오르토-할로벤즈아마이드"
      ],
      "smiles": "[*:1]c1ccccc1C(=O)N",
      "dummy_labels": {
        "1": "X"
      },
      "atom_highlights": {
        "0": "substituent",
        "1": "position",
        "6": "reference",
        "7": "reference",
        "8": "reference",
        "9": "reference"
      },
      "atom_notes": {
        "0": "X (F,Cl,Br,I)",
        "1": "ortho(2)",
        "2": "meta(3)",
        "3": "para(4)",
        "6": "ipso(1)"
      },
      "breakdown": [
        {
          "part": "benzamide",
          "meaning": "벤젠 고리 1번(ipso) 탄소에 아마이드기(-C(=O)NH₂)가 결합한 모핵 구조",
          "role": "scaffold"
        },
        {
          "part": "ortho- (o-, 2-)",
          "meaning": "기준 작용기(-CONH₂)가 붙은 1번 탄소 바로 옆(2번) 위치",
          "role": "position"
        },
        {
          "part": "halo- (X)",
          "meaning": "할로겐 원자(F, Cl, Br, I 중 하나)를 나타내는 일반화 치환기",
          "role": "substituent"
        }
      ],
      "explanation": "벤즈아마이드(benzamide)의 아마이드기(-CONH₂) 기준 바로 인접한 2번(ortho) 탄소에 할로겐(X = F, Cl, Br, I)이 치환된 구조입니다. 특히 X = Br 또는 I인 N-알킬 유도체는 라디칼 개시/광촉매 조건에서 아릴 라디칼 생성 및 1,5-HAT 반응의 대표적인 출발 물질로 쓰입니다.",
      "mechanism_tip": "1,2-관계(ortho) 덕분에 C–X가 끊어졌을 때 아마이드 사슬이 공간적으로 가까이 놓여 1,5-HAT나 분자내 고리화가 쉽게 일어납니다.",
      "related": [
        {
          "name": "meta-Halobenzamide",
          "subtitle": "1,3-위치 (meta)",
          "smiles": "[*:1]c1cccc(C(=O)N)c1",
          "dummy_labels": {
            "1": "X"
          },
          "query": "meta-halobenzamide"
        },
        {
          "name": "para-Halobenzamide",
          "subtitle": "1,4-위치 (para)",
          "smiles": "[*:1]c1ccc(C(=O)N)cc1",
          "dummy_labels": {
            "1": "X"
          },
          "query": "para-halobenzamide"
        },
        {
          "name": "2-Bromobenzamide",
          "subtitle": "구체적 예시 (X = Br)",
          "smiles": "Brc1ccccc1C(=O)N",
          "dummy_labels": {},
          "query": "2-bromobenzamide"
        },
        {
          "name": "α-Benzamidoyl radical",
          "subtitle": "1,5-HAT 생성 라디칼",
          "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-benzamidoyl radical"
        }
      ]
    },
    {
      "id": "benzamidyl-radical",
      "display_name": "Benzamidyl radical (N-centered amidyl radical)",
      "korean_name": "벤즈아미딜 라디칼 (질소 중심)",
      "category": "질소 라디칼 (Amidyl radical)",
      "aliases": [
        "benzamidyl radical",
        "amidyl radical",
        "n-centered benzamide radical",
        "benzamide nitrogen radical",
        "벤즈아미딜 라디칼",
        "아미딜 라디칼"
      ],
      "smiles": "c1ccccc1C(=O)[NH]",
      "dummy_labels": {},
      "atom_highlights": {
        "6": "reference",
        "7": "reference",
        "8": "radical"
      },
      "atom_notes": {
        "6": "C=O",
        "8": "N (rad)"
      },
      "breakdown": [
        {
          "part": "benzamid-",
          "meaning": "벤즈아마이드(Ph-C(=O)-NH₂) 모핵",
          "role": "scaffold"
        },
        {
          "part": "-yl radical",
          "meaning": "아마이드의 질소(N)에서 수소가 떨어져 나가 질소 위에 라디칼이 위치",
          "role": "radical"
        }
      ],
      "explanation": "벤즈아마이드의 N–H 결합에서 수소가 제거되어 질소(N) 원자 자체에 홀전자가 놓인 질소 중심 라디칼입니다. 탄소 중심인 α-benzamidoyl radical과 구별해야 합니다.",
      "mechanism_tip": "전기음성도가 큰 질소와 카보닐기가 인접해 친전자성(electrophilic) 라디칼 성격을 띠며, 원거리 C–H의 1,5-HAT에도 활용됩니다.",
      "related": [
        {
          "name": "α-Benzamidoyl radical",
          "subtitle": "비교: α-탄소 라디칼",
          "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-benzamidoyl radical"
        },
        {
          "name": "Benzoyl radical",
          "subtitle": "비교: 카보닐 탄소 라디칼",
          "smiles": "c1ccccc1[C]=O",
          "dummy_labels": {},
          "query": "benzoyl radical"
        }
      ]
    },
    {
      "id": "benzoyl-radical",
      "display_name": "Benzoyl radical",
      "korean_name": "벤조일 라디칼",
      "category": "아실 라디칼 (Acyl radical)",
      "aliases": [
        "benzoyl radical",
        "phenylacyl radical",
        "벤조일 라디칼"
      ],
      "smiles": "c1ccccc1[C]=O",
      "dummy_labels": {},
      "atom_highlights": {
        "6": "radical",
        "7": "reference"
      },
      "atom_notes": {
        "6": "acyl (rad)"
      },
      "breakdown": [
        {
          "part": "benzoyl (Ph-C(=O)-)",
          "meaning": "벤젠 고리에 카보닐기(C=O)가 직접 연결된 아실기",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "카보닐 탄소(sp²)에 홀전자 1개가 위치",
          "role": "radical"
        }
      ],
      "explanation": "벤즈알데하이드(Ph-CHO)의 알데하이드 수소(C–H)가 떨어져 나가 카보닐 탄소에 홀전자가 생성된 대표적인 아실 라디칼입니다.",
      "mechanism_tip": "친핵성(nucleophilic) 라디칼로 행동하며, 전자 부족 알켄(마이클 수용체)에 잘 첨가됩니다(Giese 반응).",
      "related": [
        {
          "name": "Benzaldehyde",
          "subtitle": "전구체 (Ph-CHO)",
          "smiles": "c1ccccc1C=O",
          "dummy_labels": {},
          "query": "benzaldehyde"
        },
        {
          "name": "Acyl radical (일반형)",
          "subtitle": "R-C(=O)•",
          "smiles": "[*:1][C]=O",
          "dummy_labels": {
            "1": "R"
          },
          "query": "acyl radical"
        }
      ]
    },
    {
      "id": "acyl-radical",
      "display_name": "Acyl radical",
      "korean_name": "아실 라디칼",
      "category": "아실 라디칼",
      "aliases": [
        "acyl radical",
        "아실 라디칼"
      ],
      "smiles": "[*:1][C]=O",
      "dummy_labels": {
        "1": "R"
      },
      "atom_highlights": {
        "0": "substituent",
        "1": "radical",
        "2": "reference"
      },
      "atom_notes": {
        "1": "acyl (rad)"
      },
      "breakdown": [
        {
          "part": "acyl (R-C(=O)-)",
          "meaning": "카보닐기(C=O)와 치환기 R로 이루어진 작용기",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "카보닐 탄소 위에 홀전자 위치",
          "role": "radical"
        }
      ],
      "explanation": "알데하이드(R-CHO)의 C–H 결합이 균일 분해되거나 산염화물/티오에스터에서 생성되는 카보닐 탄소 라디칼입니다.",
      "mechanism_tip": "조건에 따라 CO가 빠져나가는 탈카보닐화(decarbonylation)가 일어나 알킬 라디칼(R•)로 변하기도 합니다.",
      "related": [
        {
          "name": "Benzoyl radical",
          "subtitle": "R = Ph",
          "smiles": "c1ccccc1[C]=O",
          "dummy_labels": {},
          "query": "benzoyl radical"
        }
      ]
    },
    {
      "id": "alpha-amino-radical",
      "display_name": "α-Amino radical",
      "korean_name": "알파-아미노 라디칼",
      "category": "탄소 라디칼 (α-헤테로원자 라디칼)",
      "aliases": [
        "alpha-amino radical",
        "α-amino radical",
        "alpha amino radical",
        "알파 아미노 라디칼"
      ],
      "smiles": "[*:1]N([*:2])[CH][*:3]",
      "dummy_labels": {
        "1": "R",
        "2": "R'",
        "3": "R''"
      },
      "atom_highlights": {
        "1": "reference",
        "3": "radical"
      },
      "atom_notes": {
        "1": "N (lone pair)",
        "3": "alpha (rad)"
      },
      "breakdown": [
        {
          "part": "amino (-NR₂)",
          "meaning": "질소(N) 작용기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "질소 바로 옆 첫 번째 탄소",
          "role": "position"
        },
        {
          "part": "radical (•)",
          "meaning": "α-탄소의 홀전자 (질소 비공유 전자쌍과 공명 안정화)",
          "role": "radical"
        }
      ],
      "explanation": "아민의 질소(N) 바로 옆 α-탄소에 라디칼이 생성된 구조입니다. 질소 비공유 전자쌍의 2-center 3-electron 상호작용으로 매우 강하게 안정화되며 친핵성 라디칼입니다.",
      "mechanism_tip": "광산화환원(photoredox) 촉매로 3차 아민을 1전자 산화 후 탈양성자화하면 손쉽게 생성됩니다.",
      "related": [
        {
          "name": "α-Benzamidoyl radical",
          "subtitle": "아마이드 버전",
          "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-benzamidoyl radical"
        },
        {
          "name": "α-Alkoxy radical",
          "subtitle": "산소 인접 버전",
          "smiles": "[*:1]O[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-alkoxy radical"
        }
      ]
    },
    {
      "id": "alpha-carbonyl-radical",
      "display_name": "α-Carbonyl radical (α-Keto radical)",
      "korean_name": "알파-카보닐 라디칼",
      "category": "탄소 라디칼 (공명 안정화)",
      "aliases": [
        "alpha-carbonyl radical",
        "α-carbonyl radical",
        "alpha carbonyl radical",
        "alpha-keto radical",
        "α-keto radical",
        "enolyl radical",
        "알파 카보닐 라디칼"
      ],
      "smiles": "[*:1]C(=O)[CH][*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "reference",
        "3": "radical"
      },
      "atom_notes": {
        "1": "C=O",
        "3": "alpha (rad)"
      },
      "breakdown": [
        {
          "part": "carbonyl (C=O)",
          "meaning": "기준이 되는 카보닐기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "카보닐 탄소 바로 옆 첫 번째 탄소",
          "role": "position"
        },
        {
          "part": "radical (•)",
          "meaning": "C=O π-오비탈과 공명 안정화되는 α-탄소 라디칼",
          "role": "radical"
        }
      ],
      "explanation": "케톤/에스터/아마이드 등의 카보닐기(C=O) 바로 옆 α-탄소에 홀전자가 있는 라디칼입니다. 전자 끄는 카보닐기 덕분에 친전자성(electrophilic) 성격을 띱니다.",
      "mechanism_tip": "α-haloketone 또는 α-haloester의 C–X 결합을 환원적으로 끊으면 바로 이 α-carbonyl radical이 생성됩니다.",
      "related": [
        {
          "name": "α-Haloketone",
          "subtitle": "대표적인 전구체",
          "smiles": "[*:1]C(=O)C([*:2])[*:3]",
          "dummy_labels": {
            "1": "R",
            "2": "X",
            "3": "R'"
          },
          "query": "alpha-haloketone"
        },
        {
          "name": "Enolate",
          "subtitle": "비교: α-음이온/에놀레이트",
          "smiles": "[*:1]C([O-])=C[*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "enolate"
        }
      ]
    },
    {
      "id": "alpha-alkoxy-radical",
      "display_name": "α-Alkoxy radical",
      "korean_name": "알파-알콕시 라디칼",
      "category": "탄소 라디칼 (α-헤테로원자 라디칼)",
      "aliases": [
        "alpha-alkoxy radical",
        "α-alkoxy radical",
        "alpha-oxy radical",
        "ether alpha radical",
        "알파 알콕시 라디칼"
      ],
      "smiles": "[*:1]O[CH][*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "radical"
      },
      "atom_notes": {
        "1": "O",
        "2": "alpha (rad)"
      },
      "breakdown": [
        {
          "part": "alkoxy (R-O-)",
          "meaning": "에터의 산소(O) 작용기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "산소 바로 옆 탄소",
          "role": "position"
        },
        {
          "part": "radical (•)",
          "meaning": "산소 비공유 전자쌍에 의해 안정화된 친핵성 라디칼",
          "role": "radical"
        }
      ],
      "explanation": "에터(THF, 디에틸에터 등)의 산소 바로 옆 α-탄소에서 H가 떨어져 생성된 라디칼입니다.",
      "mechanism_tip": "에터 용매(THF 등)는 α-C–H 결합이 약해 라디칼 반응에서 HAT 공여체로 매우 자주 반응합니다.",
      "related": [
        {
          "name": "α-Hydroxy radical",
          "subtitle": "알코올 버전 (케틸 라디칼)",
          "smiles": "O[CH][*:1]",
          "dummy_labels": {
            "1": "R"
          },
          "query": "alpha-hydroxy radical"
        }
      ]
    },
    {
      "id": "alpha-hydroxy-radical",
      "display_name": "α-Hydroxy radical (Ketyl radical)",
      "korean_name": "알파-하이드록시 라디칼",
      "category": "탄소 라디칼",
      "aliases": [
        "alpha-hydroxy radical",
        "α-hydroxy radical",
        "ketyl radical",
        "알파 하이드록시 라디칼",
        "케틸 라디칼"
      ],
      "smiles": "O[CH][*:1]",
      "dummy_labels": {
        "1": "R"
      },
      "atom_highlights": {
        "0": "reference",
        "1": "radical"
      },
      "atom_notes": {
        "0": "OH",
        "1": "alpha (rad)"
      },
      "breakdown": [
        {
          "part": "hydroxy (-OH)",
          "meaning": "하이드록시기",
          "role": "scaffold"
        },
        {
          "part": "α-radical",
          "meaning": "OH가 붙은 바로 그 탄소(α) 위의 홀전자",
          "role": "radical"
        }
      ],
      "explanation": "알코올의 α-C–H 추출 또는 카보닐 화합물의 1전자 환원(양성자 결합)으로 생기는 강력한 환원성 라디칼입니다.",
      "mechanism_tip": "피나콜 짝지음(Pinacol coupling) 반응의 핵심 중간체입니다.",
      "related": []
    },
    {
      "id": "benzyl-radical",
      "display_name": "Benzyl radical",
      "korean_name": "벤질 라디칼",
      "category": "탄소 라디칼 (공명 안정화)",
      "aliases": [
        "benzyl radical",
        "benzylic radical",
        "벤질 라디칼"
      ],
      "smiles": "c1ccccc1[CH2]",
      "dummy_labels": {},
      "atom_highlights": {
        "6": "radical"
      },
      "atom_notes": {
        "6": "benzylic (rad)"
      },
      "breakdown": [
        {
          "part": "benzyl (Ph-CH₂-)",
          "meaning": "벤젠 고리에 CH₂ 탄소가 하나 붙은 골격",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "벤젠 고리 바로 옆(benzylic) 탄소의 홀전자",
          "role": "radical"
        }
      ],
      "explanation": "톨루엔의 메틸기에서 수소 원자 1개가 제거된 라디칼입니다. 홀전자가 벤젠 고리의 ortho와 para 위치로 비편재화(공명)되어 매우 안정합니다.",
      "mechanism_tip": "NBS를 이용한 벤질릭 브롬화(Wohl–Ziegler 반응)의 핵심 중간체입니다.",
      "related": [
        {
          "name": "Phenyl radical",
          "subtitle": "비교: 고리 sp² 탄소에 직접 라디칼",
          "smiles": "c1ccc[c]c1",
          "dummy_labels": {},
          "query": "phenyl radical"
        },
        {
          "name": "Allyl radical",
          "subtitle": "비교: 이중결합 옆 공명 라디칼",
          "smiles": "C=C[CH2]",
          "dummy_labels": {},
          "query": "allyl radical"
        },
        {
          "name": "Benzylic carbocation",
          "subtitle": "비교: 벤질 양이온 (+)",
          "smiles": "c1ccccc1[CH2+]",
          "dummy_labels": {},
          "query": "benzylic carbocation"
        }
      ]
    },
    {
      "id": "phenyl-radical",
      "display_name": "Phenyl radical",
      "korean_name": "페닐 라디칼",
      "category": "아릴 라디칼 (sp²)",
      "aliases": [
        "phenyl radical",
        "aryl radical",
        "페닐 라디칼",
        "아릴 라디칼"
      ],
      "smiles": "c1ccc[c]c1",
      "dummy_labels": {},
      "atom_highlights": {
        "4": "radical"
      },
      "atom_notes": {
        "4": "sp2 (rad)"
      },
      "breakdown": [
        {
          "part": "phenyl (C₆H₅-)",
          "meaning": "벤젠 고리에서 수소 1개가 빠진 아릴 골격",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "방향족 π-시스템과 수직인 sp² 오비탈에 놓인 매우 불안정/고반응성 홀전자",
          "role": "radical"
        }
      ],
      "explanation": "벤젠 고리 탄소 자체에 홀전자가 있는 σ-라디칼입니다. 벤질 라디칼과 달리 벤젠 π-전자계와 공명하지 못해 극도로 반응성이 높습니다.",
      "mechanism_tip": "할로벤젠의 라디칼 환원이나 디아조늄염(ArN₂⁺) 분해(Sandmeyer, Meerwein 반응)에서 생성됩니다.",
      "related": [
        {
          "name": "Benzyl radical",
          "subtitle": "비교: 고리 바깥 CH₂ 라디칼",
          "smiles": "c1ccccc1[CH2]",
          "dummy_labels": {},
          "query": "benzyl radical"
        }
      ]
    },
    {
      "id": "allyl-radical",
      "display_name": "Allyl radical",
      "korean_name": "알릴 라디칼",
      "category": "탄소 라디칼 (공명 안정화)",
      "aliases": [
        "allyl radical",
        "allylic radical",
        "알릴 라디칼"
      ],
      "smiles": "C=C[CH2]",
      "dummy_labels": {},
      "atom_highlights": {
        "0": "position",
        "1": "reference",
        "2": "radical"
      },
      "atom_notes": {
        "0": "resonance",
        "2": "allylic (rad)"
      },
      "breakdown": [
        {
          "part": "allyl (CH₂=CH-CH₂-)",
          "meaning": "탄소-탄소 이중결합 바로 옆 탄소(알릴 위치)를 포함한 3탄소 단위",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "이중결합과 1,3-공명으로 비편재화되는 홀전자",
          "role": "radical"
        }
      ],
      "explanation": "이중결합(C=C) 바로 옆 탄소에 홀전자가 생긴 라디칼입니다. 양쪽 말단 탄소(1번과 3번)에 라디칼 성격이 절반씩 공명 분산됩니다.",
      "mechanism_tip": "알켄의 알릴릭 브롬화(NBS / hν)에서 생성되는 핵심 중간체입니다.",
      "related": [
        {
          "name": "Vinyl radical",
          "subtitle": "비교: 이중결합 탄소 직접 라디칼",
          "smiles": "C=[CH]",
          "dummy_labels": {},
          "query": "vinyl radical"
        },
        {
          "name": "Benzyl radical",
          "subtitle": "비교: 벤질 공명 라디칼",
          "smiles": "c1ccccc1[CH2]",
          "dummy_labels": {},
          "query": "benzyl radical"
        }
      ]
    },
    {
      "id": "vinyl-radical",
      "display_name": "Vinyl radical",
      "korean_name": "바이닐 라디칼",
      "category": "sp² 탄소 라디칼",
      "aliases": [
        "vinyl radical",
        "ethenyl radical",
        "바이닐 라디칼",
        "비닐 라디칼"
      ],
      "smiles": "C=[CH]",
      "dummy_labels": {},
      "atom_highlights": {
        "1": "radical"
      },
      "atom_notes": {
        "1": "sp2 (rad)"
      },
      "breakdown": [
        {
          "part": "vinyl (CH₂=CH-)",
          "meaning": "이중결합 탄소에 직접 결합 자리",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "sp² 오비탈의 홀전자 (알릴 라디칼보다 훨씬 불안정)",
          "role": "radical"
        }
      ],
      "explanation": "알켄 이중결합 탄소 자체에 홀전자가 위치한 σ-라디칼입니다. 알킨에 라디칼이 첨가될 때 생성됩니다.",
      "mechanism_tip": "알릴 라디칼과 헷갈리기 쉽습니다: vinyl은 이중결합 '위', allyl은 이중결합 '옆' 탄소입니다.",
      "related": [
        {
          "name": "Allyl radical",
          "subtitle": "비교: 이중결합 옆 탄소",
          "smiles": "C=C[CH2]",
          "dummy_labels": {},
          "query": "allyl radical"
        }
      ]
    },
    {
      "id": "tert-butyl-radical",
      "display_name": "tert-Butyl radical",
      "korean_name": "터트-부틸 라디칼 (3차 알킬 라디칼)",
      "category": "3차 알킬 라디칼",
      "aliases": [
        "tert-butyl radical",
        "t-butyl radical",
        "tertiary butyl radical",
        "터트 부틸 라디칼"
      ],
      "smiles": "C[C](C)C",
      "dummy_labels": {},
      "atom_highlights": {
        "1": "radical"
      },
      "atom_notes": {
        "1": "3-deg (rad)"
      },
      "breakdown": [
        {
          "part": "tert-butyl",
          "meaning": "중심 탄소에 메틸기 3개가 결합한 3차 탄소 골격",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "초공액(hyperconjugation)으로 안정화된 3차 라디칼",
          "role": "radical"
        }
      ],
      "explanation": "3개의 메틸기가 초공액으로 전자를 밀어주어 1차/2차 알킬 라디칼보다 안정하고 강한 친핵성을 보이는 3차 라디칼입니다.",
      "mechanism_tip": "안정도 순서: 벤질/알릴 > 3°(tert-butyl) > 2° > 1° > 메틸 > 페닐/바이닐",
      "related": [
        {
          "name": "tert-Butyl carbocation",
          "subtitle": "비교: 3차 탄소 양이온",
          "smiles": "C[C+](C)C",
          "dummy_labels": {},
          "query": "tert-butyl carbocation"
        }
      ]
    },
    {
      "id": "phenoxy-radical",
      "display_name": "Phenoxy radical (Phenoxyl radical)",
      "korean_name": "페녹시 라디칼",
      "category": "산소 라디칼",
      "aliases": [
        "phenoxy radical",
        "phenoxyl radical",
        "페녹시 라디칼"
      ],
      "smiles": "c1ccccc1[O]",
      "dummy_labels": {},
      "atom_highlights": {
        "6": "radical",
        "0": "position",
        "2": "position",
        "4": "position"
      },
      "atom_notes": {
        "6": "O (rad)",
        "0": "ortho (res)",
        "2": "para (res)"
      },
      "breakdown": [
        {
          "part": "phenoxy (Ph-O-)",
          "meaning": "페놀에서 산소의 수소가 빠진 구조",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "산소 위 홀전자가 벤젠 ortho/para 위치로 공명 안정화",
          "role": "radical"
        }
      ],
      "explanation": "페놀(Ph-OH)의 O–H 결합에서 수소가 빠져나간 산소 라디칼입니다. BHT 같은 산화방지제(antioxidant)가 라디칼을 포획할 때 형성됩니다.",
      "mechanism_tip": "비타민 E와 BHT는 페녹시 라디칼의 공명 및 입체 장애 안정화 덕분에 라디칼 연쇄 반응을 차단합니다.",
      "related": []
    },
    {
      "id": "alkoxy-radical",
      "display_name": "Alkoxy radical",
      "korean_name": "알콕시 라디칼",
      "category": "산소 라디칼",
      "aliases": [
        "alkoxy radical",
        "alkoxyl radical",
        "알콕시 라디칼"
      ],
      "smiles": "[*:1][O]",
      "dummy_labels": {
        "1": "R"
      },
      "atom_highlights": {
        "0": "substituent",
        "1": "radical"
      },
      "atom_notes": {
        "1": "O (rad)"
      },
      "breakdown": [
        {
          "part": "alkoxy (R-O-)",
          "meaning": "알킬기와 산소",
          "role": "scaffold"
        },
        {
          "part": "radical (•)",
          "meaning": "산소 원자 위 홀전자 (강한 H-추출 능력)",
          "role": "radical"
        }
      ],
      "explanation": "퍼옥사이드(RO–OR) 분해나 알코올 산화로 생성되는 산소 중심 라디칼입니다. 분자내 1,5-HAT(Barton 반응)나 β-절단(β-scission)의 핵심 중간체입니다.",
      "mechanism_tip": "O–H 결합 에너지가 매우 커서 지방족 C–H에서 수소를 쉽게 떼어옵니다.",
      "related": []
    },
    {
      "id": "benzylic-carbocation",
      "display_name": "Benzyl carbocation",
      "korean_name": "벤질 탄소 양이온",
      "category": "탄소 양이온 (Carbocation)",
      "aliases": [
        "benzyl carbocation",
        "benzylic carbocation",
        "benzyl cation",
        "벤질 양이온",
        "벤질 카보양이온"
      ],
      "smiles": "c1ccccc1[CH2+]",
      "dummy_labels": {},
      "atom_highlights": {
        "6": "charge",
        "0": "position",
        "2": "position",
        "4": "position"
      },
      "atom_notes": {
        "6": "benzylic (+)",
        "0": "ortho (res)",
        "2": "para (res)"
      },
      "breakdown": [
        {
          "part": "benzyl",
          "meaning": "벤젠 고리 바로 옆 CH₂ 자리",
          "role": "scaffold"
        },
        {
          "part": "carbocation (+)",
          "meaning": "빈 p-오비탈을 가진 양전하 탄소 (벤젠 고리와 공명 안정화)",
          "role": "charge"
        }
      ],
      "explanation": "벤질 위치 탄소에 양전하(+)가 형성된 중간체입니다. SN1 반응이 매우 빠르게 일어나는 이유입니다.",
      "mechanism_tip": "양전하가 ortho와 para 탄소로 공명 분산되므로, 전자 주는 기(EDG, 예: -OMe)가 para에 있으면 더 안정해집니다.",
      "related": [
        {
          "name": "Benzyl radical",
          "subtitle": "비교: 벤질 라디칼 (•)",
          "smiles": "c1ccccc1[CH2]",
          "dummy_labels": {},
          "query": "benzyl radical"
        }
      ]
    },
    {
      "id": "tert-butyl-carbocation",
      "display_name": "tert-Butyl carbocation",
      "korean_name": "터트-부틸 탄소 양이온",
      "category": "3차 탄소 양이온",
      "aliases": [
        "tert-butyl carbocation",
        "t-butyl carbocation",
        "tert-butyl cation",
        "터트 부틸 양이온"
      ],
      "smiles": "C[C+](C)C",
      "dummy_labels": {},
      "atom_highlights": {
        "1": "charge"
      },
      "atom_notes": {
        "1": "3-deg (+)"
      },
      "breakdown": [
        {
          "part": "tert-butyl",
          "meaning": "3차 탄소 중심",
          "role": "scaffold"
        },
        {
          "part": "carbocation (+)",
          "meaning": "평면 삼각형(sp²) 양이온",
          "role": "charge"
        }
      ],
      "explanation": "SN1 및 E1 반응에서 대표적으로 형성되는 3차 탄소 양이온입니다.",
      "mechanism_tip": "평면(sp²) 구조이므로 친핵체가 앞뒤 양쪽에서 동일하게 공격해 라세미 혼합물을 만듭니다.",
      "related": []
    },
    {
      "id": "enolate",
      "display_name": "Enolate ion",
      "korean_name": "에놀레이트 음이온",
      "category": "카보닐 음이온 (공명 안정화)",
      "aliases": [
        "enolate",
        "enolate ion",
        "ketone enolate",
        "에놀레이트"
      ],
      "smiles": "[*:1]C([O-])=C[*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "2": "charge",
        "3": "position"
      },
      "atom_notes": {
        "2": "O (-)",
        "3": "alpha (Nu-C)"
      },
      "breakdown": [
        {
          "part": "enol + -ate",
          "meaning": "카보닐의 α-수소가 염기에 의해 제거되어 생성된 음이온",
          "role": "charge"
        },
        {
          "part": "α-탄소 / 산소 공명",
          "meaning": "산소 음이온(O⁻)과 α-탄소 음이온(C⁻) 사이의 공명 혼성체",
          "role": "position"
        }
      ],
      "explanation": "알돌 반응, 클라이젠 축합, α-알킬화 반응의 핵심 친핵체입니다. 음전하는 산소에 더 많이 분포하지만, 탄소 친전자체와의 반응은 주로 α-탄소에서 일어납니다.",
      "mechanism_tip": "LDA 같은 부피 큰 강염기를 쓰면 입체 장애가 적은 쪽(kinetic enolate)이 우선 생성됩니다.",
      "related": [
        {
          "name": "α-Carbonyl radical",
          "subtitle": "비교: α-라디칼",
          "smiles": "[*:1]C(=O)[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-carbonyl radical"
        }
      ]
    },
    {
      "id": "benzyne",
      "display_name": "ortho-Benzyne (Aryne)",
      "korean_name": "오르토-벤자인",
      "category": "반응성 중간체 (아라인)",
      "aliases": [
        "benzyne",
        "ortho-benzyne",
        "o-benzyne",
        "aryne",
        "벤자인"
      ],
      "smiles": "C1=CC#CC=C1",
      "dummy_labels": {},
      "atom_highlights": {
        "2": "position",
        "3": "position"
      },
      "atom_notes": {
        "2": "strained triple",
        "3": "triple bond"
      },
      "breakdown": [
        {
          "part": "benz- + -yne",
          "meaning": "벤젠 고리 안에 형식적 삼중결합이 포함된 극도로 변형된 중간체",
          "role": "scaffold"
        }
      ],
      "explanation": "할로벤젠을 강염기(NaNH₂)로 처리하거나 Kobayshi 전구체(o-TMS 아릴 트리플레이트 + F⁻)로부터 생성되는 고반응성 중간체입니다.",
      "mechanism_tip": "고리 내 sp² 오비탈의 약한 옆면 겹침으로 형성되어 친핵체 첨가나 Diels–Alder 반응이 매우 빠르게 일어납니다.",
      "related": []
    },
    {
      "id": "alpha-haloketone",
      "display_name": "α-Haloketone",
      "korean_name": "알파-할로케톤",
      "category": "카보닐 유도체 (일반화 구조)",
      "aliases": [
        "alpha-haloketone",
        "α-haloketone",
        "alpha haloketone",
        "알파 할로케톤"
      ],
      "smiles": "[*:1]C(=O)C([*:2])[*:3]",
      "dummy_labels": {
        "1": "R",
        "2": "X",
        "3": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "reference",
        "3": "position",
        "4": "substituent"
      },
      "atom_notes": {
        "1": "C=O",
        "3": "alpha",
        "4": "X (F,Cl,Br,I)"
      },
      "breakdown": [
        {
          "part": "ketone (R-C(=O)-C)",
          "meaning": "기준 카보닐기(케톤)",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "카보닐 탄소 바로 옆 위치",
          "role": "position"
        },
        {
          "part": "halo (X)",
          "meaning": "α-탄소에 치환된 할로겐(X = F, Cl, Br, I)",
          "role": "substituent"
        }
      ],
      "explanation": "카보닐기 바로 옆 α-탄소에 할로겐이 치환된 케톤입니다. SN2 반응이 매우 빠르며, Favorskii 자리옮김이나 α-카보닐 라디칼 생성 전구체로 중요합니다.",
      "mechanism_tip": "C–X 결합의 σ* 오비탈과 C=O π* 오비탈이 상호작용해 일반 알킬 할라이드보다 친핵성 치환이 훨씬 잘 일어납니다.",
      "related": [
        {
          "name": "α-Carbonyl radical",
          "subtitle": "C–X 절단 시 생성 라디칼",
          "smiles": "[*:1]C(=O)[CH][*:2]",
          "dummy_labels": {
            "1": "R",
            "2": "R'"
          },
          "query": "alpha-carbonyl radical"
        }
      ]
    },
    {
      "id": "alpha-haloester",
      "display_name": "α-Haloester",
      "korean_name": "알파-할로에스터",
      "category": "카보닐 유도체 (일반화 구조)",
      "aliases": [
        "alpha-haloester",
        "α-haloester",
        "alpha haloester",
        "알파 할로에스터"
      ],
      "smiles": "[*:1]OC(=O)C([*:2])[*:3]",
      "dummy_labels": {
        "1": "R",
        "2": "X",
        "3": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "reference",
        "3": "reference",
        "4": "position",
        "5": "substituent"
      },
      "atom_notes": {
        "2": "C=O",
        "4": "alpha",
        "5": "X"
      },
      "breakdown": [
        {
          "part": "ester (-COOR)",
          "meaning": "기준 에스터 작용기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "에스터 카보닐 바로 옆 탄소",
          "role": "position"
        },
        {
          "part": "halo (X)",
          "meaning": "할로겐 치환기 (F, Cl, Br, I)",
          "role": "substituent"
        }
      ],
      "explanation": "에스터의 α-위치에 할로겐(X)이 붙은 구조로, Reformatsky 반응이나 ATRP 라디칼 개시제로 널리 쓰입니다.",
      "mechanism_tip": "Zn 금속과 반응하면 아연 에놀레이트(Reformatsky 시약)를 형성해 알데하이드/케톤과 β-hydroxy ester를 만듭니다.",
      "related": []
    },
    {
      "id": "alpha-haloamide",
      "display_name": "α-Haloamide",
      "korean_name": "알파-할로아마이드",
      "category": "카보닐 유도체 (일반화 구조)",
      "aliases": [
        "alpha-haloamide",
        "α-haloamide",
        "alpha haloamide",
        "알파 할로아마이드"
      ],
      "smiles": "[*:1]NC(=O)C([*:2])[*:3]",
      "dummy_labels": {
        "1": "R",
        "2": "X",
        "3": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "reference",
        "3": "reference",
        "4": "position",
        "5": "substituent"
      },
      "atom_notes": {
        "2": "C=O",
        "4": "alpha",
        "5": "X"
      },
      "breakdown": [
        {
          "part": "amide (-CONHR)",
          "meaning": "기준 아마이드 작용기",
          "role": "scaffold"
        },
        {
          "part": "α (alpha)",
          "meaning": "아마이드 카보닐 바로 옆 탄소",
          "role": "position"
        },
        {
          "part": "halo (X)",
          "meaning": "할로겐 치환기 (F, Cl, Br, I)",
          "role": "substituent"
        }
      ],
      "explanation": "아마이드 카보닐기 바로 옆 α-탄소에 할로겐이 치환된 구조입니다. 라디칼 고리화(ATRC)로 락탐(lactam)을 합성할 때 핵심 기질입니다.",
      "mechanism_tip": "구리(Cu) 촉매나 광촉매로 C–X를 끊으면 α-카보닐 라디칼이 생겨 분자내 알켄과 고리화합니다.",
      "related": []
    },
    {
      "id": "beta-ketoester",
      "display_name": "β-Ketoester",
      "korean_name": "베타-케토에스터",
      "category": "1,3-다이카보닐 화합물",
      "aliases": [
        "beta-ketoester",
        "β-ketoester",
        "beta-keto ester",
        "β-keto ester",
        "베타 케토에스터"
      ],
      "smiles": "[*:1]C(=O)CC(=O)O[*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "1": "substituent",
        "2": "substituent",
        "3": "position",
        "4": "reference",
        "5": "reference",
        "6": "reference"
      },
      "atom_notes": {
        "1": "beta (C=O)",
        "3": "alpha (acidic)",
        "4": "ester C=O"
      },
      "breakdown": [
        {
          "part": "ester (-COOR')",
          "meaning": "우선순위가 높은 기준 에스터 작용기",
          "role": "scaffold"
        },
        {
          "part": "β (beta)",
          "meaning": "에스터 카보닐에서 두 번째(α 다음) 탄소 위치",
          "role": "position"
        },
        {
          "part": "keto (C=O)",
          "meaning": "β-위치에 놓인 케톤 카보닐기",
          "role": "substituent"
        }
      ],
      "explanation": "에스터 기준 β-위치에 케톤이 있는 1,3-다이카보닐 구조입니다. 두 카보닐 사이 α-CH₂의 pKa가 약 11로 매우 산성이라 에놀레이트를 쉽게 형성합니다.",
      "mechanism_tip": "Claisen 축합의 생성물이며, 알킬화 후 가수분해·탈탄산(decarboxylation)을 통해 치환 케톤을 합성합니다.",
      "related": []
    },
    {
      "id": "enone",
      "display_name": "α,β-Unsaturated ketone (Enone)",
      "korean_name": "알파,베타-불포화 케톤 (에논)",
      "category": "공액 카보닐 화합물",
      "aliases": [
        "alpha,beta-unsaturated ketone",
        "α,β-unsaturated ketone",
        "enone",
        "michael acceptor",
        "알파 베타 불포화 케톤",
        "에논"
      ],
      "smiles": "[*:1]C(=O)C=C[*:2]",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_highlights": {
        "1": "reference",
        "2": "reference",
        "3": "position",
        "4": "substituent"
      },
      "atom_notes": {
        "1": "C=O (1,2)",
        "3": "alpha",
        "4": "beta (1,4)"
      },
      "breakdown": [
        {
          "part": "ketone (C=O)",
          "meaning": "기준 카보닐기",
          "role": "scaffold"
        },
        {
          "part": "α,β-unsaturated",
          "meaning": "α-탄소와 β-탄소 사이에 공액 이중결합(C=C)이 존재",
          "role": "position"
        }
      ],
      "explanation": "카보닐기(C=O)와 이중결합(C=C)이 공액된 구조입니다. 공명 구조 때문에 β-탄소가 부분 양전하(δ+)를 띠어 1,4-공액 첨가(마이클 첨가)의 표적이 됩니다.",
      "mechanism_tip": "무른(soft) 친핵체(Gilman 시약, 에놀레이트, 친핵성 라디칼)는 β-탄소(1,4-첨가), 딱딱한(hard) 친핵체(RLi)는 카보닐 탄소(1,2-첨가)를 공격합니다.",
      "related": []
    }
  ],
  "KOREAN_ALIASES": {
    "벤젠": "benzene",
    "톨루엔": "toluene",
    "페놀": "phenol",
    "아닐린": "aniline",
    "벤즈아마이드": "benzamide",
    "벤즈아미드": "benzamide",
    "벤조산": "benzoic acid",
    "벤즈알데하이드": "benzaldehyde",
    "벤즈알데히드": "benzaldehyde",
    "아세토페논": "acetophenone",
    "스타이렌": "styrene",
    "스티렌": "styrene",
    "아니솔": "anisole",
    "니트로벤젠": "nitrobenzene",
    "아스피린": "aspirin",
    "카페인": "caffeine",
    "이부프로펜": "ibuprofen",
    "아세트아미노펜": "acetaminophen",
    "타이레놀": "acetaminophen",
    "아세톤": "acetone",
    "에탄올": "ethanol",
    "메탄올": "methanol",
    "아세트산": "acetic acid",
    "피리딘": "pyridine",
    "인돌": "indole",
    "나프탈렌": "naphthalene",
    "사이클로헥산": "cyclohexane",
    "사이클로헥사논": "cyclohexanone",
    "클로로벤젠": "chlorobenzene",
    "브로모벤젠": "bromobenzene",
    "요오드벤젠": "iodobenzene",
    "플루오로벤젠": "fluorobenzene",
    "포도당": "glucose",
    "글루코스": "glucose"
  },
  "AROMATIC_SCAFFOLDS": {
    "benzamide": {
      "group_smiles": "C(=O)N",
      "display": "benzamide",
      "ko": "벤즈아마이드",
      "ref_desc": "아마이드기(-C(=O)NH₂)"
    },
    "benzoic acid": {
      "group_smiles": "C(=O)O",
      "display": "benzoic acid",
      "ko": "벤조산",
      "ref_desc": "카복실기(-COOH)"
    },
    "benzaldehyde": {
      "group_smiles": "C=O",
      "display": "benzaldehyde",
      "ko": "벤즈알데하이드",
      "ref_desc": "알데하이드기(-CHO)"
    },
    "aniline": {
      "group_smiles": "N",
      "display": "aniline",
      "ko": "아닐린",
      "ref_desc": "아미노기(-NH₂)"
    },
    "phenol": {
      "group_smiles": "O",
      "display": "phenol",
      "ko": "페놀",
      "ref_desc": "하이드록시기(-OH)"
    },
    "toluene": {
      "group_smiles": "C",
      "display": "toluene",
      "ko": "톨루엔",
      "ref_desc": "메틸기(-CH₃)"
    },
    "anisole": {
      "group_smiles": "OC",
      "display": "anisole",
      "ko": "아니솔",
      "ref_desc": "메톡시기(-OCH₃)"
    },
    "acetophenone": {
      "group_smiles": "C(=O)C",
      "display": "acetophenone",
      "ko": "아세토페논",
      "ref_desc": "아세틸기(-COCH₃)"
    },
    "styrene": {
      "group_smiles": "C=C",
      "display": "styrene",
      "ko": "스타이렌",
      "ref_desc": "바이닐기(-CH=CH₂)"
    },
    "benzonitrile": {
      "group_smiles": "C#N",
      "display": "benzonitrile",
      "ko": "벤조나이트릴",
      "ref_desc": "사이아노기(-CN)"
    },
    "nitrobenzene": {
      "group_smiles": "[N+](=O)[O-]",
      "display": "nitrobenzene",
      "ko": "나이트로벤젠",
      "ref_desc": "나이트로기(-NO₂)"
    },
    "acetanilide": {
      "group_smiles": "NC(=O)C",
      "display": "acetanilide",
      "ko": "아세트아닐라이드",
      "ref_desc": "아세트아미도기(-NHCOCH₃)"
    },
    "benzoyl chloride": {
      "group_smiles": "C(=O)Cl",
      "display": "benzoyl chloride",
      "ko": "염화벤조일",
      "ref_desc": "산염화물기(-COCl)"
    },
    "benzyl alcohol": {
      "group_smiles": "CO",
      "display": "benzyl alcohol",
      "ko": "벤질 알코올",
      "ref_desc": "하이드록시메틸기(-CH₂OH)"
    },
    "benzylamine": {
      "group_smiles": "CN",
      "display": "benzylamine",
      "ko": "벤질아민",
      "ref_desc": "아미노메틸기(-CH₂NH₂)"
    },
    "benzyl bromide": {
      "group_smiles": "CBr",
      "display": "benzyl bromide",
      "ko": "벤질 브로마이드",
      "ref_desc": "브로모메틸기(-CH₂Br)"
    },
    "benzyl chloride": {
      "group_smiles": "CCl",
      "display": "benzyl chloride",
      "ko": "벤질 클로라이드",
      "ref_desc": "클로로메틸기(-CH₂Cl)"
    },
    "methyl benzoate": {
      "group_smiles": "C(=O)OC",
      "display": "methyl benzoate",
      "ko": "메틸 벤조에이트",
      "ref_desc": "메틸 에스터기(-COOCH₃)"
    },
    "benzenesulfonic acid": {
      "group_smiles": "S(=O)(=O)O",
      "display": "benzenesulfonic acid",
      "ko": "벤젠설폰산",
      "ref_desc": "설폰산기(-SO₃H)"
    },
    "bromobenzene": {
      "group_smiles": "Br",
      "display": "bromobenzene",
      "ko": "브로모벤젠",
      "ref_desc": "브로모기(-Br)"
    },
    "chlorobenzene": {
      "group_smiles": "Cl",
      "display": "chlorobenzene",
      "ko": "클로로벤젠",
      "ref_desc": "클로로기(-Cl)"
    },
    "iodobenzene": {
      "group_smiles": "I",
      "display": "iodobenzene",
      "ko": "요오드벤젠",
      "ref_desc": "아이오도기(-I)"
    },
    "fluorobenzene": {
      "group_smiles": "F",
      "display": "fluorobenzene",
      "ko": "플루오로벤젠",
      "ref_desc": "플루오로기(-F)"
    }
  },
  "SUBSTITUENTS": {
    "halo": {
      "smiles": "[*:1]",
      "dummy_label": "X",
      "desc": "할로겐 치환기 (X = F, Cl, Br, I)",
      "note": "X (F,Cl,Br,I)"
    },
    "halogen": {
      "smiles": "[*:1]",
      "dummy_label": "X",
      "desc": "할로겐 치환기 (X = F, Cl, Br, I)",
      "note": "X"
    },
    "halogeno": {
      "smiles": "[*:1]",
      "dummy_label": "X",
      "desc": "할로겐 치환기 (X = F, Cl, Br, I)",
      "note": "X"
    },
    "alkyl": {
      "smiles": "[*:1]",
      "dummy_label": "R",
      "desc": "알킬 치환기 (R)",
      "note": "R (alkyl)"
    },
    "aryl": {
      "smiles": "[*:1]",
      "dummy_label": "Ar",
      "desc": "아릴 치환기 (Ar)",
      "note": "Ar (aryl)"
    },
    "alkoxy": {
      "smiles": "O[*:1]",
      "dummy_label": "R",
      "desc": "알콕시 치환기 (-OR)",
      "note": "-OR"
    },
    "acyl": {
      "smiles": "C(=O)[*:1]",
      "dummy_label": "R",
      "desc": "아실 치환기 (-COR)",
      "note": "-COR"
    },
    "fluoro": {
      "smiles": "F",
      "dummy_label": null,
      "desc": "플루오로기 (-F)",
      "note": "-F"
    },
    "chloro": {
      "smiles": "Cl",
      "dummy_label": null,
      "desc": "클로로기 (-Cl)",
      "note": "-Cl"
    },
    "bromo": {
      "smiles": "Br",
      "dummy_label": null,
      "desc": "브로모기 (-Br)",
      "note": "-Br"
    },
    "iodo": {
      "smiles": "I",
      "dummy_label": null,
      "desc": "아이오도기 (-I)",
      "note": "-I"
    },
    "methyl": {
      "smiles": "C",
      "dummy_label": null,
      "desc": "메틸기 (-CH₃)",
      "note": "-Me"
    },
    "ethyl": {
      "smiles": "CC",
      "dummy_label": null,
      "desc": "에틸기 (-CH₂CH₃)",
      "note": "-Et"
    },
    "propyl": {
      "smiles": "CCC",
      "dummy_label": null,
      "desc": "프로필기 (-C₃H₇)",
      "note": "-Pr"
    },
    "isopropyl": {
      "smiles": "C(C)C",
      "dummy_label": null,
      "desc": "아이소프로필기 (-iPr)",
      "note": "-iPr"
    },
    "tert-butyl": {
      "smiles": "C(C)(C)C",
      "dummy_label": null,
      "desc": "터트-부틸기 (-tBu)",
      "note": "-tBu"
    },
    "t-butyl": {
      "smiles": "C(C)(C)C",
      "dummy_label": null,
      "desc": "터트-부틸기 (-tBu)",
      "note": "-tBu"
    },
    "trifluoromethyl": {
      "smiles": "C(F)(F)F",
      "dummy_label": null,
      "desc": "트라이플루오로메틸기 (-CF₃)",
      "note": "-CF₃"
    },
    "methoxy": {
      "smiles": "OC",
      "dummy_label": null,
      "desc": "메톡시기 (-OCH₃)",
      "note": "-OMe"
    },
    "ethoxy": {
      "smiles": "OCC",
      "dummy_label": null,
      "desc": "에톡시기 (-OCH₂CH₃)",
      "note": "-OEt"
    },
    "hydroxy": {
      "smiles": "O",
      "dummy_label": null,
      "desc": "하이드록시기 (-OH)",
      "note": "-OH"
    },
    "amino": {
      "smiles": "N",
      "dummy_label": null,
      "desc": "아미노기 (-NH₂)",
      "note": "-NH₂"
    },
    "dimethylamino": {
      "smiles": "N(C)C",
      "dummy_label": null,
      "desc": "다이메틸아미노기 (-NMe₂)",
      "note": "-NMe₂"
    },
    "nitro": {
      "smiles": "[N+](=O)[O-]",
      "dummy_label": null,
      "desc": "나이트로기 (-NO₂)",
      "note": "-NO₂"
    },
    "cyano": {
      "smiles": "C#N",
      "dummy_label": null,
      "desc": "사이아노기 (-CN)",
      "note": "-CN"
    },
    "formyl": {
      "smiles": "C=O",
      "dummy_label": null,
      "desc": "포밀기 (-CHO)",
      "note": "-CHO"
    },
    "acetyl": {
      "smiles": "C(=O)C",
      "dummy_label": null,
      "desc": "아세틸기 (-COCH₃)",
      "note": "-Ac"
    },
    "carboxy": {
      "smiles": "C(=O)O",
      "dummy_label": null,
      "desc": "카복실기 (-COOH)",
      "note": "-COOH"
    },
    "phenyl": {
      "smiles": "c1ccccc1",
      "dummy_label": null,
      "desc": "페닐기 (-Ph)",
      "note": "-Ph"
    },
    "vinyl": {
      "smiles": "C=C",
      "dummy_label": null,
      "desc": "바이닐기 (-CH=CH₂)",
      "note": "-vinyl"
    },
    "azido": {
      "smiles": "[N-]=[N+]=N",
      "dummy_label": null,
      "desc": "아지도기 (-N₃)",
      "note": "-N₃"
    },
    "mercapto": {
      "smiles": "S",
      "dummy_label": null,
      "desc": "싸이올기 (-SH)",
      "note": "-SH"
    },
    "thiol": {
      "smiles": "S",
      "dummy_label": null,
      "desc": "싸이올기 (-SH)",
      "note": "-SH"
    },
    "acetamido": {
      "smiles": "NC(=O)C",
      "dummy_label": null,
      "desc": "아세트아미도기 (-NHAc)",
      "note": "-NHAc"
    },
    "benzamido": {
      "smiles": "NC(=O)c1ccccc1",
      "dummy_label": null,
      "desc": "벤즈아미도기 (-NHCOPh)",
      "note": "-NHBz"
    }
  },
  "STUDY_PRESETS": [
    {
      "label": "α-benzamidoyl radical",
      "query": "alpha-benzamidoyl radical",
      "tag": "라디칼"
    },
    {
      "label": "ortho-halobenzamide",
      "query": "ortho-halobenzamide",
      "tag": "일반화"
    },
    {
      "label": "o-aryl radical (1,5-HAT 전)",
      "query": "ortho-aryl radical of benzamide",
      "tag": "1,5-HAT"
    },
    {
      "label": "benzamidyl radical (N•)",
      "query": "benzamidyl radical",
      "tag": "비교"
    },
    {
      "label": "meta-nitrobenzoic acid",
      "query": "meta-nitrobenzoic acid",
      "tag": "위치"
    },
    {
      "label": "para-methoxyaniline",
      "query": "para-methoxyaniline",
      "tag": "위치"
    },
    {
      "label": "α-carbonyl radical",
      "query": "alpha-carbonyl radical",
      "tag": "라디칼"
    },
    {
      "label": "benzyl radical",
      "query": "benzyl radical",
      "tag": "공명"
    },
    {
      "label": "allyl radical",
      "query": "allyl radical",
      "tag": "공명"
    },
    {
      "label": "β-ketoester",
      "query": "beta-ketoester",
      "tag": "카보닐"
    },
    {
      "label": "α,β-unsaturated ketone",
      "query": "alpha,beta-unsaturated ketone",
      "tag": "공액"
    },
    {
      "label": "2-bromobenzamide",
      "query": "2-bromobenzamide",
      "tag": "IUPAC"
    }
  ],
  "PAPER_COMPOUND_DICT": [
    {
      "name": "AIBN (Azobisisobutyronitrile)",
      "korean_name": "아조비스아이소부티로나이트릴 (라디칼 개시제)",
      "aliases": [
        "AIBN",
        "azobisisobutyronitrile"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CC(C)(C#N)N=NC(C)(C)C#N",
      "explanation": "가열 시 N2 가스를 방출하며 2-시아노프로필 라디칼을 생성하는 대표적인 열적 라디칼 개시제입니다."
    },
    {
      "name": "TEMPO",
      "korean_name": "템포 (라디칼 포획제)",
      "aliases": [
        "TEMPO"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CC1(C)CCCC(C)(C)N1[O]",
      "explanation": "안정한 나이트록사이드 자유 라디칼로, 탄소 라디칼 중간체를 포획해 라디칼 메커니즘을 증명(TEMPO trapping)할 때 필수적으로 쓰입니다."
    },
    {
      "name": "Bu3SnH (Tributyltin hydride)",
      "korean_name": "트라이부틸주석 하이드라이드",
      "aliases": [
        "Bu3SnH",
        "n-Bu3SnH",
        "tributyltin hydride",
        "TBTH"
      ],
      "case_sensitive": false,
      "role": "reagent",
      "smiles": "CCCC[SnH](CCCC)CCCC",
      "explanation": "아릴/알킬 할라이드(C–Br, C–I)에서 할로겐을 떼어내 라디칼을 생성하고 H 원자를 공급하는 고전적 라디칼 매개체입니다."
    },
    {
      "name": "TTMSS (Tris(trimethylsilyl)silane)",
      "korean_name": "트리스(트라이메틸실릴)실레인",
      "aliases": [
        "TTMSS",
        "(TMS)3SiH",
        "tris(trimethylsilyl)silane"
      ],
      "case_sensitive": false,
      "role": "reagent",
      "smiles": "C[Si](C)(C)[SiH]([Si](C)(C)C)[Si](C)(C)C",
      "explanation": "독성이 있는 Bu3SnH를 대체하는 친환경 실레인계 라디칼 매개체(수소 공여체)입니다."
    },
    {
      "name": "NBS (N-Bromosuccinimide)",
      "korean_name": "N-브로모석신이미드",
      "aliases": [
        "NBS",
        "N-bromosuccinimide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "O=C1CCC(=O)N1Br",
      "explanation": "알릴릭/벤질릭 라디칼 브롬화(Wohl–Ziegler 반응) 및 친전자성 브롬화 시약입니다."
    },
    {
      "name": "NCS (N-Chlorosuccinimide)",
      "korean_name": "N-클로로석신이미드",
      "aliases": [
        "NCS",
        "N-chlorosuccinimide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "O=C1CCC(=O)N1Cl",
      "explanation": "선택적 염소화 시약으로 쓰이는 N-할로이미드입니다."
    },
    {
      "name": "NIS (N-Iodosuccinimide)",
      "korean_name": "N-아이오도석신이미드",
      "aliases": [
        "NIS",
        "N-iodosuccinimide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "O=C1CCC(=O)N1I",
      "explanation": "아이오딘화 시약 및 라디칼 산화제로 활용됩니다."
    },
    {
      "name": "BPO (Benzoyl peroxide)",
      "korean_name": "과산화벤조일",
      "aliases": [
        "BPO",
        "benzoyl peroxide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "O=C(OOC(=O)c1ccccc1)c1ccccc1",
      "explanation": "O–O 결합이 쉽게 균일 분해되어 벤조일옥시/페닐 라디칼을 만드는 라디칼 개시제입니다."
    },
    {
      "name": "DTBP (Di-tert-butyl peroxide)",
      "korean_name": "다이-터트-부틸 퍼옥사이드",
      "aliases": [
        "DTBP",
        "di-tert-butyl peroxide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CC(C)(C)OOC(C)(C)C",
      "explanation": "가열 시 tert-부톡시 라디칼(tBuO•)을 생성해 C–H 결합에서 수소를 떼어내는 산화제/개시제입니다."
    },
    {
      "name": "TBHP (tert-Butyl hydroperoxide)",
      "korean_name": "터트-부틸 하이드로퍼옥사이드",
      "aliases": [
        "TBHP",
        "tert-butyl hydroperoxide"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CC(C)(C)OO",
      "explanation": "라디칼 산화 및 에폭시화 반응에 자주 사용되는 과산화물 시약입니다."
    },
    {
      "name": "BHT (Butylated hydroxytoluene)",
      "korean_name": "부틸화 하이드록시톨루엔 (라디칼 억제제)",
      "aliases": [
        "BHT"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "Cc1cc(C(C)(C)C)c(O)c(C(C)(C)C)c1",
      "explanation": "입체 장애가 큰 페놀계 라디칼 포획제(scavenger)로, 반응이 라디칼 경로인지 검증할 때 첨가합니다."
    },
    {
      "name": "DBU",
      "korean_name": "1,8-다이아자바이사이클로[5.4.0]운데크-7-엔",
      "aliases": [
        "DBU"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "C1CCC2=NCCCN2CC1",
      "explanation": "친핵성이 낮은 강유기염기(non-nucleophilic base)입니다."
    },
    {
      "name": "DMAP",
      "korean_name": "4-다이메틸아미노피리딘",
      "aliases": [
        "DMAP"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CN(C)c1ccncc1",
      "explanation": "아실화/에스터화 반응의 대표적인 친핵성 촉매입니다."
    },
    {
      "name": "DIPEA (Hünig's base)",
      "korean_name": "다이아이소프로필에틸아민",
      "aliases": [
        "DIPEA",
        "i-Pr2NEt",
        "DIEA"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CCN(C(C)C)C(C)C",
      "explanation": "입체 장애가 큰 3차 아민 염기이자 광촉매 반응의 희생 전자 공여체입니다."
    },
    {
      "name": "Triethylamine (Et3N)",
      "korean_name": "트라이에틸아민",
      "aliases": [
        "Et3N",
        "TEA",
        "triethylamine"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "CCN(CC)CC",
      "explanation": "유기합성에서 가장 흔한 3차 아민 염기 및 광촉매 전자 공여체입니다."
    },
    {
      "name": "TFA (Trifluoroacetic acid)",
      "korean_name": "트라이플루오로아세트산",
      "aliases": [
        "TFA",
        "trifluoroacetic acid"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "O=C(O)C(F)(F)F",
      "explanation": "강산성 유기산으로 Boc 탈보호 및 산 촉매 반응에 쓰입니다."
    },
    {
      "name": "Hantzsch ester",
      "korean_name": "한치 에스터 (수소/전자 공여체)",
      "aliases": [
        "Hantzsch ester",
        "HEH"
      ],
      "case_sensitive": false,
      "role": "reagent",
      "smiles": "CCOC(=O)C1=C(C)NC(C)=C(C(=O)OCC)C1",
      "explanation": "NADH 모방체로, 가시광 광산화환원(photoredox) 반응에서 환원제 및 수소 원자 공여체(HAT)로 쓰입니다."
    },
    {
      "name": "4CzIPN",
      "korean_name": "4CzIPN (유기 광촉매)",
      "aliases": [
        "4CzIPN"
      ],
      "case_sensitive": true,
      "role": "reagent",
      "smiles": "N#Cc1c(N2c3ccccc3c3ccccc32)c(C#N)c(N2c3ccccc3c3ccccc32)c(N2c3ccccc3c3ccccc32)c1N1c2ccccc2c2ccccc21",
      "explanation": "금속 없이 가시광선으로 단일전자 이동(SET)을 유도하는 대표적인 유기 광산화환원 촉매입니다."
    },
    {
      "name": "Benzamide",
      "korean_name": "벤즈아마이드",
      "aliases": [
        "benzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "NC(=O)c1ccccc1",
      "explanation": "벤젠 고리에 1차 아마이드기(-CONH2)가 결합한 기본 모핵입니다."
    },
    {
      "name": "N-Alkylbenzamide",
      "korean_name": "N-알킬벤즈아마이드",
      "aliases": [
        "N-alkylbenzamide",
        "N-alkylbenzamides",
        "N-alkyl benzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "c1ccccc1C(=O)NC[*:1]",
      "dummy_labels": {
        "1": "R"
      },
      "explanation": "아마이드 질소(N)에 알킬 사슬이 치환된 벤즈아마이드로, 질소 옆 α-C–H가 1,5-HAT의 표적이 됩니다."
    },
    {
      "name": "N-Methylbenzamide",
      "korean_name": "N-메틸벤즈아마이드",
      "aliases": [
        "N-methylbenzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "CNC(=O)c1ccccc1",
      "explanation": "가장 간단한 N-알킬 벤즈아마이드 기질입니다."
    },
    {
      "name": "N-Benzylbenzamide",
      "korean_name": "N-벤질벤즈아마이드",
      "aliases": [
        "N-benzylbenzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=C(NCc1ccccc1)c1ccccc1",
      "explanation": "질소 옆 α-위치가 벤질릭 탄소인 벤즈아마이드로 α-라디칼 생성이 매우 유리합니다."
    },
    {
      "name": "N,N-Dimethylbenzamide",
      "korean_name": "N,N-다이메틸벤즈아마이드",
      "aliases": [
        "N,N-dimethylbenzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "CN(C)C(=O)c1ccccc1",
      "explanation": "아마이드 질소(N)에 메틸기 2개가 치환된 대표적인 3차 벤즈아마이드 기질입니다. 질소 옆 α-메틸 C–H가 HAT/산화 반응의 표적이 됩니다."
    },
    {
      "name": "N,N-Diethylbenzamide",
      "korean_name": "N,N-다이에틸벤즈아마이드",
      "aliases": [
        "N,N-diethylbenzamide"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "CCN(CC)C(=O)c1ccccc1",
      "explanation": "아마이드 질소에 에틸기 2개가 결합한 3차 벤즈아마이드로, 2차 α-CH2에서 1,5-HAT를 통해 안정한 α-벤즈아미도일 라디칼을 형성합니다."
    },
    {
      "name": "Isoindolinone (Phthalimidine)",
      "korean_name": "아이소인돌리논",
      "aliases": [
        "isoindolinone",
        "isoindolinones",
        "phthalimidine"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=C1NCc2ccccc12",
      "explanation": "벤젠 고리에 5원자 락탐(γ-lactam)이 융합된 헤테로고리로, ortho-할로벤즈아마이드 라디칼 고리화의 대표 생성물입니다."
    },
    {
      "name": "Oxindole",
      "korean_name": "옥신돌",
      "aliases": [
        "oxindole",
        "oxindoles"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=C1Cc2ccccc2N1",
      "explanation": "아크릴아마이드/아닐라이드 라디칼 고리화로 합성되는 중요한 생리활성 락탐 골격입니다."
    },
    {
      "name": "Phenanthridinone",
      "korean_name": "페난트리디논",
      "aliases": [
        "phenanthridinone",
        "phenanthridinones"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=c1[nH]c2ccccc2c2ccccc12",
      "explanation": "N-아릴 벤즈아마이드의 라디칼 방향족 고리화로 형성되는 3고리 락탐 골격입니다."
    },
    {
      "name": "2-Pyrrolidone (γ-Lactam)",
      "korean_name": "감마-락탐 (2-피롤리돈)",
      "aliases": [
        "gamma-lactam",
        "γ-lactam",
        "2-pyrrolidone"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=C1CCCN1",
      "explanation": "5원자 고리형 아마이드(γ-락탐) 기본 골격입니다."
    },
    {
      "name": "Indole",
      "korean_name": "인돌",
      "aliases": [
        "indole"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "c1ccc2[nH]ccc2c1",
      "explanation": "벤젠과 피롤이 융합된 대표적인 질소 헤테로고리입니다."
    },
    {
      "name": "Quinoline",
      "korean_name": "퀴놀린",
      "aliases": [
        "quinoline"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "c1ccc2ncccc2c1",
      "explanation": "벤젠과 피리딘이 융합된 헤테로방향족 화합물입니다."
    },
    {
      "name": "Pyridine",
      "korean_name": "피리딘",
      "aliases": [
        "pyridine"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "c1ccncc1",
      "explanation": "6원자 질소 방향족 고리이자 염기/리간드로 널리 쓰입니다."
    },
    {
      "name": "Styrene",
      "korean_name": "스타이렌",
      "aliases": [
        "styrene",
        "styrenes"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "C=Cc1ccccc1",
      "explanation": "라디칼 첨가 시 안정한 벤질 라디칼 중간체를 형성하는 대표적인 알켄 기질입니다."
    },
    {
      "name": "Acrylonitrile",
      "korean_name": "아크릴로나이트릴",
      "aliases": [
        "acrylonitrile"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "C=CC#N",
      "explanation": "친핵성 라디칼(예: α-아미노/α-벤즈아미도일 라디칼)이 매우 빠르게 첨가되는 전자 부족 알켄(Giese 수용체)입니다."
    },
    {
      "name": "Methyl acrylate",
      "korean_name": "메틸 아크릴레이트",
      "aliases": [
        "methyl acrylate"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "C=CC(=O)OC",
      "explanation": "대표적인 마이클/Giese 라디칼 수용체 알켄입니다."
    },
    {
      "name": "Benzoic acid",
      "korean_name": "벤조산",
      "aliases": [
        "benzoic acid"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=C(O)c1ccccc1",
      "explanation": "방향족 카복실산 기본 골격입니다."
    },
    {
      "name": "Benzaldehyde",
      "korean_name": "벤즈알데하이드",
      "aliases": [
        "benzaldehyde"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "O=Cc1ccccc1",
      "explanation": "방향족 알데하이드로, HAT를 통해 벤조일 라디칼의 전구체가 됩니다."
    },
    {
      "name": "Aniline",
      "korean_name": "아닐린",
      "aliases": [
        "aniline"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "Nc1ccccc1",
      "explanation": "벤젠에 아미노기(-NH2)가 붙은 방향족 아민입니다."
    },
    {
      "name": "Phenol",
      "korean_name": "페놀",
      "aliases": [
        "phenol"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "Oc1ccccc1",
      "explanation": "벤젠 고리에 하이드록시기(-OH)가 직접 결합한 화합물입니다."
    },
    {
      "name": "Acetophenone",
      "korean_name": "아세토페논",
      "aliases": [
        "acetophenone"
      ],
      "case_sensitive": false,
      "role": "substrate",
      "smiles": "CC(=O)c1ccccc1",
      "explanation": "가장 간단한 방향족 메틸 케톤입니다."
    },
    {
      "name": "DMF (N,N-Dimethylformamide)",
      "korean_name": "다이메틸폼아마이드 (용매)",
      "aliases": [
        "DMF",
        "N,N-dimethylformamide"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "CN(C)C=O",
      "explanation": "극성 비양성자성 용매입니다."
    },
    {
      "name": "DMSO (Dimethyl sulfoxide)",
      "korean_name": "다이메틸 설폭사이드 (용매)",
      "aliases": [
        "DMSO",
        "dimethyl sulfoxide"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "CS(=O)C",
      "explanation": "고비점 극성 비양성자성 용매입니다."
    },
    {
      "name": "MeCN (Acetonitrile)",
      "korean_name": "아세토나이트릴 (용매)",
      "aliases": [
        "MeCN",
        "CH3CN",
        "acetonitrile"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "CC#N",
      "explanation": "광산화환원(photoredox) 및 전기화학 반응에서 가장 널리 쓰이는 극성 용매입니다."
    },
    {
      "name": "THF (Tetrahydrofuran)",
      "korean_name": "테트라하이드로퓨란 (용매)",
      "aliases": [
        "THF",
        "tetrahydrofuran"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "C1CCOC1",
      "explanation": "고리형 에터 용매입니다. 산소 옆 α-C–H가 약해 라디칼 HAT 반응에 참여하기도 합니다."
    },
    {
      "name": "DCM (Dichloromethane)",
      "korean_name": "다이클로로메테인 (용매)",
      "aliases": [
        "DCM",
        "CH2Cl2",
        "dichloromethane"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "ClCCl",
      "explanation": "저비점 비극성/중간극성 할로겐 용매입니다."
    },
    {
      "name": "Toluene",
      "korean_name": "톨루엔 (용매)",
      "aliases": [
        "toluene",
        "PhMe"
      ],
      "case_sensitive": false,
      "role": "solvent",
      "smiles": "Cc1ccccc1",
      "explanation": "고온 라디칼 반응(예: AIBN/Bu3SnH 환류)에 자주 쓰이는 방향족 탄화수소 용매입니다."
    },
    {
      "name": "Benzene",
      "korean_name": "벤젠 (용매)",
      "aliases": [
        "benzene"
      ],
      "case_sensitive": false,
      "role": "solvent",
      "smiles": "c1ccccc1",
      "explanation": "C–H 결합이 매우 강해 라디칼 HAT 부반응이 적은 고전적 라디칼 반응 용매입니다."
    },
    {
      "name": "1,4-Dioxane",
      "korean_name": "1,4-다이옥세인 (용매)",
      "aliases": [
        "1,4-dioxane",
        "dioxane"
      ],
      "case_sensitive": false,
      "role": "solvent",
      "smiles": "C1COCCO1",
      "explanation": "물과 섞이는 고비점 고리형 에터 용매입니다."
    },
    {
      "name": "DCE (1,2-Dichloroethane)",
      "korean_name": "1,2-다이클로로에테인 (용매)",
      "aliases": [
        "DCE",
        "1,2-dichloroethane"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "ClCCCl",
      "explanation": "DCM보다 끓는점이 높아 가열 반응에 많이 쓰이는 용매입니다."
    },
    {
      "name": "HFIP",
      "korean_name": "헥사플루오로아이소프로판올 (용매)",
      "aliases": [
        "HFIP",
        "hexafluoroisopropanol"
      ],
      "case_sensitive": true,
      "role": "solvent",
      "smiles": "OC(C(F)(F)F)C(F)(F)F",
      "explanation": "강한 수소결합 공여 능력으로 양이온/라디칼 중간체를 안정화하는 특수 불소 알코올 용매입니다."
    }
  ],
  "ROLE_LABELS": {
    "radical": "라디칼 / 중간체",
    "substrate": "기질 / 생성물",
    "reagent": "시약 / 개시제 / 촉매",
    "solvent": "용매"
  },
  "SAMPLE_PAPER_TEXT": "Title: Radical Translocation via 1,5-Hydrogen Atom Transfer of ortho-Halobenzamides: Generation and Trapping of α-Benzamidoyl Radicals\n\nAbstract:\nRadical translocation from sp2 aryl radicals to sp3 carbon centers provides a powerful strategy for remote C(sp3)–H functionalization without harsh bases. Herein, we report a practical generation of α-benzamidoyl radicals from readily available N-alkyl ortho-halobenzamide derivatives such as 2-bromo-N,N-dimethylbenzamide (10a) and 2-iodobenzamide (10b). Treatment of ortho-halobenzamide (10a) with Bu3SnH (or TTMSS) and AIBN in refluxing toluene or benzene initiates C–X homolysis to furnish an intermediate ortho-aryl radical of benzamide (11a). Subsequent intramolecular 1,5-hydrogen atom transfer (1,5-HAT) selectively abstracts the α-C–H adjacent to the amide nitrogen, delivering the nucleophilic α-benzamidoyl radical (11b).\n\nMechanistic Discussion & Scope:\nUnlike nitrogen-centered benzamidyl radicals or acyl-type benzoyl radicals, the carbon-centered α-benzamidoyl radical (11b) exhibits strong nucleophilic reactivity toward electron-deficient alkenes such as acrylonitrile and methyl acrylate (Giese-type addition), or undergoes intramolecular cyclization to furnish isoindolinone and gamma-lactam derivatives. Control experiments in the presence of TEMPO or BHT completely suppressed product formation, confirming a free-radical pathway. Notably, positional isomers such as meta-halobenzamide and para-halobenzamide failed to undergo 1,5-HAT due to geometric constraints. Under photoredox conditions using 4CzIPN and DIPEA in MeCN (or DMF), analogous α-amino radicals and α-carbonyl radicals can also be generated cleanly, while competing benzylic stabilization is observed with N-benzylbenzamide substrates.\n\nExperimental Section (Selected Synthesized Compounds):\n2-bromo-N,N-dimethylbenzamide (10a). Prepared from 2-bromobenzoyl chloride and dimethylamine (92% yield).\n2-methylisoindolin-1-one (12a). Isolated as a white solid in 85% yield via radical cyclization of 10a.\n2-benzylisoindolin-1-one (12b). Isolated in 78% yield from N-benzyl-2-bromobenzamide (10c).\n",
  "STARTER_CARDS": [
    {
      "id": "starter-1",
      "query": "alpha-benzamidoyl radical",
      "display_name": "α-Benzamidoyl radical",
      "smiles": "c1ccccc1C(=O)N([*:1])[CH][*:2]",
      "category": "탄소 라디칼 (1,5-HAT)",
      "explanation": "N-알킬 벤즈아마이드에서 질소(N) 바로 옆 α-탄소에 라디칼(•)이 생성된 구조.",
      "note": "ortho-halobenzamide → 아릴 라디칼 → 1,5-HAT로 생성",
      "dummy_labels": {
        "1": "R",
        "2": "R'"
      },
      "atom_notes": {
        "6": "C=O",
        "8": "N",
        "10": "alpha (rad)"
      },
      "atom_highlights": {
        "6": "reference",
        "7": "reference",
        "8": "reference",
        "10": "radical"
      },
      "created_at": "2026-01-01T00:00:00+00:00",
      "review_count": 0,
      "known": false
    },
    {
      "id": "starter-2",
      "query": "ortho-halobenzamide",
      "display_name": "ortho-Halobenzamide",
      "smiles": "[*:1]c1ccccc1C(=O)N",
      "category": "방향족 아마이드 (일반화)",
      "explanation": "벤즈아마이드 1번(-CONH2) 기준 바로 옆 2번(ortho)에 할로겐 X(F,Cl,Br,I)가 치환된 구조.",
      "note": "ortho = 1,2-위치",
      "dummy_labels": {
        "1": "X"
      },
      "atom_notes": {
        "0": "X (F,Cl,Br,I)",
        "1": "ortho(2)",
        "6": "ipso(1)"
      },
      "atom_highlights": {
        "0": "substituent",
        "1": "position",
        "6": "reference",
        "7": "reference",
        "8": "reference",
        "9": "reference"
      },
      "created_at": "2026-01-01T00:00:00+00:00",
      "review_count": 0,
      "known": false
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
      "atom_notes": {
        "6": "C=O",
        "8": "N (rad)"
      },
      "atom_highlights": {
        "6": "reference",
        "7": "reference",
        "8": "radical"
      },
      "created_at": "2026-01-01T00:00:00+00:00",
      "review_count": 0,
      "known": false
    }
  ]
};
