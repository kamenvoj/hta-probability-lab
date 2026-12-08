
/* ==========================================
   HTA PROBABILITY LAB
   HAZARD A FUNKCE PŘEŽITÍ – VERZE 1.2

   Nové:
   - odstraněny kontrolní otázky
   - dynamická interpretace hazardu,
     přežití a kumulativního rizika
   - srovnání tří scénářů ve stejném čase

   Model:
   Weibullova funkce přežití.
   Parametrizace společným rizikem v 5. roce.
   ========================================== */

   "use strict";

   (() => {
   
     const $ = id => document.getElementById(id);
   
     const HORIZON = 5;
   
     const SHAPES = {
       decreasing: 0.6,
       constant: 1,
       increasing: 1.8
     };
   
     let shape = SHAPES.constant;
     let view = "survival";
   
     let hazardChart = null;
     let modelChart = null;
   
     const inputRisk = $("svModelRisk");
     const inputTime = $("svModelTime");
   
   
     // ======================================
     // 1. FORMÁTOVÁNÍ
     // ======================================
   
     function fmt(value, digits = 2) {
   
       return value.toLocaleString("cs-CZ", {
         minimumFractionDigits: digits,
         maximumFractionDigits: digits
       });
     }
   
     function pct(value) {
       return fmt(100 * value, 1) + " %";
     }
   
   
     // ======================================
     // 2. MODEL
     // ======================================
   
     /*
        Výchozí vstup: pětileté riziko p5.
   
        H(5) = -ln(1-p5)
   
        Weibull:
        H(t) = H(5) * (t/5)^k
   
        S(t) = exp(-H(t))
        F(t) = 1-S(t)
   
        h(t) = H(5)*k/5 * (t/5)^(k-1)
   
        Všechny varianty mají stejnou hodnotu
        S(5) a F(5), ale různý průběh v čase.
     */
   
     function modelFor(selectedShape = shape) {
   
       const p5 =
         Number(inputRisk.value) / 100;
   
       const H5 =
         -Math.log1p(-p5);
   
       return {
         p5,
         H5,
         k: selectedShape
       };
     }
   
     function cumulativeHazard(t, model) {
   
       if (t <= 0) return 0;
   
       return model.H5 *
         Math.pow(t / HORIZON, model.k);
     }
   
     function survival(t, model) {
   
       return Math.exp(
         -cumulativeHazard(t, model)
       );
     }
   
     function risk(t, model) {
   
       return -Math.expm1(
         -cumulativeHazard(t, model)
       );
     }
   
     function hazard(t, model) {
   
       if (t <= 0) {
   
         if (model.k < 1) {
           return Infinity;
         }
   
         if (model.k > 1) {
           return 0;
         }
   
         return model.H5 / HORIZON;
       }
   
       return (
         model.H5 *
         model.k /
         HORIZON *
         Math.pow(
           t / HORIZON,
           model.k - 1
         )
       );
     }
   
   
     // ======================================
     // 3. TVAR MODELU
     // ======================================
   
     function shapeName(k) {
   
       if (k < 1) return "klesající";
   
       if (k > 1) return "rostoucí";
   
       return "konstantní";
     }
   
     function shapeExplanation(k) {
   
       if (k < 1) {
   
         return (
           "Hazard je nejvyšší na začátku " +
           "sledování a následně klesá. " +
           "Kumulativní riziko však stále " +
           "narůstá, protože další události " +
           "mohou nadále nastávat."
         );
       }
   
       if (k > 1) {
   
         return (
           "Hazard je na začátku nízký " +
           "a postupně roste. To znamená, " +
           "že okamžitá intenzita události " +
           "mezi osobami dosud v riziku " +
           "se s časem zvyšuje."
         );
       }
   
       return (
         "Hazard je po celou dobu konstantní. " +
         "To však neznamená, že se nemění " +
         "pravděpodobnost přežití nebo " +
         "kumulativní riziko."
       );
     }
   
   
     // ======================================
     // 4. DATA PRO GRAFY
     // ======================================
   
     function dataFor(kind, model) {
   
       const data = [];
   
       // U klesajícího Weibullova hazardu
       // je limita h(t) při t -> 0 nekonečná.
       // Pro graf proto začínáme těsně po nule.
   
       for (let i = 1; i <= 100; i++) {
   
         const t =
           i * HORIZON / 100;
   
         let y;
   
         if (kind === "hazard") {
   
           y = hazard(t, model);
   
         } else if (kind === "survival") {
   
           y = survival(t, model) * 100;
   
         } else {
   
           y = risk(t, model) * 100;
         }
   
         data.push({
           x: t,
           y
         });
       }
   
       if (kind !== "hazard") {
   
         data.unshift({
           x: 0,
           y: kind === "survival" ? 100 : 0
         });
   
       } else if (model.k >= 1) {
   
         data.unshift({
           x: 0,
           y: hazard(0, model)
         });
       }
   
       return data;
     }
   
   
     // ======================================
     // 5. GRAFY
     // ======================================
   
     function createChart(id, isHazard) {
   
       if (typeof Chart === "undefined") {
         return null;
       }
   
       const mainColor =
         isHazard ? "#D0A05B" : "#307A85";
   
       return new Chart($(id), {
   
         type: "line",
   
         data: {
   
           datasets: [
   
             {
               label: isHazard
                 ? "Vybraný hazard"
                 : "Přežití S(t)",
   
               data: [],
   
               parsing: false,
   
               borderColor: mainColor,
               backgroundColor: mainColor,
   
               borderWidth: 3,
   
               pointRadius: 0,
               pointHoverRadius: 4,
   
               tension: 0
             },
   
             ...(isHazard ? [
               ["Klesající hazard", SHAPES.decreasing, "#7465A3"],
               ["Konstantní hazard", SHAPES.constant, "#307A85"],
               ["Rostoucí hazard", SHAPES.increasing, "#9A6B25"]
             ].map(([label,shapeValue,color]) => ({
               label, data: [], parsing: false, borderColor: color,
               borderWidth: 1.5, pointRadius: 0, tension: 0,
               $shape: shapeValue
             })) : []),
             {
               label: "Vybraný čas",
   
               data: [],
   
               parsing: false,
   
               showLine: false,
   
               pointRadius: 5,
   
               pointBackgroundColor: "#173452",
               pointBorderColor: "#FFFFFF",
   
               pointBorderWidth: 2
             }
           ]
         },
   
         options: {
   
           responsive: true,
           maintainAspectRatio: false,
           animation: false,
   
           interaction: {
             mode: "nearest",
             intersect: false
           },
   
           plugins: {
   
             legend: {
   
               position: "bottom",
   
               labels: {
   
                 filter(item) {
                   return isHazard ? item.datasetIndex >= 1 && item.datasetIndex <= 3 : item.datasetIndex === 0;
                 }
               }
             },
   
             tooltip: {
   
               callbacks: {
   
                 title(items) {
   
                   if (!items.length) return "";
   
                   return (
                     "Čas: " +
                     fmt(items[0].parsed.x, 1) +
                     " roku"
                   );
                 },
   
                 label(item) {
   
                   return (
                     item.dataset.label +
                     ": " +
                     fmt(
                       item.parsed.y,
                       isHazard ? 4 : 1
                     ) +
                     (isHazard ? " rok⁻¹" : " %")
                   );
                 }
               }
             }
           },
   
           onClick(event, items, chartInstance) {
   
             const area =
               chartInstance.chartArea;
   
             if (
               !area ||
               event.x < area.left ||
               event.x > area.right ||
               event.y < area.top ||
               event.y > area.bottom
             ) {
               return;
             }
   
             const time =
               chartInstance.scales.x
                 .getValueForPixel(event.x);
   
             const selected =
               Math.max(
                 0,
                 Math.min(
                   HORIZON,
                   Math.round(time * 10) / 10
                 )
               );
   
             inputTime.value =
               String(selected);
   
             update();
           },
   
           scales: {
   
             x: {
   
               type: "linear",
   
               min: 0,
               max: HORIZON,
   
               title: {
                 display: true,
                 text: "Čas (roky)"
               }
             },
   
             y: {
   
               beginAtZero: true,
               min: 0,
   
               ...(isHazard ? {} : { max: 100 }),
   
               title: {
   
                 display: true,
   
                 text: isHazard
                   ? "Hazard (rok⁻¹)"
                   : "Pravděpodobnost (%)"
               },
   
               ticks: {
   
                 callback(value) {
   
                   return isHazard
                     ? fmt(value, 2)
                     : value + " %";
                 }
               }
             }
           }
         }
       });
     }
   
   
     // ======================================
     // 6. DYNAMICKÁ INTERPRETACE
     // ======================================
   
     function updateInterpretation(model, t, S, F, h) {
   
       const hazardText =
         $("svInterpretHazard");
   
       const survivalText =
         $("svInterpretSurvival");
   
       const riskText =
         $("svInterpretRisk");
   
       const title =
         $("svInterpretTitle");
   
       const summary =
         $("svInterpretSummary");
   
       // ---- HAZARD ----
   
       if (model.k < 1) {
   
         hazardText.textContent =
           "Okamžitá intenzita události " +
           "v průběhu času klesá. " +
           "Neznamená to však, že by " +
           "již nenastávaly další události.";
   
       } else if (model.k > 1) {
   
         hazardText.textContent =
           "Okamžitá intenzita události " +
           "se postupně zvyšuje. " +
           "Události tak mají během sledování " +
           "odlišné časové rozložení.";
   
       } else {
   
         hazardText.textContent =
           "Okamžitá intenzita události " +
           "zůstává konstantní. " +
           "Hazard se nemění, přestože " +
           "přežití v čase postupně klesá.";
       }
   
       // ---- PŘEŽITÍ ----
   
       survivalText.textContent =
         "Ve zvoleném čase " +
         fmt(t, 1) +
         " roku činí pravděpodobnost " +
         "přežití bez události " +
         pct(S) +
         ". V modelu nemůže funkce " +
         "přežití s časem růst.";
   
       // ---- KUMULATIVNÍ RIZIKO ----
   
       riskText.textContent =
         "Do zvoleného času je " +
         "kumulativní pravděpodobnost " +
         "události " +
         pct(F) +
         ". Ta nemůže v tomto modelu " +
         "s časem klesat.";
   
       // ---- SOUHRNNÁ INTERPRETACE ----
   
       const type =
         shapeName(model.k);
   
       title.textContent =
         "Aktuální scénář: " +
         type.charAt(0).toUpperCase() +
         type.slice(1) +
         " hazard";
   
       if (t === 0) {
   
         summary.textContent =
           shapeExplanation(model.k) +
           " Na začátku sledování " +
           "je S(0) = 100 % " +
           "a F(0) = 0 %.";
   
         return;
       }
   
       const hazardString =
         Number.isFinite(h)
           ? fmt(h, 4) + " rok⁻¹"
           : "nekonečná limita při t → 0";
   
       summary.textContent =
         shapeExplanation(model.k) +
         " V čase " +
         fmt(t, 1) +
         " roku je hazard " +
         hazardString +
         ", přežití " +
         pct(S) +
         " a kumulativní riziko " +
         pct(F) +
         ".";
     }
   
   
     // ======================================
     // 7. SROVNÁVACÍ TABULKA SCÉNÁŘŮ
     // ======================================
   
     function updateComparison(t) {
   
       const variants = [
   
         {
           shape: SHAPES.decreasing,
           riskId: "svCompareRiskDecreasing",
           survivalId: "svCompareSurvivalDecreasing"
         },
   
         {
           shape: SHAPES.constant,
           riskId: "svCompareRiskConstant",
           survivalId: "svCompareSurvivalConstant"
         },
   
         {
           shape: SHAPES.increasing,
           riskId: "svCompareRiskIncreasing",
           survivalId: "svCompareSurvivalIncreasing"
         }
       ];
   
       const risks = [];
   
       for (const variant of variants) {
   
         const m =
           modelFor(variant.shape);
   
         const F =
           risk(t, m);
   
         const S =
           survival(t, m);
   
         $(variant.riskId).textContent =
           pct(F);
   
         $(variant.survivalId).textContent =
           pct(S);
   
         risks.push(F);
       }
   
       document.querySelectorAll(
         "[data-compare-shape]"
       ).forEach(row => {
   
         row.classList.toggle(
           "selected",
           Number(row.dataset.compareShape) === shape
         );
       });
   
       const difference =
         (Math.max(...risks) - Math.min(...risks)) * 100;
   
       let explanation;
   
       if (t === 0) {
   
         explanation =
           "Na začátku je u všech modelů " +
           "kumulativní riziko 0 %.";
   
       } else if (t === HORIZON) {
   
         explanation =
           "Na konci pátého roku mají všechny " +
           "modely přesně stejné kumulativní " +
           "riziko " +
           pct(modelFor().p5) +
           ". Liší se však tím, " +
           "kdy události během sledování nastávají.";
   
       } else {
   
         explanation =
           "V čase " +
           fmt(t, 1) +
           " roku činí rozdíl mezi nejvyšším " +
           "a nejnižším kumulativním rizikem " +
           fmt(difference, 1) +
           " procentního bodu. Přesto mají " +
           "všechny tři modely stejné riziko " +
           "na konci pátého roku.";
       }
   
       const rmst=(k)=>{
         const m=modelFor(k),N=600,dt=HORIZON/N;
         let sum=survival(0,m)+survival(HORIZON,m);
         for(let i=1;i<N;i++)sum+=(i%2?4:2)*survival(i*dt,m);
         return sum*dt/3;
       };
       $("svComparisonNote").textContent = explanation+
         " RMST do 5 let: klesající hazard " + fmt(rmst(SHAPES.decreasing),2)+
         " roku, konstantní " + fmt(rmst(SHAPES.constant),2)+
         " roku, rostoucí " + fmt(rmst(SHAPES.increasing),2)+" roku.";
     }
   
   
     // ======================================
     // 8. AKTUALIZACE EXPERIMENTU
     // ======================================
   
     function update() {
   
       const m = modelFor();
   
       const t =
         Number(inputTime.value);
   
       const H =
         cumulativeHazard(t, m);
   
       const S =
         survival(t, m);
   
       const F =
         risk(t, m);
   
       const h =
         hazard(t, m);
   
       // ---- VSTUPY A VÝSLEDKY ----
   
       $("svModelRiskValue").textContent =
         pct(m.p5);
   
       $("svModelTimeValue").textContent =
         fmt(t, 1) + " roku";
   
       $("svModelSurvival").textContent =
         pct(S);
   
       $("svModelProbability").textContent =
         pct(F);
   
       $("svModelCumHazard").textContent =
         fmt(H, 3);
   
       $("svModelHazardValue").textContent =
         Number.isFinite(h)
           ? fmt(h, 4) + " rok⁻¹"
           : "∞ při t → 0";
   
       // ---- STRUČNÉ TEXTY POD GRAFY ----
   
       const selectedShape =
         shapeName(m.k);
   
       $("svHazardText").textContent =
         "Zvolený " +
         selectedShape +
         " hazard. " +
         "Všechny scénáře mají stejné " +
         "pětileté kumulativní riziko " +
         pct(m.p5) +
         ".";
   
       $("svModelExplanation").textContent =
         "V čase " +
         fmt(t, 1) +
         " roku je pravděpodobnost " +
         "přežití bez události " +
         pct(S) +
         " a kumulativní riziko " +
         pct(F) +
         ". Výsledek závisí na zvoleném " +
         "průběhu hazardu.";
   
       // ---- VÝBĚR TLAČÍTEK ----
   
       document.querySelectorAll(
         "[data-shape]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(
             Number(button.dataset.shape) === shape
           )
         );
       });
   
       document.querySelectorAll(
         "[data-view]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(
             button.dataset.view === view
           )
         );
       });
   
       // ---- VYKRESLENÍ HAZARDU ----
   
       if (hazardChart) {
   
         hazardChart.data.datasets[0].data =
           dataFor("hazard", m);
   
         [SHAPES.decreasing,SHAPES.constant,SHAPES.increasing]
           .forEach((k,i) => {
             const ds=hazardChart.data.datasets[i+1];
             ds.data=dataFor("hazard",modelFor(k));
             ds.borderWidth=Math.abs(k-shape)<1e-9?3:1.2;
             ds.borderDash=Math.abs(k-shape)<1e-9?[]:[5,4];
           });
         hazardChart.data.datasets[4].data =
           Number.isFinite(h) ? [{ x: t, y: h }] : [];
   
         hazardChart.update();
       }
   
       // ---- VYKRESLENÍ PŘEŽITÍ / RIZIKA ----
   
       if (modelChart) {
   
         modelChart.data.datasets[0].data =
           dataFor(view, m);
   
         modelChart.data.datasets[0].label =
           view === "survival"
             ? "Přežití S(t)"
             : "Kumulativní riziko F(t)";
   
         modelChart.data.datasets[1].data = [
           {
             x: t,
             y: (view === "survival" ? S : F) * 100
           }
         ];
   
         modelChart.update();
       }
   
       // ---- NOVÁ INTERPRETACE ----
   
       updateInterpretation(
         m,
         t,
         S,
         F,
         h
       );
   
       updateComparison(t);
     }
   
   
     // ======================================
     // 9. NAVIGACE Z EXPERIMENTU HR
     // ======================================
   
     function initializeNavigation() {
   
       const params =
         new URLSearchParams(
           window.location.search
         );
   
       if (params.get("from") !== "hr") {
         return;
       }
   
       $("svReturn").hidden = false;
   
       const keep =
         new URLSearchParams();
   
       [
         "hrRisk",
         "hrValue",
         "hrHorizon",
         "hrTime",
         "hrCohort"
       ].forEach(key => {
   
         if (params.has(key)) {
   
           keep.set(
             key,
             params.get(key)
           );
         }
       });
   
       $("svReturnLink").href =
         "relative-effects/hr.html?" +
         keep.toString() +
         "#hr-charts";
   
       keep.set("from", "hr");
   
       $("svBackKM").href =
         "survival.html?" +
         keep.toString() +
         "#krivky-preziti";
     }
   
   
     // ======================================
     // 10. OVLÁDÁNÍ
     // ======================================
   
     function initializeControls() {
   
       inputRisk.addEventListener(
         "input",
         update
       );
   
       inputTime.addEventListener(
         "input",
         update
       );
   
       document.querySelectorAll(
         "[data-shape]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             shape =
               Number(button.dataset.shape);
   
             update();
           }
         );
       });
   
       document.querySelectorAll(
         "[data-view]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             view =
               button.dataset.view;
   
             update();
           }
         );
       });
     }
   
   
     // ======================================
     // 11. SPUŠTĚNÍ
     // ======================================
   
     function initialize() {
   
       try {
   
         hazardChart =
           createChart(
             "svHazardChart",
             true
           );
   
         modelChart =
           createChart(
             "svModelChart",
             false
           );
   
       } catch (error) {
   
         console.error(
           "Hazard: Chyba při vytváření grafů.",
           error
         );
       }
   
       initializeNavigation();
   
       initializeControls();
   
       update();
   
       if (!hazardChart || !modelChart) {
   
         console.warn(
           "Hazard: Pro zobrazení grafů " +
           "je nutná knihovna Chart.js."
         );
       }
   
       console.info(
         "HTA Probability Lab – Hazard a přežití 1.2"
       );
     }
   
     if (document.readyState === "loading") {
   
       document.addEventListener(
         "DOMContentLoaded",
         initialize
       );
   
     } else {
   
       initialize();
     }
   
   })();
   