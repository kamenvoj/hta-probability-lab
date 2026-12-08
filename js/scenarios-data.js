
/* ===========================================================
   HTA PROBABILITY LAB
   MODUL 06 – KOMPLETNÍ BANKA VÝUKOVÝCH OTÁZEK
   scenarios-data.js – verze 1.1

   40 odborných otázek:
   07 Pravděpodobnosti a čas
   08 RR, OR a HR
   07 Analýza přežití
   06 Extrapolace přežití
   07 Data v HTA modelech
   05 Kombinované scénáře

   Kompatibilní se scenarios.js v1.0.
   Bez změn ostatních souborů.

   Struktura otázky:
   - id: stabilní identifikátor
   - topic: tematická oblast
   - difficulty: obtížnost
   - type: typ úlohy
   - title: zadání
   - context: doplňující informace
   - options: čtyři odpovědi a jejich vysvětlení
   - correct: správná možnost
   - explanation: hlavní metodické vysvětlení
   - link: související výukový modul
   - chart: volitelný graf

   Všechny údaje jsou syntetické výukové příklady.
   =========================================================== */

   "use strict";

   window.HTAScenariosData = (() => {
   
       const topics = [
           {
               id: "probability",
               title: "Pravděpodobnosti a čas"
           },
           {
               id: "effects",
               title: "RR, OR a HR"
           },
           {
               id: "survival",
               title: "Analýza přežití"
           },
           {
               id: "extrapolation",
               title: "Extrapolace přežití"
           },
           {
               id: "modeling",
               title: "Markovovy modely a DES"
           },
           {
               id: "combined",
               title: "Kombinované scénáře"
           }
       ];
   
       /*
          Pomocná funkce pro jednotnou definici otázek.
   
          Každá možnost má tvar:
          ["Text odpovědi", "Vysvětlení této možnosti"]
   
          Automaticky získá stabilní ID a, b, c, d.
   
          V scenarios.js se pořadí možností následně
          náhodně zamíchá, aniž by se změnilo
          označení správné odpovědi.
       */
   
       function Q(
           id,
           topic,
           difficulty,
           type,
           title,
           context,
           choices,
           correct,
           explanation,
           link,
           chart = null
       ) {
   
           const letters = ["a", "b", "c", "d"];
   
           return {
               id,
               topic,
               difficulty,
               type,
               title,
               context,
   
               options: choices.map((choice, index) => ({
                   id: letters[index],
                   text: choice[0],
                   why: choice[1]
               })),
   
               correct,
               explanation,
               link,
               chart
           };
       }
   
       const questions = [
   
           // ===================================================
           // 01 / PRAVDĚPODOBNOSTI A ČAS
           // ===================================================
   
           Q(
               "prob-01",
               "probability",
               "základní",
               "interpretation",
   
               "Co znamená konstantní hazard λ = 0,20 rok⁻¹?",
   
               "Uvažujeme jednu událost s konstantní intenzitou v čase.",
   
               [
                   [
                       "Roční pravděpodobnost události je přesně 20 %.",
                       "Hazard není přímo pravděpodobnost za rok."
                   ],
                   [
                       "Intenzita události je 0,20 za rok.",
                       "Správně. Jde o intenzitu vztaženou k času."
                   ],
                   [
                       "Událost nastane přesně za pět let.",
                       "Hazard neurčuje konkrétní čas události."
                   ],
                   [
                       "Pravděpodobnost události je 20 % každý měsíc.",
                       "Časovou jednotkou je rok, nikoliv měsíc."
                   ]
               ],
   
               "b",
   
               "Hazard 0,20 rok⁻¹ vyjadřuje intenzitu události. Při konstantním hazardu činí roční riziko 1 − exp(−0,20), tedy přibližně 18,1 %. Hazard a riziko nejsou totéž.",
   
               "../modules/probabilities.html"
           ),
   
           Q(
               "prob-02",
               "probability",
               "střední",
               "calculation",
   
               "Jaká je přibližná měsíční pravděpodobnost události?",
   
               "Roční pravděpodobnost události je 36 %. Předpokládáme konstantní hazard a chceme používat měsíční cykly.",
   
               [
                   [
                       "36,0 %",
                       "Jde o pravděpodobnost za celý rok."
                   ],
                   [
                       "3,0 %",
                       "Pouhé dělení ročního rizika dvanácti není přesný převod."
                   ],
                   [
                       "Přibližně 3,65 %",
                       "Správně. Použijeme vztah 1 − (1 − 0,36)^(1/12)."
                   ],
                   [
                       "Přibližně 6,0 %",
                       "Taková hodnota neodpovídá převodu při konstantním hazardu."
                   ]
               ],
   
               "c",
   
               "Při konstantním hazardu je měsíční pravděpodobnost 1 − (1 − 0,36)^(1/12) ≈ 0,0365, tedy přibližně 3,65 %. Tento převod vychází ze zachování stejné funkce přežití.",
   
               "../modules/probabilities.html"
           ),
   
           Q(
               "prob-03",
               "probability",
               "základní",
               "interpretation",
   
               "Jaký je rozdíl mezi rizikem a odds?",
   
               "Uvažujeme pravděpodobnost události p = 0,20.",
   
               [
                   [
                       "Riziko je 0,20 a šance je 0,25.",
                       "Správně. Odds = p / (1 − p) = 0,20 / 0,80."
                   ],
                   [
                       "Riziko i šance je vždy 0,20.",
                       "Tyto veličiny nejsou obecně totožné."
                   ],
                   [
                       "Riziko je 0,25 a šance je 0,20.",
                       "Hodnoty jsou zaměněné."
                   ],
                   [
                       "Odds nelze vypočítat z pravděpodobnosti.",
                       "Odds lze přímo vypočítat jako p / (1 − p)."
                   ]
               ],
   
               "a",
   
               "Pravděpodobnost představuje podíl událostí ze všech možných výsledků. Odds porovnávají pravděpodobnost události s pravděpodobností, že nenastane. Pro p = 20 % jsou odds 0,25.",
   
               "../modules/relative-effects/or.html"
           ),
   
           Q(
               "prob-04",
               "probability",
               "střední",
               "calculation",
   
               "Jaké je kumulativní riziko za tři roky?",
   
               "Roční pravděpodobnost události je 20 %. Předpokládáme konstantní hazard, stejnou populaci v riziku a žádné konkurenční události.",
   
               [
                   [
                       "20,0 %",
                       "Tato hodnota platí pouze pro jeden rok."
                   ],
                   [
                       "60,0 %",
                       "Jednoduchý trojnásobek ročního rizika není správný výpočet."
                   ],
                   [
                       "48,8 %",
                       "Správně. Platí 1 − 0,8³."
                   ],
                   [
                       "80,0 %",
                       "To je pravděpodobnost bez události za jeden rok."
                   ]
               ],
   
               "c",
   
               "Tříleté riziko je 1 − (1 − 0,20)³ = 1 − 0,8³ = 0,488, tedy 48,8 %. Pravděpodobnosti za jednotlivá období obecně nelze jednoduše sčítat.",
   
               "../modules/probabilities.html"
           ),
   
           Q(
               "prob-05",
               "probability",
               "základní",
               "interpretation",
   
               "Co znamená pravděpodobnost události 0,05 během cyklu?",
   
               "Jde o jednu událost, která může nastat během definovaného modelového cyklu.",
   
               [
                   [
                       "Očekáváme událost přesně u každého dvacátého pacienta.",
                       "Počet událostí je náhodný. U větší populace jde o očekávaný podíl."
                   ],
                   [
                       "Jde o 5% pravděpodobnost události během daného cyklu.",
                       "Správně. Interpretace je vždy vázána na délku intervalu."
                   ],
                   [
                       "Jde automaticky o hazard 0,05 rok⁻¹.",
                       "Pravděpodobnost nelze bez dalších údajů ztotožnit s hazardem."
                   ],
                   [
                       "Jde o 5% pravděpodobnost každý den.",
                       "Časový interval nebyl definován jako den."
                   ]
               ],
   
               "b",
   
               "Pravděpodobnost přechodu musí být interpretována vzhledem ke konkrétní délce cyklu. Hodnota 0,05 znamená 5% pravděpodobnost během tohoto intervalu, nikoliv univerzální roční či denní riziko.",
   
               "../modules/probabilities.html"
           ),
   
           Q(
               "prob-06",
               "probability",
               "střední",
               "interpretation",
   
               "Co se stane s pravděpodobností události při prodloužení intervalu?",
   
               "Předpokládáme jedinou nevratnou událost s konstantním kladným hazardem.",
   
               [
                   [
                       "Pravděpodobnost musí zůstat stejná.",
                       "Kumulativní riziko závisí na délce sledování."
                   ],
                   [
                       "Pravděpodobnost vždy klesá.",
                       "Delší expozice riziku kumulativní pravděpodobnost nesnižuje."
                   ],
                   [
                       "Pravděpodobnost roste a postupně se blíží 100 %.",
                       "Správně pro konstantní kladný hazard a neomezený horizont."
                   ],
                   [
                       "Pravděpodobnost může přesáhnout 100 %.",
                       "Pravděpodobnost nikdy nemůže být vyšší než 1."
                   ]
               ],
   
               "c",
   
               "Při konstantním kladném hazardu platí p(t) = 1 − exp(−λt). S rostoucím časem t kumulativní riziko roste, ale nikdy nepřekročí 100 %. Předpoklad jediné události je zde zásadní.",
   
               "../modules/probabilities.html"
           ),
   
           Q(
               "prob-07",
               "probability",
               "pokročilá",
               "method",
   
               "Proč nelze jednoduše sečíst dvě izolovaná roční rizika konkurenčních událostí?",
   
               "Ze stabilního stavu může nastat progrese nebo úmrtí. Každému přechodu byla přiřazena samostatná intenzita.",
   
               [
                   [
                       "Protože obě události musejí nastat současně.",
                       "Konkurenční události nemusí nastat současně."
                   ],
                   [
                       "Protože výskyt jedné události může zabránit druhé jako první události.",
                       "Správně. Při výpočtu první události musíme zohlednit soutěž více intenzit."
                   ],
                   [
                       "Protože riziko není možné v modelu vyjádřit pravděpodobností.",
                       "Pravděpodobnosti lze použít, ale musí být správně odvozené."
                   ],
                   [
                       "Protože konkurenční události lze modelovat výhradně v DES.",
                       "Konkurenční události lze zohlednit i v kohortovém modelu."
                   ]
               ],
   
               "b",
   
               "Při konkurenčních rizicích určují pravděpodobnost první události společně všechny příslušné intenzity. Pro konstantní hazardy a a b je pravděpodobnost, že první událostí bude progrese do času t, rovna [a/(a+b)] × [1 − exp(−(a+b)t)].",
   
               "../modules/markov.html"
           ),
   
           // ===================================================
           // 02 / RR, OR A HR
           // ===================================================
   
           Q(
               "eff-01",
               "effects",
               "základní",
               "calculation",
   
               "Jaké bude riziko ve skupině s léčbou při RR = 0,70?",
   
               "Riziko události v kontrolní skupině je 40 % za definované období. Relativní riziko léčby vůči kontrole činí 0,70.",
   
               [
                   [
                       "10 %",
                       "RR neznamená odečtení 30 procentních bodů."
                   ],
                   [
                       "28 %",
                       "Správně. Výpočet je 0,40 × 0,70."
                   ],
                   [
                       "70 %",
                       "Hodnota RR není přímo pravděpodobností události."
                   ],
                   [
                       "40 %",
                       "Tím bychom nezohlednili účinek léčby."
                   ]
               ],
   
               "b",
   
               "Pro relativní riziko platí p_léčba = RR × p_kontrola. Výsledkem je 0,70 × 0,40 = 0,28, tedy 28 %. Absolutní snížení rizika činí 12 procentních bodů.",
   
               "../modules/relative-effects/rr.html"
           ),
   
           Q(
               "eff-02",
               "effects",
               "střední",
               "interpretation",
   
               "Jak správně interpretovat HR = 0,70?",
   
               "Studie porovnává čas do události mezi léčbou a kontrolou. Předpokládáme proporcionální hazardy.",
   
               [
                   [
                       "U každého pacienta se čas do události prodlouží o 30 %.",
                       "HR neurčuje individuální prodloužení času do události."
                   ],
                   [
                       "Absolutní riziko je v každém čase o 30 procentních bodů nižší.",
                       "HR nelze zaměnit za rozdíl absolutních rizik."
                   ],
                   [
                       "Hazard při léčbě je v každém čase 0,70násobkem hazardu v kontrole.",
                       "Správně při předpokladu proporcionálních hazardů."
                   ],
                   [
                       "Počet událostí musí být přesně o 30 % nižší.",
                       "HR není přímo poměrem kumulativních počtů událostí."
                   ]
               ],
   
               "c",
   
               "Při proporcionálních hazardech znamená HR = 0,70, že hazard ve skupině s léčbou tvoří 70 % hazardu v kontrole v každém čase. Neznamená to automaticky 30% snížení kumulativního rizika.",
   
               "../modules/relative-effects/hr.html"
           ),
   
           Q(
               "eff-03",
               "effects",
               "střední",
               "calculation",
   
               "Jaké bude riziko při OR = 0,70?",
   
               "Riziko události v kontrolní skupině je 40 %. Odds ratio léčby vůči kontrole je 0,70.",
   
               [
                   [
                       "28,0 %",
                       "To je výsledek přímé aplikace RR = 0,70, nikoliv OR."
                   ],
                   [
                       "31,8 %",
                       "Správně. Nejdříve vypočítáme výchozí odds a použijeme OR."
                   ],
                   [
                       "70,0 %",
                       "OR není přímo riziko události."
                   ],
                   [
                       "46,7 %",
                       "To jsou odds při léčbě, nikoliv pravděpodobnost."
                   ]
               ],
   
               "b",
   
               "Výchozí šance je 0,40/0,60 = 0,6667. Po aplikaci OR = 0,70 získáme odds 0,4667. Odpovídající riziko je 0,4667/(1+0,4667) ≈ 31,8 %. OR tedy nelze obecně aplikovat přímo na pravděpodobnost.",
   
               "../modules/relative-effects/or-experiment.html"
           ),
   
           Q(
               "eff-04",
               "effects",
               "základní",
               "interpretation",
   
               "Kdy se OR a RR při stejném účinku obvykle nejvíce přibližují?",
   
               "Porovnáváme OR a RR pro tutéž binární událost a stejné skupiny.",
   
               [
                   [
                       "Když je událost vzácná.",
                       "Správně. Při nízkém riziku jsou odds blízké pravděpodobnosti."
                   ],
                   [
                       "Když je událost velmi častá.",
                       "Při vyšším riziku se odds od rizika výrazněji liší."
                   ],
                   [
                       "Pouze když RR = 2.",
                       "Přiblížení nesouvisí s jedinou konkrétní hodnotou RR."
                   ],
                   [
                       "OR a RR jsou vždy totožné.",
                       "Tyto ukazatele jsou obecně rozdílné."
                   ]
               ],
   
               "a",
   
               "Při vzácné události je p malé, takže odds = p/(1−p) se blíží riziku p. U častějších událostí už může být rozdíl mezi OR a RR značný.",
   
               "../modules/relative-effects/comparison.html"
           ),
   
           Q(
               "eff-05",
               "effects",
               "střední",
               "interpretation",
   
               "Co znamená stejná hodnota RR ve dvou populacích s odlišným výchozím rizikem?",
   
               "V populaci A je riziko v kontrole 10 %, v populaci B 40 %. V obou je RR léčby 0,70.",
   
               [
                   [
                       "Absolutní snížení rizika bude v obou populacích stejné.",
                       "Stejné RR nemusí znamenat stejné absolutní snížení."
                   ],
                   [
                       "Absolutní přínos léčby bude větší v populaci s vyšším výchozím rizikem.",
                       "Správně. Jde o rozdíl 3 a 12 procentních bodů."
                   ],
                   [
                       "Relativní riziko se musí v populaci B změnit.",
                       "Zadání výslovně předpokládá stejné RR."
                   ],
                   [
                       "V populaci B bude riziko při léčbě 70 %.",
                       "Riziko při léčbě je 40 % × 0,70 = 28 %."
                   ]
               ],
   
               "b",
   
               "Při RR = 0,70 klesne riziko z 10 % na 7 % (absolutní rozdíl 3 p. b.) a ze 40 % na 28 % (rozdíl 12 p. b.). Stejný relativní účinek tedy může znamenat různý absolutní přínos.",
   
               "../modules/relative-effects/comparison.html"
           ),
   
           Q(
               "eff-06",
               "effects",
               "střední",
               "calculation",
   
               "Jaké je absolutní snížení rizika při RR = 0,80?",
   
               "Výchozí riziko události za dva roky je 25 %. Léčba má RR = 0,80.",
   
               [
                   [
                       "20 procentních bodů",
                       "Hodnota 20 % je riziko při léčbě, nikoliv rozdíl rizik."
                   ],
                   [
                       "5 procentních bodů",
                       "Správně. Riziko klesne z 25 % na 20 %."
                   ],
                   [
                       "80 procentních bodů",
                       "RR není absolutní rozdíl."
                   ],
                   [
                       "0,8 procentního bodu",
                       "Takto se RR nepřevádí na rozdíl rizik."
                   ]
               ],
   
               "b",
   
               "Riziko při léčbě je 25 % × 0,80 = 20 %. Absolutní snížení rizika je 25 % − 20 % = 5 procentních bodů. Je třeba rozlišovat procenta a procentní body.",
   
               "../modules/relative-effects/rr.html"
           ),
   
           Q(
               "eff-07",
               "effects",
               "pokročilá",
               "interpretation",
   
               "Lze HR = 0,70 použít přímo jako RR = 0,70?",
   
               "Klinická studie uvádí HR pro čas do události. Ekonomický model potřebuje kumulativní riziko za pět let.",
   
               [
                   [
                       "Ano, HR a RR jsou vždy stejné.",
                       "HR a RR popisují odlišné veličiny."
                   ],
                   [
                       "Ano, pokud je doba sledování delší než jeden rok.",
                       "Samotná délka sledování tuto záměnu neospravedlňuje."
                   ],
                   [
                       "Ne automaticky; záleží na základní funkci přežití a předpokladech.",
                       "Správně. HR působí na hazard a riziko se z něj následně odvozuje."
                   ],
                   [
                       "HR nelze použít v žádném zdravotně-ekonomickém modelu.",
                       "HR je běžný klinický vstup, musí se však správně aplikovat."
                   ]
               ],
   
               "c",
   
               "HR vyjadřuje poměr hazardů, nikoliv přímo poměr kumulativních rizik. Při proporcionálních hazardech platí S_léčba(t) = S_kontrola(t)^HR. K odvození rizika tedy potřebujeme základní přežití a časový horizont.",
   
               "../modules/relative-effects/hr.html"
           ),
   
           Q(
               "eff-08",
               "effects",
               "základní",
               "interpretation",
   
               "Co znamená RR = 1,00?",
   
               "Srovnáváme riziko téže události ve dvou skupinách během stejného časového období.",
   
               [
                   [
                       "Riziko je v obou skupinách 100 %.",
                       "RR = 1 neznamená pravděpodobnost 100 %."
                   ],
                   [
                       "Riziko je v obou skupinách stejné.",
                       "Správně. Poměr obou rizik je 1."
                   ],
                   [
                       "Léčba snižuje riziko o 100 %.",
                       "Takový účinek by odpovídal RR = 0."
                   ],
                   [
                       "Riziko je v obou skupinách nulové.",
                       "RR = 1 nevypovídá o konkrétní výši rizika."
                   ]
               ],
   
               "b",
   
               "RR = 1 znamená stejné riziko v obou skupinách v definovaném časovém intervalu. Absolutní riziko může být například 5 %, 20 % nebo 60 % v obou skupinách.",
   
               "../modules/relative-effects/rr.html"
           ),
   
           // ===================================================
           // 03 / ANALÝZA PŘEŽITÍ
           // ===================================================
   
           Q(
               "surv-01",
               "survival",
               "střední",
               "chart",
   
               "Kdy přibližně nastává medián přežití?",
   
               "Na grafu je syntetická Kaplanova–Meierova křivka. Určete první čas, kdy odhad přežití dosáhne hodnoty 50 % nebo klesne níže.",
   
               [
                   [
                       "Ve 2. roce",
                       "Přežití je ve 2. roce přibližně 80 %."
                   ],
                   [
                       "Ve 3. roce",
                       "Přežití je ve 3. roce přibližně 65 %."
                   ],
                   [
                       "V 5. roce",
                       "Správně. Křivka zde poprvé klesne pod 50 %."
                   ],
                   [
                       "Medián není možné stanovit.",
                       "Křivka během sledování klesne pod 50 %."
                   ]
               ],
   
               "c",
   
               "Medián přežití je první okamžik, kdy Kaplanův–Meierův odhad S(t) dosáhne nebo klesne pod 0,50. Na zobrazené křivce nastává první pokles pod 50 % v pátém roce.",
   
               "../modules/survival.html",
               "km-median"
           ),
   
           Q(
               "surv-02",
               "survival",
               "základní",
               "interpretation",
   
               "Co znamená cenzorování pacienta v Kaplanově–Meierově analýze?",
   
               "Pacient ukončil sledování bez pozorované události. Jeho další vývoj není znám.",
   
               [
                   [
                       "Pacient automaticky zemřel.",
                       "Cenzorování není totéž jako pozorovaná událost."
                   ],
                   [
                       "KM křivka se v okamžiku cenzorování musí snížit.",
                       "Samotné cenzorování nezpůsobuje pokles odhadu přežití."
                   ],
                   [
                       "Pacient přestává přispívat do rizikové množiny pro další časy, ale cenzorování samo nesnižuje KM odhad.",
                       "Správně. Pacient přispíval do okamžiku cenzorování."
                   ],
                   [
                       "Pacienta musíme zpětně odstranit z celé analýzy.",
                       "To by nesprávně odstranilo i jeho pozorovaný čas bez události."
                   ]
               ],
   
               "c",
   
               "Při pravostranném cenzorování známe čas sledování bez události. Pacient přispívá do rizikové množiny až do okamžiku cenzorování. Pokles KM křivky způsobují pozorované události, nikoliv samotné cenzorování.",
   
               "../modules/survival.html"
           ),
   
           Q(
               "surv-03",
               "survival",
               "základní",
               "interpretation",
   
               "Co znamená S(3) = 0,70?",
   
               "Funkce přežití S(t) vyjadřuje pravděpodobnost, že čas do sledované události překročí t.",
   
               [
                   [
                       "70 % pacientů mělo událost během prvních tří let.",
                       "To by odpovídalo kumulativnímu riziku 70 %, nikoliv přežití."
                   ],
                   [
                       "Odhadovaná pravděpodobnost být bez události po třech letech je 70 %.",
                       "Správně. Jde o hodnotu funkce přežití."
                   ],
                   [
                       "Hazard je konstantní a činí 0,70.",
                       "Z jediné hodnoty S(t) nelze odvodit konstantnost hazardu."
                   ],
                   [
                       "Událost nastane přesně ve třetím roce u 70 % pacientů.",
                       "S(t) nevyjadřuje pravděpodobnost události v jediném časovém bodě."
                   ]
               ],
   
               "b",
   
               "S(3) = 0,70 znamená odhad 70% pravděpodobnosti, že pacient zůstane bez sledované události déle než tři roky. Odpovídající kumulativní riziko do tohoto času je 1 − 0,70 = 30 %.",
   
               "../modules/survival.html"
           ),
   
           Q(
               "surv-04",
               "survival",
               "střední",
               "calculation",
   
               "Jaký bude nový KM odhad po jedné události?",
   
               "Bezprostředně před časem události je v riziku 8 pacientů. Jeden má událost a předchozí hodnota KM přežití je 0,75. V daném čase nenastává žádná další událost.",
   
               [
                   [
                       "75,0 %",
                       "Při pozorované události KM odhad klesá."
                   ],
                   [
                       "65,6 %",
                       "Správně. Výpočet je 0,75 × (7/8)."
                   ],
                   [
                       "87,5 %",
                       "To je podmíněný podíl bez události v daném kroku, nikoliv výsledná KM hodnota."
                   ],
                   [
                       "12,5 %",
                       "To je podmíněný podíl s událostí, nikoliv celkové přežití."
                   ]
               ],
   
               "b",
   
               "Kaplanův–Meierův odhad násobíme podmíněným faktorem přežití (n−d)/n. Dostáváme 0,75 × 7/8 = 0,65625, tedy přibližně 65,6 %.",
   
               "../modules/survival.html"
           ),
   
           Q(
               "surv-05",
               "survival",
               "střední",
               "interpretation",
   
               "Co znamená, když dvě křivky přežití mají v jednom čase stejnou hodnotu?",
   
               "Dvě skupiny mají ve třetím roce stejné odhadované přežití.",
   
               [
                   [
                       "Měly během celého sledování stejné hazardy.",
                       "Shoda v jednom bodě nedokazuje shodu hazardů."
                   ],
                   [
                       "Jejich funkce přežití musejí být totožné v celém horizontu.",
                       "Křivky se mohou před i po tomto bodě lišit."
                   ],
                   [
                       "Mají ve třetím roce stejné odhadované kumulativní riziko události.",
                       "Správně. Platí F(t) = 1 − S(t)."
                   ],
                   [
                       "Obě skupiny musejí mít stejný počet cenzorovaných pacientů.",
                       "Shoda S(t) nic takového neimplikuje."
                   ]
               ],
   
               "c",
   
               "Stejné S(3) znamená stejné kumulativní riziko F(3) = 1 − S(3) pro danou definici události. Nevypovídá to však o shodě okamžitých hazardů ani o totožném průběhu křivek v jiných časech.",
   
               "../modules/survival.html"
           ),
   
           Q(
               "surv-06",
               "survival",
               "pokročilá",
               "interpretation",
   
               "Jak může fungovat hazard u Weibullova rozdělení?",
   
               "Uvažujeme standardní Weibullův model s kladným parametrem tvaru k.",
   
               [
                   [
                       "Hazard musí být vždy konstantní.",
                       "Konstantní hazard je jen případ k = 1."
                   ],
                   [
                       "Hazard může růst, klesat nebo být konstantní podle parametru tvaru.",
                       "Správně. k > 1 rostoucí, k < 1 klesající, k = 1 konstantní."
                   ],
                   [
                       "Hazard musí vždy nejprve růst a poté klesat.",
                       "Takový průběh není vlastností standardního Weibullova hazardu."
                   ],
                   [
                       "Hazard nemůže být závislý na čase.",
                       "Weibullův model právě umožňuje časově proměnlivý hazard."
                   ]
               ],
   
               "b",
   
               "Ve standardním Weibullově modelu určuje parametr tvaru k průběh hazardu: pro k < 1 klesá, pro k = 1 je konstantní a pro k > 1 roste. To umožňuje modelovat různé charakteristiky klinických událostí.",
   
               "../modules/survival-hazard.html"
           ),
   
           Q(
               "surv-07",
               "survival",
               "pokročilá",
               "interpretation",
   
               "Co znamená RMST do pěti let?",
   
               "RMST (restricted mean survival time) se počítá jako plocha pod funkcí přežití od času 0 do zvoleného horizontu.",
   
               [
                   [
                       "Průměrný čas bez události omezený na pět let.",
                       "Správně. Jde o integrál S(t) od 0 do 5 let."
                   ],
                   [
                       "Medián přežití celé populace.",
                       "RMST a medián jsou různé ukazatele."
                   ],
                   [
                       "Pravděpodobnost přežití přesně pět let.",
                       "To by byla hodnota S(5), nikoliv plocha pod křivkou."
                   ],
                   [
                       "Průměrný hazard během prvních pěti let.",
                       "RMST má jednotku času, nikoliv intenzity."
                   ]
               ],
   
               "a",
   
               "RMST(τ) = integrál S(t) od 0 do τ. Vyjadřuje očekávaný čas bez události do omezeného horizontu τ. Pokud je τ = 5 let, maximální možná hodnota RMST je 5 let.",
   
               "../modules/survival.html"
           ),
   
           // ===================================================
           // 04 / EXTRAPOLACE PŘEŽITÍ
           // ===================================================
   
           Q(
               "ext-01",
               "extrapolation",
               "střední",
               "method",
   
               "Který model je statisticky nejlépe hodnocen podle AIC?",
   
               "Na stejných pacientských datech jsme fitovali tři modely:\nExponenciální AIC = 184,2\nWeibullův AIC = 178,6\nLog-normální AIC = 180,1\nHodnoty jsou ilustrační.",
   
               [
                   [
                       "Exponenciální, protože má nejvyšší AIC.",
                       "Při srovnání AIC preferujeme nižší hodnotu."
                   ],
                   [
                       "Weibullův, protože má nejnižší AIC.",
                       "Správně. Nejde však automaticky o nejlepší dlouhodobou extrapolaci."
                   ],
                   [
                       "Log-normální, protože má dva parametry.",
                       "Samotný počet parametrů neurčuje nejlepší AIC."
                   ],
                   [
                       "AIC nelze pro tyto modely použít.",
                       "Při odpovídající formulaci věrohodnosti lze kandidátní modely porovnat."
                   ]
               ],
   
               "b",
   
               "Nejnižší AIC má Weibullův model. AIC zohledňuje přizpůsobení datům a počet parametrů. Samo však nedokazuje klinickou správnost projekce za horizontem studie.",
   
               "../modules/extrapolation.html"
           ),
   
           Q(
               "ext-02",
               "extrapolation",
               "střední",
               "chart",
   
               "Co lze vyvodit z rozdílných extrapolací přežití?",
   
               "Tři ilustrační modely mají stejné přežití na konci tříleté studie, ale jejich dlouhodobé projekce se rozcházejí.",
   
               [
                   [
                       "Všechny modely musejí po skončení studie poskytovat totožné výsledky.",
                       "Rozdílné předpoklady mohou vést k odlišným projekcím."
                   ],
                   [
                       "Model s nejvyšším přežitím je vždy správný.",
                       "Vyšší přežití samo o sobě nedokazuje správnost."
                   ],
                   [
                       "Volba extrapolace může významně ovlivnit dlouhodobé výsledky HTA.",
                       "Správně. Rozdíly v S(t) mění očekávaný čas bez události."
                   ],
                   [
                       "Shoda ve třetím roce znamená, že není nutná externí validace.",
                       "Shoda v jednom časovém bodě nestačí."
                   ]
               ],
   
               "c",
   
               "Různé parametrické předpoklady mohou vytvářet výrazně odlišné dlouhodobé přežití, i když modely souhlasí na konci pozorování. Výběr má zohlednit také klinickou věrohodnost, externí důkazy a nejistotu.",
   
               "../modules/extrapolation-hta.html",
               "extrapolation"
           ),
   
           Q(
               "ext-03",
               "extrapolation",
               "základní",
               "interpretation",
   
               "Co znamená extrapolace přežití?",
   
               "Klinická studie má dostupné výsledky přežití za první tři roky, ale model potřebuje horizont 20 let.",
   
               [
                   [
                       "Pouze grafické vyhlazení KM křivky během studie.",
                       "Extrapolace se týká také období za pozorovanými daty."
                   ],
                   [
                       "Odhad budoucího průběhu přežití za horizontem dostupného sledování.",
                       "Správně. Jde o projekci na základě modelových předpokladů."
                   ],
                   [
                       "Nahrazení cenzorovaných pacientů zemřelými.",
                       "Takový postup by byl metodicky nesprávný."
                   ],
                   [
                       "Výpočet přesné skutečné délky života všech pacientů.",
                       "Extrapolace poskytuje odhad, nikoliv jistou prognózu."
                   ]
               ],
   
               "b",
   
               "Extrapolace přežití znamená odhad funkce přežití mimo dostupné období sledování. Zpravidla využívá parametrický model a je zatížena nejistotou, která může být významná při dlouhém modelovém horizontu.",
   
               "../modules/extrapolation.html"
           ),
   
           Q(
               "ext-04",
               "extrapolation",
               "střední",
               "method",
   
               "Jak se zpravidla odhadují parametry parametrických modelů přežití?",
   
               "Máme individuální časy do události a informace o cenzorování.",
   
               [
                   [
                       "Pouze ručním nastavením křivky podle vzhledu.",
                       "Vizuální posouzení je důležité, ale nenahrazuje statistický odhad."
                   ],
                   [
                       "Například metodou maximální věrohodnosti se zohledněním cenzorování.",
                       "Správně. Věrohodnost pracuje s událostmi i cenzorovanými pozorováními."
                   ],
                   [
                       "Výhradně podle hodnoty přežití na konci studie.",
                       "Jeden koncový bod neobsahuje veškeré informace o průběhu."
                   ],
                   [
                       "Pouze výpočtem průměrného věku pacientů.",
                       "Průměrný věk sám parametry rozdělení času do události neurčuje."
                   ]
               ],
   
               "b",
   
               "Parametry lze odhadovat metodou maximální věrohodnosti, která využívá časy událostí i cenzorovaných pozorování. Výběr modelu následně zahrnuje statistické a klinické posouzení.",
   
               "../modules/extrapolation.html"
           ),
   
           Q(
               "ext-05",
               "extrapolation",
               "pokročilá",
               "interpretation",
   
               "Proč nemusí být model s nejnižším AIC nejlepší pro dlouhodobou extrapolaci?",
   
               "Model dobře odpovídá pozorovaným údajům za tři roky, ale má být použit pro horizont 30 let.",
   
               [
                   [
                       "Protože AIC nemá žádný vztah ke statistickému přizpůsobení.",
                       "AIC právě relativní statistické přizpůsobení a složitost hodnotí."
                   ],
                   [
                       "Protože AIC vždy preferuje model s nejvyšším přežitím.",
                       "AIC přímo nepreferuje vyšší přežití."
                   ],
                   [
                       "Protože dobré přizpůsobení krátkým datům nezaručuje klinicky věrohodný dlouhodobý průběh.",
                       "Správně. Za koncem sledování rozhodují i předpoklady modelu."
                   ],
                   [
                       "Protože parametry modelů nelze statisticky odhadovat.",
                       "Parametry modelů běžně odhadujeme statisticky."
                   ]
               ],
   
               "c",
   
               "AIC porovnává kandidátní modely na základě dostupných pozorování. Neříká přímo, zda bude dlouhodobý hazard nebo přežití klinicky realistické. Důležitá je externí validace a scénáře nejistoty.",
   
               "../modules/extrapolation.html"
           ),
   
           Q(
               "ext-06",
               "extrapolation",
               "pokročilá",
               "chart",
   
               "Který závěr je z grafu extrapolací metodicky správný?",
   
               "Na grafu vidíte tři modelové průběhy ukotvené na stejné přežití ve třetím roce. Nejde o statisticky fitované křivky.",
   
               [
                   [
                       "Modely se stejným S(3) musejí mít stejnou plochu pod křivkou do 10 let.",
                       "Po třetím roce se liší, takže se může lišit i plocha pod křivkou."
                   ],
                   [
                       "Bez údajů o klinické věrohodnosti nelze z grafu určit jedinou správnou dlouhodobou extrapolaci.",
                       "Správně. Samotný graf neprokazuje správnost modelu."
                   ],
                   [
                       "Model s nejnižším přežitím musí mít nejnižší AIC.",
                       "Z grafu ilustračních nefitovaných křivek nelze AIC určit."
                   ],
                   [
                       "Všechny modely poskytují stejný očekávaný čas naživu.",
                       "Odlišné plochy pod křivkami vedou k odlišnému očekávanému času."
                   ]
               ],
   
               "b",
   
               "Graf ukazuje, že samotná shoda přežití na konci studie nepostačuje k určení správného dlouhodobého modelu. Bez fitování, klinického zdůvodnění a externích důkazů nelze preferovat jeden průběh jako skutečně nejvhodnější.",
   
               "../modules/extrapolation-hta.html",
               "extrapolation"
           ),
   
           // ===================================================
           // 05 / DATA V HTA MODELECH
           // ===================================================
   
           Q(
               "mod-01",
               "modeling",
               "základní",
               "method",
   
               "Jaký součet musí mít každý řádek přechodové matice?",
   
               "Uvažujeme Markovův model s navzájem se vylučujícími a úplnými zdravotními stavy.",
   
               [
                   [
                       "0 %",
                       "Řádek musí rozdělit pacienty mezi cílové stavy."
                   ],
                   [
                       "50 %",
                       "Součet není obecně omezen na polovinu."
                   ],
                   [
                       "100 %",
                       "Správně. Pacient musí na konci cyklu patřit do jednoho ze stavů."
                   ],
                   [
                       "200 %, pokud jsou možné dvě události.",
                       "I při více možných událostech pacient na konci cyklu obsazuje právě jeden stav."
                   ]
               ],
   
               "c",
   
               "Každý řádek přechodové matice představuje úplné rozdělení pravděpodobností cílových stavů pro pacienty z daného počátečního stavu. Součet je 1, tedy 100 %.",
   
               "../modules/markov.html"
           ),
   
           Q(
               "mod-02",
               "modeling",
               "střední",
               "interpretation",
   
               "Proč se výsledky DES při opakování mohou lišit?",
   
               "Dvakrát spustíme simulaci 1 000 pacientů se stejnými hazardy a stejným horizontem.",
   
               [
                   [
                       "Protože se při každém spuštění musejí změnit hazardy.",
                       "Vstupní hazardy mohou zůstat stejné."
                   ],
                   [
                       "Protože DES náhodně generuje individuální časy událostí.",
                       "Správně. Jde o Monte Carlo variabilitu."
                   ],
                   [
                       "Protože DES vždy používá měsíční cyklus.",
                       "Zde DES pracuje se spojitým časem."
                   ],
                   [
                       "Protože DES nedokáže modelovat stejné události jako Markov.",
                       "Oba přístupy mohou reprezentovat stejný proces."
                   ]
               ],
   
               "b",
   
               "DES generuje individuální časy z pravděpodobnostních rozdělení. Každé spuštění vytvoří jinou náhodnou realizaci. Při větším počtu pacientů se relativní Monte Carlo variabilita obvykle snižuje.",
   
               "../modules/modeling-comparison.html"
           ),
   
           Q(
               "mod-03",
               "modeling",
               "základní",
               "interpretation",
   
               "Co znamená absorbující stav v Markovově modelu?",
   
               "Jedním ze zdravotních stavů je úmrtí.",
   
               [
                   [
                       "Stav, ve kterém pacient zůstává po všech dalších cyklech.",
                       "Správně. Ze stavu nelze přejít do jiného stavu."
                   ],
                   [
                       "Stav, ze kterého musí pacient v dalším cyklu odejít.",
                       "To je opačný význam."
                   ],
                   [
                       "Stav s vždy nulovou pravděpodobností výskytu.",
                       "Absorbující stav může postupně obsahovat rostoucí podíl kohorty."
                   ],
                   [
                       "Stav, který lze používat pouze v DES.",
                       "Absorbující stavy jsou běžné také v Markovových modelech."
                   ]
               ],
   
               "a",
   
               "Absorbující stav je takový stav, ze kterého už nelze odejít. V přechodové matici má pro setrvání pravděpodobnost 1 a pro přechody do jiných stavů 0. Typickým příkladem je úmrtí.",
   
               "../modules/markov.html"
           ),
   
           Q(
               "mod-04",
               "modeling",
               "střední",
               "interpretation",
   
               "Jaký je rozdíl mezi obsazeností stavu progrese a kumulativním výskytem progrese?",
   
               "V modelu může pacient po progresi zemřít.",
   
               [
                   [
                       "Jde vždy o totožné veličiny.",
                       "Po progresi mohou pacienti opustit stav například úmrtím."
                   ],
                   [
                       "Obsazenost zahrnuje právě pacienty v progresi; kumulativní výskyt zahrnuje všechny, kteří někdy progredovali.",
                       "Správně. Kumulativní výskyt zahrnuje i následně zemřelé."
                   ],
                   [
                       "Kumulativní výskyt progrese zahrnuje pouze zemřelé pacienty.",
                       "Zahrnuje všechny pacienty, u nichž progrese nastala."
                   ],
                   [
                       "Obsazenost progrese musí vždy v čase růst.",
                       "Může klesat, pokud pacienti umírají."
                   ]
               ],
   
               "b",
   
               "Obsazenost zdravotního stavu je okamžitý podíl pacientů právě v daném stavu. Kumulativní výskyt progrese zachycuje všechny pacienty, kteří do určitého času progredovali, včetně těch, kteří již zemřeli.",
   
               "../modules/markov.html"
           ),
   
           Q(
               "mod-05",
               "modeling",
               "střední",
               "interpretation",
   
               "Co se stane při zkrácení Markovova cyklu z roku na měsíc?",
   
               "Model vychází ze stejných konstantních spojitých hazardů a používá odpovídající přesné přechodové matice.",
   
               [
                   [
                       "Roční klinické riziko se musí automaticky vydělit dvanácti.",
                       "Pouhé dělení rizika dvanácti není přesný postup."
                   ],
                   [
                       "Očekávaná obsazenost stavů ve stejném modelovém čase zůstane stejná.",
                       "Správně pro shodný spojitý proces s přesnými maticemi."
                   ],
                   [
                       "V modelu vždy zemře více pacientů.",
                       "Samotná změna délky cyklu nesmí měnit základní hazardy."
                   ],
                   [
                       "Měsíční cyklus nelze používat.",
                       "Měsíční cykly jsou běžné."
                   ]
               ],
   
               "b",
   
               "Pokud jsou přechody odvozené z téhož spojitého procesu pomocí přesné přechodové matice, poskytují roční i měsíční cykly ve stejných kalendářních časech shodnou očekávanou obsazenost stavů. Zjednodušené modely však mohou být na délce cyklu citlivé.",
   
               "../modules/markov.html"
           ),
   
           Q(
               "mod-06",
               "modeling",
               "základní",
               "method",
   
               "Jak se liší kohortový Markovův model od jednoduché DES?",
   
               "Obě metody reprezentují stejný klinický proces se stabilním stavem, progresí a úmrtím.",
   
               [
                   [
                       "Markovův kohortový model pracuje s očekávanými podíly, DES s individuálními simulovanými historiemi.",
                       "Správně. Jde o rozdílnou reprezentaci procesu."
                   ],
                   [
                       "DES vždy poskytuje přesnější klinický odhad.",
                       "Přesnost závisí na modelu, datech a předpokladech, nikoliv jen na metodě."
                   ],
                   [
                       "Markovův model nemůže obsahovat úmrtí.",
                       "Úmrtí bývá běžným absorbujícím stavem."
                   ],
                   [
                       "DES nesmí používat hazardy.",
                       "Časy událostí lze generovat právě z hazardů."
                   ]
               ],
   
               "a",
   
               "Základní kohortový Markovův model vypočítává očekávané počty pacientů ve stavech v jednotlivých časech. DES simuluje individuální události a následně jejich výsledky agreguje. Ani jeden přístup není automaticky vhodnější pro všechny problémy.",
   
               "../modules/modeling-comparison.html"
           ),
   
           Q(
               "mod-07",
               "modeling",
               "pokročilá",
               "method",
   
               "Jak správně aplikovat HR progrese v modelu s progresí a úmrtím?",
   
               "Léčba má HR = 0,70 pro progresi. Pro úmrtí není účinek léčby doložen. Předpokládáme proporcionální hazardy progrese.",
   
               [
                   [
                       "Násobit hodnotou 0,70 všechny pravděpodobnosti v přechodové matici.",
                       "Tím bychom změnili i nepodložené přechody a narušili řádkové součty."
                   ],
                   [
                       "Násobit hodnotou 0,70 hazard progrese a znovu vypočítat přechodové pravděpodobnosti.",
                       "Správně. Účinek aplikujeme na odpovídající intenzitu."
                   ],
                   [
                       "Násobit hodnotou 0,70 pouze pravděpodobnost setrvání ve stabilním stavu.",
                       "Tím by se progrese nesprávně změnila."
                   ],
                   [
                       "Přičíst 0,70 ke všem přechodovým pravděpodobnostem.",
                       "HR není absolutní přírůstek pravděpodobnosti."
                   ]
               ],
   
               "b",
   
               "Pokud HR popisuje pouze progresi, aplikujeme ho na hazard progrese. Změněné intenzity následně použijeme k odvození nové přechodové matice. Ostatní hazardy neměníme bez odpovídajících důkazů.",
   
               "../modules/markov.html"
           ),
   
           // ===================================================
           // 06 / KOMBINOVANÉ SCÉNÁŘE
           // ===================================================
   
           Q(
               "mix-01",
               "combined",
               "pokročilá",
               "calculation",
   
               "Jaké je nové roční riziko při HR = 0,70?",
   
               "Výchozí roční riziko události je 20 %. Předpokládáme konstantní hazard, proporcionální hazardy a jednu sledovanou událost bez konkurenčních rizik.",
   
               [
                   [
                       "Přesně 14,0 %",
                       "To odpovídá přímému násobení rizika RR = 0,70."
                   ],
                   [
                       "Přibližně 14,5 %",
                       "Správně. Použijeme převod prostřednictvím hazardu."
                   ],
                   [
                       "30,0 %",
                       "HR = 0,70 hazard snižuje."
                   ],
                   [
                       "Přesně 20,0 %",
                       "Tím bychom nezohlednili účinek léčby."
                   ]
               ],
   
               "b",
   
               "Při konstantních proporcionálních hazardech platí p_léčba = 1 − (1 − p_kontrola)^HR. Dostáváme 1 − 0,8^0,70 ≈ 0,1446, tedy přibližně 14,5 %. HR nelze obecně přímo zaměnit za RR.",
   
               "../modules/relative-effects/hr.html"
           ),
   
           Q(
               "mix-02",
               "combined",
               "pokročilá",
               "error",
   
               "Najděte hlavní metodickou chybu v Markovově modelu.",
   
               "Analytik má roční pravděpodobnost progrese 30 %. Model používá měsíční cykly. Do každého měsíčního cyklu ale vloží pravděpodobnost progrese 0,30.",
   
               [
                   [
                       "Markovův model nesmí mít měsíční cykly.",
                       "Měsíční cykly jsou přípustné."
                   ],
                   [
                       "Roční pravděpodobnost musí být převedena na délku měsíčního cyklu.",
                       "Správně. Jinak model nadhodnotí riziko."
                   ],
                   [
                       "Pravděpodobnost musí být nejprve převedena na OR.",
                       "OR není nutným krokem časového převodu."
                   ],
                   [
                       "Markovův model nesmí používat pravděpodobnosti.",
                       "Přechodové pravděpodobnosti jsou běžnou součástí modelu."
                   ]
               ],
   
               "b",
   
               "Roční pravděpodobnost 30 % nelze použít jako měsíční. Při konstantním hazardu odpovídá měsíční riziko izolované události přibližně 2,93 %. Při konkurenčních událostech je nutné zohlednit příslušné intenzity společně.",
   
               "../modules/markov.html"
           ),
   
           Q(
               "mix-03",
               "combined",
               "pokročilá",
               "error",
   
               "Co je hlavním problémem při převodu výsledků KM křivky na Markovovy přechody?",
   
               "Analytik odečte z KM křivky tříleté kumulativní riziko události 45 % a použije hodnotu 0,45 jako přechodovou pravděpodobnost v každém měsíci.",
   
               [
                   [
                       "KM křivka nesmí být použita ve zdravotně-ekonomickém modelu.",
                       "KM odhady lze využít, ale je nutný správný převod."
                   ],
                   [
                       "Tříletý kumulativní údaj byl chybně použit jako měsíční pravděpodobnost.",
                       "Správně. Je třeba zohlednit časový interval a modelové předpoklady."
                   ],
                   [
                       "Problém je výhradně v tom, že KM křivka obsahuje cenzorování.",
                       "Cenzorování je standardní součástí KM analýzy."
                   ],
                   [
                       "Při každém cyklu musí být pravděpodobnost rovna HR.",
                       "HR není cyklická přechodová pravděpodobnost."
                   ]
               ],
   
               "b",
   
               "Kumulativní riziko za tři roky není pravděpodobnost události během jednoho měsíce. K převodu potřebujeme vhodný model časového průběhu rizika či hazardu. Pokud není hazard konstantní, jedna agregovaná hodnota navíc nepopisuje průběh v jednotlivých cyklech.",
   
               "../modules/survival.html"
           ),
   
           Q(
               "mix-04",
               "combined",
               "pokročilá",
               "chart",
   
               "Jak může výběr extrapolace ovlivnit výsledky modelu?",
   
               "Klinická studie skončila ve třetím roce. HTA model hodnotí očekávaný čas naživu do deseti let. Graf ukazuje tři možné extrapolační průběhy.",
   
               [
                   [
                       "Očekávaný čas naživu bude vždy stejný, pokud se shoduje S(3).",
                       "Za třetím rokem se mohou plochy pod křivkami výrazně lišit."
                   ],
                   [
                       "Rozdílné extrapolace mohou vést k různým očekávaným dobám přežití.",
                       "Správně. Očekávaný čas do horizontu je plocha pod S(t)."
                   ],
                   [
                       "Extrapolace ovlivňuje pouze vzhled grafu, nikoliv výsledky.",
                       "Plocha pod křivkou přímo ovlivňuje časové výsledky."
                   ],
                   [
                       "Model s nejvyšší křivkou má automaticky nejlepší statistické přizpůsobení.",
                       "Z grafu ilustračních nefitovaných průběhů nelze statistický fit vyhodnotit."
                   ]
               ],
   
               "b",
   
               "Očekávaný čas naživu do určitého horizontu souvisí s integrálem funkce přežití. Pokud extrapolované křivky po konci studie divergují, vznikají rozdíly v odhadovaném čase naživu i v dalších navazujících modelových výstupech.",
   
               "../modules/extrapolation-hta.html",
               "extrapolation"
           ),
   
           Q(
               "mix-05",
               "combined",
               "pokročilá",
               "method",
   
               "Jaký je nejvhodnější postup při přenosu klinického účinku do dlouhodobého HTA modelu?",
   
               "Studie uvádí HR = 0,75 pro progresi během dvouletého sledování. Ekonomický model hodnotí progresi a úmrtí v horizontu 20 let.",
   
               [
                   [
                       "Předpokládat automaticky, že stejný HR platí bez omezení po celých 20 let.",
                       "Dlouhodobé trvání účinku vyžaduje odůvodnění."
                   ],
                   [
                       "Aplikovat HR přímo na všechny přechodové pravděpodobnosti včetně úmrtí.",
                       "HR pro progresi neopravňuje měnit všechny přechody."
                   ],
                   [
                       "Určit základní riziko nebo hazard progrese, aplikovat HR na odpovídající přechod a posoudit předpoklady dlouhodobého trvání účinku.",
                       "Správně. Je nutná konzistentní aplikace a vyhodnocení nejistoty."
                   ],
                   [
                       "HR vůbec nepoužívat, protože model má více zdravotních stavů.",
                       "HR lze použít, pokud je jasně definován odpovídající přechod."
                   ]
               ],
   
               "c",
   
               "Nejprve je nutné určit, jakou událost HR popisuje, jak je definována základní funkce rizika a za jakých předpokladů účinek aplikujeme. Pro horizont přesahující klinické sledování je důležité klinicky odůvodnit trvání účinku a prověřit alternativní scénáře.",
   
               "../modules/modeling-comparison.html"
           )
   
       ];
   
       // ===================================================
       // KONTROLA STRUKTURY BANKY
       // ===================================================
   
       const ids = new Set();
   
       for (const question of questions) {
   
           if (ids.has(question.id)) {
               throw new Error(
                   "Duplicitní ID otázky: " +
                   question.id
               );
           }
   
           ids.add(question.id);
   
           if (question.options.length !== 4) {
               throw new Error(
                   "Otázka nemá čtyři možnosti: " +
                   question.id
               );
           }
   
           if (
               !question.options.some(
                   option => option.id === question.correct
               )
           ) {
               throw new Error(
                   "Neplatná správná odpověď: " +
                   question.id
               );
           }
   
           if (
               !topics.some(
                   topic => topic.id === question.topic
               )
           ) {
               throw new Error(
                   "Neznámé téma: " +
                   question.id
               );
           }
       }
   
       console.info(
           "HTA Probability Lab – banka otázek v1.1:",
           questions.length,
           "otázek"
       );
   
       return Object.freeze({
           topics,
           questions
       });
   
   })();
   