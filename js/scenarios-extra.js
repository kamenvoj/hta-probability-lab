/* 37 doplňujících odborných úloh – verze 2.0 */
"use strict";
(() => {
 const original=window.HTAScenariosData; if(!original)return;
 const additions = [
  {
    "id": "prob-08",
    "topic": "probability",
    "difficulty": "základní",
    "type": "numeric",
    "title": "Pravděpodobnost za čtvrtletní cyklus",
    "context": "Roční riziko je 20 %, cyklus trvá 3 měsíce. Konstantní hazard. Odpovězte v %.",
    "explanation": "Správný výsledek: 5,43 %.",
    "link": "../modules/probabilities.html",
    "answer": 5.43,
    "tolerance": 0.02,
    "unit": "%",
    "mistakes": [
      {
        "value": 5,
        "feedback": "Lineární dělení 20/4 podhodnocuje riziko."
      },
      {
        "value": 20,
        "feedback": "Roční hodnota nebyla převedena."
      },
      {
        "value": 22.31,
        "feedback": "To je hazard × 100."
      }
    ]
  },
  {
    "id": "prob-09",
    "topic": "probability",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Z pětiletého rizika na roční",
    "context": "Studie uvádí riziko 40 % za 5 let. Jaké je roční riziko při konstantním hazardu?",
    "explanation": "Správný výsledek: 9,71 %.",
    "link": "../modules/probabilities.html",
    "answer": 9.71,
    "tolerance": 0.02,
    "unit": "%",
    "mistakes": [
      {
        "value": 8,
        "feedback": "Lineární dělení 40/5 je nesprávné."
      },
      {
        "value": 10.22,
        "feedback": "To je roční hazard × 100."
      },
      {
        "value": 40,
        "feedback": "Chybí časový převod."
      }
    ]
  },
  {
    "id": "prob-10",
    "topic": "probability",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Z měsíčního rizika na roční",
    "context": "Měsíční riziko události je 2 %. Jaké je roční riziko?",
    "explanation": "Správný výsledek: 21,53 %.",
    "link": "../modules/probabilities.html",
    "answer": 21.53,
    "tolerance": 0.05,
    "unit": "%",
    "mistakes": [
      {
        "value": 24,
        "feedback": "Jednoduché násobení 12 nebere v úvahu úbytek rizikové populace."
      },
      {
        "value": 2,
        "feedback": "Chybí převod."
      }
    ]
  },
  {
    "id": "prob-11",
    "topic": "probability",
    "difficulty": "základní",
    "type": "single",
    "title": "Která křivka představuje F(t) při konstantním hazardu?",
    "context": "Vyberte správný graf: kumulativní riziko při kladném konstantním hazardu.",
    "options": [
      {
        "id": "0",
        "text": "Lineární aproximace, která při pokračování přesáhne 100 %",
        "why": "Pravděpodobnost nemůže přesáhnout 100 %."
      },
      {
        "id": "1",
        "text": "Rostoucí křivka postupně se zplošťující k 100 %",
        "why": "Správně."
      },
      {
        "id": "2",
        "text": "Esovitá křivka",
        "why": "Odpovídá jinému časovému průběhu hazardu."
      },
      {
        "id": "3",
        "text": "Klesající křivka od 100 %",
        "why": "To je funkce přežití."
      }
    ],
    "correct": "1",
    "explanation": "F(t)=1−exp(−λt) roste s klesajícím sklonem.",
    "link": "../modules/probabilities.html"
  },
  {
    "id": "prob-12",
    "topic": "probability",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Nové události ve druhém cyklu",
    "context": "Kohorta 1 000 osob; roční riziko 20 %, tříměsíční cykly. Kolik nových událostí očekáváme ve druhém cyklu?",
    "explanation": "Správný výsledek: 51,31 událostí.",
    "link": "../modules/probabilities.html",
    "answer": 51.31,
    "tolerance": 0.1,
    "unit": "událostí",
    "mistakes": [
      {
        "value": 54.26,
        "feedback": "Opakovaně jste použili celou původní kohortu."
      },
      {
        "value": 50,
        "feedback": "Použili jste lineární dělení rizika."
      }
    ]
  },
  {
    "id": "prob-13",
    "topic": "probability",
    "difficulty": "střední",
    "type": "multi",
    "title": "Hazard 0,30 rok⁻¹",
    "context": "Označte všechna pravdivá tvrzení.",
    "options": [
      {
        "id": "0",
        "text": "Roční riziko je přibližně 25,9 %."
      },
      {
        "id": "1",
        "text": "Roční riziko je přesně 30 %."
      },
      {
        "id": "2",
        "text": "Tentýž hazard je 0,025 měsíc⁻¹."
      },
      {
        "id": "3",
        "text": "Dvouleté riziko je menší než dvakrát roční riziko."
      },
      {
        "id": "4",
        "text": "Do 10 let událost jistě nastane u všech."
      }
    ],
    "correct": [
      "0",
      "2",
      "3"
    ],
    "explanation": "Riziko p(t)=1−exp(−0,30t). Hazard mění jednotku času lineárně, riziko nelineárně.",
    "link": "../modules/probabilities.html"
  },
  {
    "id": "prob-14",
    "topic": "probability",
    "difficulty": "střední",
    "type": "order",
    "title": "Seřaďte převod pětiletého rizika 40 % na měsíční",
    "context": "Řazení podle správného matematického postupu.",
    "steps": [
      {
        "id": "1",
        "text": "Vypočítat S(5)=1−0,40=0,60."
      },
      {
        "id": "2",
        "text": "Získat λ=−ln(0,60)/5."
      },
      {
        "id": "3",
        "text": "Získat měsíční přežití exp(−λ/12)."
      },
      {
        "id": "4",
        "text": "Odečíst od jedné a získat měsíční riziko."
      }
    ],
    "correct": [
      "1",
      "2",
      "3",
      "4"
    ],
    "explanation": "Výsledkem je měsíční riziko přibližně 0,85 %.",
    "link": "../modules/probabilities.html"
  },
  {
    "id": "eff-09",
    "topic": "effects",
    "difficulty": "základní",
    "type": "numeric",
    "title": "NNT při dvouletém horizontu",
    "context": "V kontrole riziko 15 %, RR=0,60. Kolik lidí léčit po 2 roky k odvrácení jedné události?",
    "explanation": "Správný výsledek: 17 pacientů.",
    "link": "../modules/relative-effects/rr.html",
    "answer": 17,
    "tolerance": 0,
    "unit": "pacientů",
    "mistakes": [
      {
        "value": 16,
        "feedback": "NNT se zaokrouhluje nahoru: 1/0,06 = 16,67."
      },
      {
        "value": 3,
        "feedback": "NNT vychází z ARR, ne RRR."
      }
    ]
  },
  {
    "id": "eff-10",
    "topic": "effects",
    "difficulty": "střední",
    "type": "numeric",
    "title": "RR a OR z tabulky 2×2",
    "context": "Intervence: 30 událostí z 200; kontrola: 50 událostí z 200. Vložte dvě hodnoty.",
    "explanation": "Riziko v intervenci je 30/200 = 0,15; v kontrole 50/200 = 0,25. RR = 0,15/0,25 = 0,60. OR = (30/170)/(50/150) = (30×150)/(170×50) ≈ 0,53. Rozlišujte rizika a šance.",
    "link": "../modules/relative-effects/rr.html",
    "fields": [
      {
        "label": "RR",
        "answer": 0.6,
        "tolerance": 0.005,
        "mistakes": [
          {
            "value": 0.53,
            "feedback": "Zřejmě jste zaměnili RR a OR."
          }
        ]
      },
      {
        "label": "OR",
        "answer": 0.53,
        "tolerance": 0.005,
        "mistakes": [
          {
            "value": 0.6,
            "feedback": "Odds používají počty událostí vůči počtům bez události."
          }
        ]
      }
    ]
  },
  {
    "id": "eff-11",
    "topic": "effects",
    "difficulty": "střední",
    "type": "multi",
    "title": "OR = 0,50 při riziku 40 %",
    "context": "Označte pravdivá tvrzení.",
    "options": [
      {
        "id": "0",
        "text": "Šance na událost je při léčbě poloviční."
      },
      {
        "id": "1",
        "text": "Riziko při léčbě je 25 %."
      },
      {
        "id": "2",
        "text": "Odpovídající RR je 0,625."
      },
      {
        "id": "3",
        "text": "Riziko při léčbě je 20 %."
      },
      {
        "id": "4",
        "text": "Absolutní snížení je 20 p. b."
      }
    ],
    "correct": [
      "0",
      "1",
      "2"
    ],
    "explanation": "Odds kontroly 0,4/0,6, odds léčby poloviční: p=0,25, RR=0,625, ARR=15 p. b.",
    "link": "../modules/relative-effects/or.html"
  },
  {
    "id": "eff-12",
    "topic": "effects",
    "difficulty": "střední",
    "type": "click",
    "title": "Kdy jsou OR a RR blízké?",
    "context": "Při OR=2,0 vyberte výchozí riziko v oblasti, kde se RR liší od OR nejvýše o 10 %.",
    "region": [
      0,
      11
    ],
    "min": 0,
    "max": 90,
    "unit": "%",
    "chart": "or-vs-rr",
    "explanation": "Při OR = 2 platí RR = 2/(1 + p₀), kde p₀ je výchozí riziko jako podíl 0–1. S rostoucím výchozím rizikem se RR od hodnoty OR vzdaluje. Rozdíl nejvýše 10 % nastává při p₀ přibližně do 11,1 %.",
    "link": "../modules/relative-effects/or-experiment.html"
  },
  {
    "id": "eff-13",
    "topic": "effects",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Přežití při HR",
    "context": "Přežití kontroly po 5 letech 60 %, HR=0,70. Jaké je přežití intervence v %?",
    "explanation": "Správný výsledek: 69,9 %.",
    "link": "../modules/relative-effects/hr.html",
    "answer": 69.9,
    "tolerance": 0.1,
    "unit": "%",
    "mistakes": [
      {
        "value": 72,
        "feedback": "Použili jste HR jako RR."
      },
      {
        "value": 42,
        "feedback": "Vynásobili jste přímo přežití HR."
      }
    ]
  },
  {
    "id": "eff-14",
    "topic": "effects",
    "difficulty": "pokročilá",
    "type": "numeric",
    "title": "RR úmrtí a RR přežití",
    "context": "Úmrtí v kontrole 50 %, RR úmrtí léčby=0,80. Jaké je RR přežití?",
    "explanation": "Správný výsledek: 1,2.",
    "link": "../modules/relative-effects/rr.html",
    "answer": 1.2,
    "tolerance": 0.005,
    "unit": "",
    "mistakes": [
      {
        "value": 1.25,
        "feedback": "Převrácená hodnota funguje pro OR, nikoli pro RR."
      },
      {
        "value": 0.8,
        "feedback": "RR přežití a úmrtí nejsou shodná."
      }
    ]
  },
  {
    "id": "eff-15",
    "topic": "effects",
    "difficulty": "základní",
    "type": "match",
    "title": "Přiřaďte míru účinku",
    "context": "Zvolte správný ukazatel pro každý výrok.",
    "items": [
      {
        "text": "Riziko kleslo z 20 % na 15 %, tedy na 0,75násobek.",
        "answer": "RR"
      },
      {
        "text": "Šance na komplikaci byla poloviční.",
        "answer": "OR"
      },
      {
        "text": "Intenzita události byla po celou dobu o 30 % nižší.",
        "answer": "HR"
      },
      {
        "text": "Absolutní rozdíl rizik je 5 p. b.",
        "answer": "ARR"
      },
      {
        "text": "K odvrácení události je potřeba léčit 20 osob.",
        "answer": "NNT"
      }
    ],
    "choices": [
      {
        "id": "RR",
        "text": "RR"
      },
      {
        "id": "OR",
        "text": "OR"
      },
      {
        "id": "HR",
        "text": "HR"
      },
      {
        "id": "ARR",
        "text": "ARR"
      },
      {
        "id": "NNT",
        "text": "NNT"
      }
    ],
    "explanation": "Relativní a absolutní ukazatele mají odlišný význam a jednotky.",
    "link": "../modules/relative-effects/comparison.html"
  },
  {
    "id": "surv-08",
    "topic": "survival",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Dopočtěte Kaplanův–Meierův odhad",
    "context": "10 pacientů: 2 U, 3 C, 5 U, 5 U, 6 C, 8 U, 9 C, 10 U, 12 C, 12 C. Vyplňte n a S pro časy 5, 8, 10 měsíců.",
    "explanation": "V čase 5 měsíců je v riziku 8 pacientů a nastávají dvě události: S(5) = 0,90 × (6/8) = 67,5 %. V čase 8 je v riziku 5 pacientů: S(8) = 67,5 % × 4/5 = 54 %. V čase 10 jsou v riziku 3 pacienti: S(10) = 54 % × 2/3 = 36 %.",
    "link": "../modules/survival.html",
    "fields": [
      {
        "label": "n(5)",
        "answer": 8,
        "tolerance": 0
      },
      {
        "label": "S(5) (%)",
        "answer": 67.5,
        "tolerance": 0.1
      },
      {
        "label": "n(8)",
        "answer": 5,
        "tolerance": 0
      },
      {
        "label": "S(8) (%)",
        "answer": 54,
        "tolerance": 0.1
      },
      {
        "label": "n(10)",
        "answer": 3,
        "tolerance": 0
      },
      {
        "label": "S(10) (%)",
        "answer": 36,
        "tolerance": 0.1
      }
    ]
  },
  {
    "id": "surv-09",
    "topic": "survival",
    "difficulty": "základní",
    "type": "read",
    "title": "Odečtěte medián z KM křivky",
    "context": "Určete první čas, kdy S(t) dosáhne nebo klesne pod 50 %. Odečtěte medián v měsících.",
    "explanation": "Správný výsledek: 8 měsíců.",
    "link": "../modules/survival.html",
    "answer": 8,
    "tolerance": 0.5,
    "unit": "měsíců",
    "mistakes": [
      {
        "value": 6,
        "feedback": "V šestém měsíci je S=62 %."
      },
      {
        "value": 7,
        "feedback": "Schody KM se neinterpolují."
      }
    ],
    "chart": "km-read"
  },
  {
    "id": "surv-10",
    "topic": "survival",
    "difficulty": "střední",
    "type": "single",
    "title": "Medián není dosažen",
    "context": "KM křivka končí ve 24 měsících na 58 % a dále nejsou data.",
    "options": [
      {
        "id": "0",
        "text": "Medián je 24 měsíců.",
        "why": "Konec sledování není medián."
      },
      {
        "id": "1",
        "text": "Medián nebyl dosažen.",
        "why": "Správně: KM odhad neklesl na 50 %."
      },
      {
        "id": "2",
        "text": "Medián je čas minima křivky.",
        "why": "Medián je definován hranicí 50 %."
      },
      {
        "id": "3",
        "text": "Medián se musí lineárně extrapolovat.",
        "why": "Extrapolace vyžaduje vlastní předpoklady."
      }
    ],
    "correct": "1",
    "explanation": "Pokud KM křivka hranice 50 % nedosáhne, medián během pozorování nelze určit.",
    "link": "../modules/survival.html"
  },
  {
    "id": "surv-11",
    "topic": "survival",
    "difficulty": "střední",
    "type": "click",
    "title": "Kde je KM křivka nejméně spolehlivá?",
    "context": "Počet v riziku: 0 měsíců 100; 6: 62; 12: 31; 18: 9; 24: 2. Vyberte oblast nejvyšší nejistoty.",
    "region": [
      18,
      24
    ],
    "min": 0,
    "max": 24,
    "unit": "měsíců",
    "chart": "km-risk",
    "explanation": "Nejistota KM odhadu bývá největší na konci křivky, kde zůstává málo osob v riziku. Mezi 18. a 24. měsícem počet v riziku klesá z 9 na 2, takže jednotlivé události mají velký vliv na odhad.",
    "link": "../modules/survival.html"
  },
  {
    "id": "surv-12",
    "topic": "survival",
    "difficulty": "střední",
    "type": "numeric",
    "title": "RMST ze schodovité křivky",
    "context": "S(t): 100 % mezi 0–2 lety; 80 % mezi 2–4; 50 % mezi 4–6. Vypočtěte RMST do 6 let.",
    "explanation": "Správný výsledek: 4,6 roku.",
    "link": "../modules/survival.html",
    "answer": 4.6,
    "tolerance": 0.01,
    "unit": "roku",
    "mistakes": [
      {
        "value": 3.6,
        "feedback": "Použili jste nesprávnou hodnotu na konci intervalu."
      },
      {
        "value": 6,
        "feedback": "To je horizont, ne RMST."
      }
    ]
  },
  {
    "id": "surv-13",
    "topic": "survival",
    "difficulty": "střední",
    "type": "single",
    "title": "Klesající hazard a přežití",
    "context": "Který tvar přežití odpovídá klesajícímu Weibullovu hazardu k=0,6?",
    "options": [
      {
        "id": "0",
        "text": "Rychlejší počáteční pokles, pozdější zploštění.",
        "why": "Správně."
      },
      {
        "id": "1",
        "text": "Exponenciální průběh s konstantním hazardem.",
        "why": "To odpovídá k=1."
      },
      {
        "id": "2",
        "text": "Pomalý začátek a pozdější strmý pokles.",
        "why": "To odpovídá rostoucímu hazardu."
      },
      {
        "id": "3",
        "text": "Lineárně klesající přežití, nikoli Weibullův průběh.",
        "why": "Přežití v čase nemůže růst."
      }
    ],
    "correct": "0",
    "explanation": "Klesající hazard znamená relativně nejvíce událostí brzy po počátku sledování.",
    "link": "../modules/survival.html"
  },
  {
    "id": "surv-14",
    "topic": "survival",
    "difficulty": "pokročilá",
    "type": "multi",
    "title": "Předpoklady KM odhadu",
    "context": "Označte všechna pravdivá tvrzení.",
    "options": [
      {
        "id": "0",
        "text": "KM předpokládá neinformativní cenzorování."
      },
      {
        "id": "1",
        "text": "Pokud konkurenční událost cenzorujeme, 1−KM obvykle nadhodnocuje kumulativní incidenci."
      },
      {
        "id": "2",
        "text": "Medián je první čas s S(t) ≤ 0,5."
      },
      {
        "id": "3",
        "text": "Cenzorovaný pacient se nikdy nezapočítává."
      },
      {
        "id": "4",
        "text": "S(t) je vždy přesně prostý podíl původní kohorty bez události."
      }
    ],
    "correct": [
      "0",
      "1",
      "2"
    ],
    "explanation": "KM zohledňuje cenzorování; při konkurenčních rizicích je vhodná kumulativní incidence.",
    "link": "../modules/survival.html"
  },
  {
    "id": "ext-07",
    "topic": "extrapolation",
    "difficulty": "základní",
    "type": "match",
    "title": "Přiřaďte tvar hazardu k modelu",
    "context": "Vyberte model odpovídající zobrazenému slovnímu popisu.",
    "items": [
      {
        "text": "Vodorovná čára – konstantní hazard.",
        "answer": "exp"
      },
      {
        "text": "Monotónně rostoucí hazard.",
        "answer": "weibull"
      },
      {
        "text": "Hazard nejprve roste, pak klesá.",
        "answer": "lnorm"
      }
    ],
    "choices": [
      {
        "id": "exp",
        "text": "Exponenciální"
      },
      {
        "id": "weibull",
        "text": "Weibull k > 1"
      },
      {
        "id": "lnorm",
        "text": "Log-normální"
      }
    ],
    "explanation": "Rozdílné rozdělení času do události má různý průběh hazardu.",
    "link": "../modules/extrapolation.html"
  },
  {
    "id": "ext-08",
    "topic": "extrapolation",
    "difficulty": "střední",
    "type": "multi",
    "title": "Jak interpretovat AIC?",
    "context": "AIC: exponenciální 184,2; Weibull 178,6; log-normální 180,1; Gompertz 186,0.",
    "options": [
      {
        "id": "0",
        "text": "Nejnižší AIC má Weibullův model."
      },
      {
        "id": "1",
        "text": "Rozdíl AIC 1,5 mezi Weibull a log-normálním je malý."
      },
      {
        "id": "2",
        "text": "Klinická věrohodnost je důležitá vedle AIC."
      },
      {
        "id": "3",
        "text": "Nejnižší AIC zaručuje nejvyšší věrohodnost přežití za 20 let."
      },
      {
        "id": "4",
        "text": "Absolutní hodnota AIC sama potvrzuje dobrý model."
      }
    ],
    "correct": [
      "0",
      "1",
      "2"
    ],
    "explanation": "AIC je relativní kriterium; rozdíly okolo 1,5 mají omezenou průkaznost.",
    "link": "../modules/extrapolation.html"
  },
  {
    "id": "ext-09",
    "topic": "extrapolation",
    "difficulty": "základní",
    "type": "click",
    "title": "Kde začíná extrapolace?",
    "context": "Studie končí ve třetím roce. Vyberte oblast extrapolovaného průběhu.",
    "region": [
      3,
      10
    ],
    "min": 0,
    "max": 10,
    "unit": "let",
    "chart": "extrapolation",
    "explanation": "Extrapolace začíná za koncem pozorování, tedy po 3 letech. V grafu 0–10 let je extrapolovanou oblastí interval od 3 do 10 let.",
    "link": "../modules/extrapolation.html"
  },
  {
    "id": "ext-10",
    "topic": "extrapolation",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Kolik výsledku pochází z extrapolace?",
    "context": "RMST do 20 let 5,6 roku, pozorovaná část 2,4 roku. Jaký procentní podíl je extrapolovaný?",
    "explanation": "Podíl extrapolace = (5,6 − 2,4) / 5,6 × 100 = 57,1 %.",
    "link": "../modules/extrapolation.html",
    "answer": 57.1,
    "tolerance": 0.2,
    "unit": "%",
    "mistakes": [
      {
        "value": 42.9,
        "feedback": "To je podíl pozorované části."
      },
      {
        "value": 133.3,
        "feedback": "Chybně jste dělili extrapolovanou část pozorovanou."
      }
    ]
  },
  {
    "id": "ext-11",
    "topic": "extrapolation",
    "difficulty": "pokročilá",
    "type": "single",
    "title": "Přežití a obecná populace",
    "context": "Syntetický příklad: pacienti při vstupu 70 let, odhad přežití po 25 letech 12 %, syntetická obecná populace 9 %.",
    "options": [
      {
        "id": "0",
        "text": "Vyšší přežití je bezpodmínečně správné kvůli nízkému AIC.",
        "why": "AIC neověří externí věrohodnost."
      },
      {
        "id": "1",
        "text": "Výsledek vyžaduje posouzení klinické věrohodnosti a zapracování mortality obecné populace.",
        "why": "Správně."
      },
      {
        "id": "2",
        "text": "Vzdálený horizont lze ignorovat.",
        "why": "Plocha pod dlouhým koncem může ovlivnit výstupy."
      },
      {
        "id": "3",
        "text": "Stačí zprůměrovat obě křivky.",
        "why": "Průměrování problém metodicky neřeší."
      }
    ],
    "correct": "1",
    "explanation": "Zohlednění úmrtnosti obecné populace je zásadní kontrola, výjimky mohou vyplývat z výběru a charakteru kohorty.",
    "link": "../modules/extrapolation.html"
  },
  {
    "id": "ext-12",
    "topic": "extrapolation",
    "difficulty": "střední",
    "type": "order",
    "title": "Seřaďte postup výběru extrapolace",
    "context": "Posloupnost kroků vývoje a validace modelu.",
    "steps": [
      {
        "id": "1",
        "text": "Získat nebo rekonstruovat individuální data."
      },
      {
        "id": "2",
        "text": "Fitovat kandidátní parametrické modely."
      },
      {
        "id": "3",
        "text": "Prověřit statistickou shodu s daty."
      },
      {
        "id": "4",
        "text": "Posoudit klinickou věrohodnost a externí validaci."
      },
      {
        "id": "5",
        "text": "Zvolit základní model a provést scénářové analýzy."
      }
    ],
    "correct": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "explanation": "Statistická shoda a klinická validace jsou komplementární.",
    "link": "../modules/extrapolation.html"
  },
  {
    "id": "mod-08",
    "topic": "modeling",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Setrvání ve stabilním stavu",
    "context": "Samostatná roční rizika: progrese 20 %, úmrtí 5 %. Jaká je roční pravděpodobnost bez první události?",
    "explanation": "Správný výsledek: 76 %.",
    "link": "../modules/markov.html",
    "answer": 76,
    "tolerance": 0.05,
    "unit": "%",
    "mistakes": [
      {
        "value": 75,
        "feedback": "Samostatná rizika se nemohou přímo sčítat."
      }
    ]
  },
  {
    "id": "mod-09",
    "topic": "modeling",
    "difficulty": "pokročilá",
    "type": "numeric",
    "title": "Pozorované podíly při konkurenčních rizicích",
    "context": "V registru za rok progredovalo 20 % a 5 % zemřelo bez progrese. Při konstantních konkurenčních hazardech spočtěte měsíční pravděpodobnost první progrese.",
    "explanation": "Správný výsledek: 1,9 %.",
    "link": "../modules/markov.html",
    "answer": 1.9,
    "tolerance": 0.01,
    "unit": "%",
    "mistakes": [
      {
        "value": 1.84,
        "feedback": "Převedli jste samotné riziko bez konkurenční události."
      },
      {
        "value": 1.67,
        "feedback": "Lineární dělení 20/12."
      }
    ]
  },
  {
    "id": "mod-10",
    "topic": "modeling",
    "difficulty": "základní",
    "type": "find-error",
    "title": "Najděte chybnou buňku",
    "context": "Která položka výřezu modelu obsahuje chybu?",
    "cells": [
      {
        "id": "0",
        "text": "A: Roční riziko progrese 20 %.",
        "why": "Zadaný vstup."
      },
      {
        "id": "1",
        "text": "B: Měsíční riziko progrese = 20 % / 12 = 1,67 %.",
        "why": "Správný převod je přibližně 1,84 %."
      },
      {
        "id": "2",
        "text": "C: Součet řádku matice = 100 %.",
        "why": "Správně."
      },
      {
        "id": "3",
        "text": "D: Úmrtí → úmrtí = 100 %.",
        "why": "Absorbující stav."
      }
    ],
    "correct": "1",
    "explanation": "Roční riziko se na kratší interval nepřevádí lineárním dělením.",
    "link": "../modules/markov.html"
  },
  {
    "id": "mod-11",
    "topic": "modeling",
    "difficulty": "střední",
    "type": "numeric",
    "title": "Half-cycle correction",
    "context": "Přežití na hranicích let 0–3: 1,00; 0,80; 0,60; 0,40. Vypočtěte LY do 3 let lichoběžníkovou korekcí.",
    "explanation": "Správný výsledek: 2,1 roku.",
    "link": "../modules/markov.html",
    "answer": 2.1,
    "tolerance": 0.01,
    "unit": "roku",
    "mistakes": [
      {
        "value": 1.8,
        "feedback": "Součet koncových stavů podhodnocuje."
      },
      {
        "value": 2.4,
        "feedback": "Součet počátečních stavů nadhodnocuje."
      }
    ]
  },
  {
    "id": "mod-12",
    "topic": "modeling",
    "difficulty": "střední",
    "type": "click",
    "title": "Kdy je nejvíce pacientů ve stavu progrese?",
    "context": "Markovův proces z modulu 05, bez léčby. Zvolte přibližné maximum obsazenosti progrese.",
    "region": [
      4.5,
      6
    ],
    "min": 0,
    "max": 10,
    "unit": "let",
    "chart": "markov-progress",
    "explanation": "Nejvyšší obsazenost progrese nastává přibližně po 5,2 roku. Zpočátku přibývá více pacientů progresí ze stabilního stavu, později převáží odchody z progrese úmrtím. Vrchol je tam, kde se přítok a odtok vyrovnají.",
    "link": "../modules/markov.html"
  },
  {
    "id": "mod-13",
    "topic": "modeling",
    "difficulty": "základní",
    "type": "match",
    "title": "Markov, DES, nebo oba?",
    "context": "Přiřaďte charakteristiku přístupu v našem výukovém příkladu.",
    "items": [
      {
        "text": "Očekávané podíly kohorty v čase.",
        "answer": "markov"
      },
      {
        "text": "Nová realizace mění náhodné výsledky.",
        "answer": "des"
      },
      {
        "text": "Diskrétní kohortový model s pevnou délkou cyklu.",
        "answer": "markov"
      },
      {
        "text": "Sleduje čas od poslední události individuálně.",
        "answer": "des"
      },
      {
        "text": "Může používat stejné hazardy.",
        "answer": "both"
      }
    ],
    "choices": [
      {
        "id": "markov",
        "text": "Kohortový Markov"
      },
      {
        "id": "des",
        "text": "DES"
      },
      {
        "id": "both",
        "text": "Oba"
      }
    ],
    "explanation": "Charakteristiky se vztahují ke konkrétní implementaci výukových modelů.",
    "link": "../modules/modeling-comparison.html"
  },
  {
    "id": "mix-06",
    "topic": "combined",
    "difficulty": "pokročilá",
    "type": "numeric",
    "title": "Ze studie do ročního cyklu",
    "context": "Kumulativní riziko v kontrole 40 % za 5 let, HR 0,70, konstantní proporcionální hazardy. Roční riziko intervence?",
    "explanation": "Správný výsledek: 6,9 %.",
    "link": "../modules/relative-effects/hr.html",
    "answer": 6.9,
    "tolerance": 0.03,
    "unit": "%",
    "mistakes": [
      {
        "value": 6.8,
        "feedback": "Použili jste HR jako RR."
      },
      {
        "value": 5.6,
        "feedback": "Lineární dělení před HR."
      },
      {
        "value": 30.06,
        "feedback": "Jde o pětileté riziko."
      }
    ]
  },
  {
    "id": "mix-07",
    "topic": "combined",
    "difficulty": "pokročilá",
    "type": "numeric",
    "title": "NNT závisí na horizontu",
    "context": "Stejná studie jako v předchozím příkladu (kontrola 40 % za 5 let, HR=0,70). Vložte NNT do 1 a 5 let.",
    "explanation": "Z pětiletého rizika 40 % plyne roční hazard kontroly −ln(0,60)/5 ≈ 0,1022; u léčby s HR 0,70 je ≈ 0,0715. Z nich získáme roční rizika 9,71 % a 6,90 % (NNT 36), pětiletá rizika 40,0 % a 30,06 % (NNT 11). NNT vždy vztahujeme ke konkrétnímu horizontu.",
    "link": "../modules/modeling-comparison.html",
    "fields": [
      {
        "label": "NNT do 1 roku",
        "answer": 36,
        "tolerance": 0
      },
      {
        "label": "NNT do 5 let",
        "answer": 11,
        "tolerance": 0
      }
    ]
  },
  {
    "id": "mix-08",
    "topic": "combined",
    "difficulty": "střední",
    "type": "order",
    "title": "Od publikace k modelu",
    "context": "Seřaďte základní kroky přenosu HR do kohortového modelu.",
    "steps": [
      {
        "id": "1",
        "text": "Získat či rekonstruovat křivku kontroly."
      },
      {
        "id": "2",
        "text": "Odhadnout a posoudit model přežití kontroly."
      },
      {
        "id": "3",
        "text": "Odvodit hazard intervence s odpovídajícím HR."
      },
      {
        "id": "4",
        "text": "Odvodit pravděpodobnosti pro délku cyklu."
      },
      {
        "id": "5",
        "text": "Spočítat obsazenosti stavů a roky života."
      }
    ],
    "correct": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "explanation": "Pořadí zachovává návaznost od dat ke klinickým hazardům a výsledkům.",
    "link": "../modules/markov.html"
  },
  {
    "id": "mix-09",
    "topic": "combined",
    "difficulty": "pokročilá",
    "type": "find-error",
    "title": "Najděte chybný výpočet",
    "context": "Který krok analytika s měsíčním cyklem je chybný?",
    "cells": [
      {
        "id": "0",
        "text": "1: Roční riziko 30 % → hazard −ln(0,70) = 0,357 rok⁻¹.",
        "why": "Správně."
      },
      {
        "id": "1",
        "text": "2: HR=0,60 → hazard intervence 0,214 rok⁻¹.",
        "why": "Správně."
      },
      {
        "id": "2",
        "text": "3: Roční riziko intervence 1−exp(−0,214) = 19,3 %.",
        "why": "Správně."
      },
      {
        "id": "3",
        "text": "4: Měsíční riziko intervence 19,3 % / 12 = 1,61 %.",
        "why": "Správně je 1−exp(−0,214/12) ≈ 1,77 %."
      },
      {
        "id": "4",
        "text": "5: Roční NNT=1/(0,300−0,193) ≈ 10.",
        "why": "Správně po zaokrouhlení nahoru."
      }
    ],
    "correct": "3",
    "explanation": "Měsíční pravděpodobnost odvozujeme z hazardu, nikoli dělením ročního rizika.",
    "link": "../modules/markov.html"
  }
];
 // Dvě úlohy vybírají přímo z grafů, nikoli z textových popisů.
 const riskImage=additions.find(q=>q.id==='prob-11');
 riskImage.type='image';
 riskImage.images=[
  {id:'0',title:'Graf A',fn:'image-linear',caption:'Lineární výpočet (za hranicí 100 % neplatný)'},
  {id:'1',title:'Graf B',fn:'image-exponential-risk',caption:'Rostoucí a zplošťující se křivka'},
  {id:'2',title:'Graf C',fn:'image-weibull-risk',caption:'Riziko s rostoucím hazardem'},
  {id:'3',title:'Graf D',fn:'image-survival',caption:'Klesající přežití'}
 ];
 const survivalImage=additions.find(q=>q.id==='surv-13');
 survivalImage.type='image';
 survivalImage.images=[
  {id:'0',title:'Graf A',fn:'image-decreasing-survival'},
  {id:'1',title:'Graf B',fn:'image-constant-survival'},
  {id:'2',title:'Graf C',fn:'image-increasing-survival'},
  {id:'3',title:'Graf D',fn:'image-linear-survival',caption:'Lineárně klesající funkce přežití'}
 ];
 window.HTAScenariosData=Object.freeze({topics:original.topics, questions:Object.freeze([...original.questions,...additions])});
})();
