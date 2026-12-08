/* ==========================================
   HTA PROBABILITY LAB
   HAZARD RATIO – SESTAVENÍ 1.0

   Výukový exponenciální model
   Konstantní výchozí hazard
   Proporcionální hazardy
   Bez konkurenčních událostí
   ========================================== */

   "use strict";

   (function () {
   
       const byId = id => document.getElementById(id);
   
       // ======================================
       // 1. VSTUPY A VÝSTUPY
       // ======================================
   
       const input = {
           baseline: byId("hrBaseline"),
           hr: byId("hrValue"),
           horizon: byId("hrHorizon"),
           time: byId("hrTime"),
           cohort: byId("hrCohort"),
           reset: byId("hrReset")
       };
   
       const outputIds = [
           "hrBaselineValue",
           "hrValueLabel",
           "hrBaselineNote",
           "hrTimeLabel",
           "hrTimeMaxLabel",
           "hrPrimaryLabel",
           "hrInterventionRisk",
           "hrControlRiskNote",
           "hrControlSurvival",
           "hrInterventionSurvival",
           "hrEquivalentRR",
           "hrAbsoluteLabel",
           "hrAbsoluteDifference",
           "hrNeededLabel",
           "hrNeeded",
           "hrHazards",
           "hrEvents",
           "hrInterpretationLive",
           "hrSurvivalChartNote",
           "hrRiskChartNote",
           "hrFormulaBaseline",
           "hrFormulaRatio",
           "hrFormulaSurvival",
           "hrFormulaRisk",
           "hrQuizFeedback"
       ];
   
       const out = {};
   
       outputIds.forEach(id => {
           out[id] = byId(id);
       });
   
       const missingInput = Object.values(input).some(
           element => !element
       );
   
       const missingOutput = Object.values(out).some(
           element => !element
       );
   
       if (missingInput || missingOutput) {
           console.error(
               "HR: Některé HTML prvky chybí. " +
               "Zkontrolujte shodu hr.html a hr.js."
           );
           return;
       }
   
       let survivalChart = null;
       let riskChart = null;
   
   
       // ======================================
       // 2. FORMÁTOVÁNÍ
       // ======================================
   
       function fmt(value, digits = 2) {
   
           return value.toLocaleString("cs-CZ", {
               minimumFractionDigits: digits,
               maximumFractionDigits: digits
           });
       }
   
       function percentage(value, digits = 1) {
   
           return fmt(value * 100, digits) + " %";
       }
   
       function percentagePoints(value) {
   
           return fmt(value * 100, 2) + " p. b.";
       }
   
       function yearText(value) {
   
           return fmt(value, 1) + " roku";
       }
   
       function horizonText(value) {
   
           if (value === 1) return "1 roku";
   
           return value + (value < 5 ? " let" : " let");
       }
   
       function clamp(value, low, high) {
   
           return Math.min(high, Math.max(low, value));
       }
   
   
       // ======================================
       // 3. MATEMATICKÝ MODEL
       // ======================================
   
       /*
          Uživatel zadává:
   
          p0(T) = kumulativní riziko v kontrole
                  do konce celého sledování T
   
          S0(T) = 1 - p0(T)
   
          lambda0 = -ln[S0(T)] / T
   
          lambda1 = HR * lambda0
   
          S0(t) = exp(-lambda0 * t)
          S1(t) = exp(-lambda1 * t)
   
          p0(t) = 1 - S0(t)
          p1(t) = 1 - S1(t)
   
          RR(t) = p1(t) / p0(t), t > 0
       */
   
       function calculate() {
   
           const baselineRisk =
               Number(input.baseline.value) / 100;
   
           const hr =
               Number(input.hr.value);
   
           const T =
               Number(input.horizon.value);
   
           const t =
               Number(input.time.value);
   
           const cohort =
               Number(input.cohort.value);
   
           const baselineSurvival =
               1 - baselineRisk;
   
           const lambda0 =
               -Math.log(baselineSurvival) / T;
   
           const lambda1 =
               hr * lambda0;
   
           const survival0 =
               Math.exp(-lambda0 * t);
   
           const survival1 =
               Math.exp(-lambda1 * t);
   
           // expm1 zlepšuje numerickou přesnost
           // pro velmi malé hodnoty hazard * čas.
   
           const risk0 =
               -Math.expm1(-lambda0 * t);
   
           const risk1 =
               -Math.expm1(-lambda1 * t);
   
           const rr =
               t > 0 && risk0 > 0
                   ? risk1 / risk0
                   : null;
   
           const delta =
               risk1 - risk0;
   
           const absoluteDifference =
               Math.abs(delta);
   
           const state =
               hr < 1 ? "benefit" :
               hr > 1 ? "harm" :
               "equal";
   
           const numberNeeded =
               absoluteDifference > 1e-12
                   ? Math.ceil(
                       1 / absoluteDifference - 1e-10
                   )
                   : null;
   
           return {
               baselineRisk,
               baselineSurvival,
               hr,
               T,
               t,
               cohort,
               lambda0,
               lambda1,
               survival0,
               survival1,
               risk0,
               risk1,
               rr,
               delta,
               absoluteDifference,
               state,
               numberNeeded,
               events0: cohort * risk0,
               events1: cohort * risk1
           };
       }
   
   
       // ======================================
       // 4. VÝSLEDKY EXPERIMENTU
       // ======================================
   
       function displayResults(m) {
   
           out.hrBaselineValue.textContent =
               percentage(m.baselineRisk, 0);
   
           out.hrValueLabel.textContent =
               fmt(m.hr, 2);
   
           out.hrBaselineNote.textContent =
               "Kumulativní riziko do konce " +
               horizonText(m.T) +
               ", nikoliv roční pravděpodobnost.";
   
           out.hrTimeLabel.textContent =
               yearText(m.t);
   
           out.hrTimeMaxLabel.textContent =
               horizonText(m.T);
   
           out.hrPrimaryLabel.textContent =
               "Riziko intervence do času " +
               yearText(m.t);
   
           out.hrInterventionRisk.textContent =
               percentage(m.risk1);
   
           out.hrControlRiskNote.textContent =
               "Kumulativní riziko v kontrolní skupině " +
               "do stejného času: " +
               percentage(m.risk0) +
               ".";
   
           out.hrControlSurvival.textContent =
               percentage(m.survival0);
   
           out.hrInterventionSurvival.textContent =
               percentage(m.survival1);
   
           out.hrEquivalentRR.textContent =
               m.rr === null
                   ? "—"
                   : fmt(m.rr, 3);
   
           out.hrHazards.textContent =
               fmt(m.lambda0, 4) +
               " / " +
               fmt(m.lambda1, 4);
   
           if (m.state === "benefit") {
   
               out.hrAbsoluteLabel.textContent =
                   "ARR – absolutní snížení rizika";
   
               out.hrNeededLabel.textContent =
                   "NNT – počet potřebných k léčbě";
   
           } else if (m.state === "harm") {
   
               out.hrAbsoluteLabel.textContent =
                   "ARI – absolutní zvýšení rizika";
   
               out.hrNeededLabel.textContent =
                   "NNH – počet potřebných k poškození";
   
           } else {
   
               out.hrAbsoluteLabel.textContent =
                   "Absolutní rozdíl rizik";
   
               out.hrNeededLabel.textContent =
                   "NNT / NNH";
           }
   
           out.hrAbsoluteDifference.textContent =
               percentagePoints(m.absoluteDifference);
   
           out.hrNeeded.textContent =
               m.numberNeeded === null
                   ? "—"
                   : fmt(m.numberNeeded, 0);
   
           const differenceEvents =
               Math.abs(m.events1 - m.events0);
   
           let direction;
   
           if (differenceEvents < 1e-9) {
   
               direction =
                   "Rozdíl v očekávaném počtu událostí je nulový.";
   
           } else if (m.state === "benefit") {
   
               direction =
                   "Intervence má o " +
                   fmt(differenceEvents, 1) +
                   " očekávaných událostí méně.";
   
           } else {
   
               direction =
                   "Intervence má o " +
                   fmt(differenceEvents, 1) +
                   " očekávaných událostí více.";
           }
   
           out.hrEvents.textContent =
               "Do času " +
               yearText(m.t) +
               " ve skupině " +
               fmt(m.cohort, 0) +
               " osob: kontrola " +
               fmt(m.events0, 1) +
               ", intervence " +
               fmt(m.events1, 1) +
               " očekávaných událostí. " +
               direction;
   
           displayInterpretation(m);
       }
   
   
       // ======================================
       // 5. DYNAMICKÁ INTERPRETACE
       // ======================================
   
       function displayInterpretation(m) {
   
           if (m.state === "equal") {
   
               out.hrInterpretationLive.textContent =
                   "HR = 1,00. Hazard je v obou skupinách " +
                   "stejný. Křivky přežití a kumulativní " +
                   "rizika se překrývají. Absolutní rozdíl " +
                   "rizik je nulový.";
   
               return;
           }
   
           const benefit =
               m.state === "benefit";
   
           const relativeHazardChange =
               benefit
                   ? 1 - m.hr
                   : m.hr - 1;
   
           const riskComparison =
               benefit ? "nižší" : "vyšší";
   
           const hazardComparison =
               benefit ? "nižší" : "vyšší";
   
           let relativeRiskText;
   
           if (m.rr === null) {
   
               relativeRiskText =
                   "V čase 0 nejsou dosud žádné události. " +
                   "RR kumulativních rizik proto není " +
                   "definováno.";
   
           } else {
   
               relativeRiskText =
                   "Odpovídající RR kumulativních rizik " +
                   "je " +
                   fmt(m.rr, 3) +
                   ".";
           }
   
           if (m.t === 0) {
               out.hrInterpretationLive.textContent =
                   "V čase 0 zatím nenastaly žádné události. " +
                   "Kumulativní rizika jsou v obou skupinách nulová; " +
                   "relativní riziko v tomto čase není definováno. " +
                   "HR = " + fmt(m.hr, 2) +
                   " popisuje poměr hazardů, nikoli poměr nulových rizik.";
               return;
           }

           out.hrInterpretationLive.textContent =
               "HR = " +
               fmt(m.hr, 2) +
               " znamená o " +
               percentage(relativeHazardChange, 0) +
               " " +
               hazardComparison +
               " hazard v intervenční skupině. " +
               "Do času " +
               yearText(m.t) +
               " je kumulativní riziko " +
               riskComparison +
               ": " +
               percentage(m.risk1) +
               " oproti " +
               percentage(m.risk0) +
               " v kontrole. " +
               "Absolutní rozdíl činí " +
               percentagePoints(m.absoluteDifference).replace(/\.$/, "") +
               ". " +
               relativeRiskText;
       }
   
   
       // ======================================
       // 6. DYNAMICKÉ VZORCE
       // ======================================
   
       function displayFormulas(m) {
   
           out.hrFormulaBaseline.textContent =
               "h₀ = −ln(" +
               fmt(m.baselineSurvival, 4) +
               ") / " +
               fmt(m.T, 0) +
               " = " +
               fmt(m.lambda0, 4) +
               " rok⁻¹";
   
           out.hrFormulaRatio.textContent =
               "HR = " +
               fmt(m.lambda1, 4) +
               " / " +
               fmt(m.lambda0, 4) +
               " ≈ " +
               fmt(m.hr, 2);
   
           out.hrFormulaSurvival.textContent =
               "S₁(" +
               fmt(m.t, 1) +
               ") = " +
               fmt(m.survival0, 4) +
               "^" +
               fmt(m.hr, 2) +
               " ≈ " +
               fmt(m.survival1, 4);
   
           out.hrFormulaRisk.textContent =
               "p₁(" +
               fmt(m.t, 1) +
               ") = 1 − " +
               fmt(m.survival1, 4) +
               " ≈ " +
               fmt(m.risk1, 4) +
               " (" +
               percentage(m.risk1) +
               ")";
       }
   
   
       // ======================================
       // 7. TEXTY POD GRAFY
       // ======================================
   
       function displayChartNotes(m) {
   
           out.hrSurvivalChartNote.textContent =
               "V čase " +
               yearText(m.t) +
               ": kontrola " +
               percentage(m.survival0) +
               ", intervence " +
               percentage(m.survival1) +
               " bez události.";
   
           out.hrRiskChartNote.textContent =
               "V čase " +
               yearText(m.t) +
               ": kontrola " +
               percentage(m.risk0) +
               ", intervence " +
               percentage(m.risk1) +
               " s událostí do tohoto okamžiku.";
       }
   
   
       // ======================================
       // 8. HODNOTY KŘIVEK
       // ======================================
   
       function curveValue(lambda, t, mode) {
   
           if (mode === "survival") {
               return 100 * Math.exp(-lambda * t);
           }
   
           return 100 * (-Math.expm1(-lambda * t));
       }
   
       function curveData(lambda, T, mode) {
   
           const data = [];
   
           // Dělení horizontu na 100 dílů.
           // Graf bude hladký i pro krátké sledování.
   
           for (let i = 0; i <= 100; i++) {
   
               const t = T * i / 100;
   
               data.push({
                   x: t,
                   y: curveValue(lambda, t, mode)
               });
           }
   
           return data;
       }
   
   
       // ======================================
       // 9. PLUGIN: SVISLÁ ČASOVÁ ČÁRA
       // ======================================
   
       const timeMarkerPlugin = {
   
           id: "hrTimeMarker",
   
           afterDatasetsDraw(chart) {
   
               const selectedTime =
                   Number(input.time.value);
   
               const xScale =
                   chart.scales.x;
   
               if (!xScale) return;
   
               const x =
                   xScale.getPixelForValue(selectedTime);
   
               const area =
                   chart.chartArea;
   
               const ctx =
                   chart.ctx;
   
               ctx.save();
   
               ctx.strokeStyle =
                   "rgba(23,52,82,0.55)";
   
               ctx.lineWidth = 1.5;
               ctx.setLineDash([5, 5]);
   
               ctx.beginPath();
               ctx.moveTo(x, area.top);
               ctx.lineTo(x, area.bottom);
               ctx.stroke();
   
               ctx.restore();
           }
       };
   
   
       // ======================================
       // 10. NASTAVENÍ GRAFŮ
       // ======================================
   
       function createChart(canvas, mode) {
   
           const isSurvival =
               mode === "survival";
   
           return new Chart(canvas, {
   
               type: "line",
   
               plugins: [
                   timeMarkerPlugin
               ],
   
               data: {
   
                   datasets: [
                       {
                           label: "Kontrola",
                           data: [],
                           parsing: false,
                           borderColor: "#D0A05B",
                           backgroundColor: "#D0A05B",
                           pointRadius: 0,
                           pointHoverRadius: 4,
                           borderWidth: 3,
                           tension: 0,
                           fill: false
                       },
                       {
                           label: "Intervence",
                           data: [],
                           parsing: false,
                           borderColor: "#307A85",
                           backgroundColor: "#307A85",
                           pointRadius: 0,
                           pointHoverRadius: 4,
                           borderWidth: 3,
                           tension: 0,
                           fill: false
                       },
                       {
                           label: "Kontrola – vybraný čas",
                           data: [],
                           parsing: false,
                           showLine: false,
                           pointRadius: 5,
                           pointHoverRadius: 7,
                           pointBackgroundColor: "#D0A05B",
                           pointBorderColor: "#FFFFFF",
                           pointBorderWidth: 2
                       },
                       {
                           label: "Intervence – vybraný čas",
                           data: [],
                           parsing: false,
                           showLine: false,
                           pointRadius: 5,
                           pointHoverRadius: 7,
                           pointBackgroundColor: "#307A85",
                           pointBorderColor: "#FFFFFF",
                           pointBorderWidth: 2
                       }
                   ]
               },
   
               options: {
   
                   responsive: true,
                   maintainAspectRatio: false,
                   animation: false,
                   normalized: true,
   
                   interaction: {
                       mode: "nearest",
                       intersect: false
                   },
   
                   onClick(event, activeElements, chart) {
   
                       const area =
                           chart.chartArea;
   
                       const xScale =
                           chart.scales.x;
   
                       if (
                           !area ||
                           !xScale ||
                           typeof event.x !== "number" ||
                           typeof event.y !== "number"
                       ) {
                           return;
                       }
   
                       // Reagujeme jen na kliknutí
                       // do samotné vykreslovací oblasti.
   
                       if (
                           event.x < area.left ||
                           event.x > area.right ||
                           event.y < area.top ||
                           event.y > area.bottom
                       ) {
                           return;
                       }
   
                       const clickedTime =
                           xScale.getValueForPixel(event.x);
   
                       setSelectedTime(clickedTime);
                   },
   
                   plugins: {
   
                       legend: {
                           position: "bottom",
   
                           labels: {
                               filter(item) {
                                   return item.datasetIndex < 2;
                               },
   
                               boxWidth: 18,
   
                               font: {
                                   size: 11
                               }
                           }
                       },
   
                       tooltip: {
   
                           callbacks: {
   
                               title(items) {
   
                                   if (!items.length) return "";
   
                                   return "Čas: " +
                                       yearText(items[0].parsed.x);
                               },
   
                               label(context) {
   
                                   return (
                                       context.dataset.label +
                                       ": " +
                                       fmt(context.parsed.y, 2) +
                                       " %"
                                   );
                               }
                           }
                       }
                   },
   
                   scales: {
   
                       x: {
                           type: "linear",
                           min: 0,
                           max: 5,
   
                           title: {
                               display: true,
                               text: "Čas (roky)"
                           },
   
                           ticks: {
                               maxTicksLimit: 7,
                               callback: value =>
                                   fmt(value, 1)
                           },
   
                           grid: {
                               color: "rgba(23,52,82,0.07)"
                           }
                       },
   
                       y: {
                           min: 0,
                           max: 100,
   
                           title: {
                               display: true,
                               text: isSurvival
                                   ? "Přežití bez události (%)"
                                   : "Kumulativní riziko (%)"
                           },
   
                           ticks: {
                               callback: value =>
                                   value + " %"
                           },
   
                           grid: {
                               color: "rgba(23,52,82,0.08)"
                           }
                       }
                   }
               }
           });
       }
   
   
       // ======================================
       // 11. VYTVOŘENÍ GRAFŮ
       // ======================================
   
       function createCharts() {
   
           const canvasSurvival =
               byId("hrSurvivalChart");
   
           const canvasRisk =
               byId("hrRiskChart");
   
           if (!canvasSurvival || !canvasRisk) {
   
               console.warn(
                   "HR: Chybí HTML prvek některého grafu."
               );
               return;
           }
   
           if (typeof Chart === "undefined") {
   
               console.warn(
                   "HR: Chart.js není dostupná."
               );
   
               document.querySelectorAll(
                   ".hr-chart-box"
               ).forEach(box => {
   
                   const message =
                       document.createElement("p");
   
                   message.className = "hr-chart-note";
   
                   message.textContent =
                       "Graf není dostupný. " +
                       "Zkontrolujte internetové připojení.";
   
                   box.replaceChildren(message);
               });
   
               return;
           }
   
           survivalChart =
               createChart(
                   canvasSurvival,
                   "survival"
               );
   
           riskChart =
               createChart(
                   canvasRisk,
                   "risk"
               );
       }
   
   
       // ======================================
       // 12. AKTUALIZACE GRAFŮ
       // ======================================
   
       function updateOneChart(chart, m, mode) {
   
           if (!chart) return;
   
           chart.data.datasets[0].data =
               curveData(
                   m.lambda0,
                   m.T,
                   mode
               );
   
           chart.data.datasets[1].data =
               curveData(
                   m.lambda1,
                   m.T,
                   mode
               );
   
           chart.data.datasets[2].data = [{
               x: m.t,
               y: curveValue(
                   m.lambda0,
                   m.t,
                   mode
               )
           }];
   
           chart.data.datasets[3].data = [{
               x: m.t,
               y: curveValue(
                   m.lambda1,
                   m.t,
                   mode
               )
           }];
   
           chart.options.scales.x.max =
               m.T;
   
           chart.update();
       }
   
       function updateCharts(m) {
   
           updateOneChart(
               survivalChart,
               m,
               "survival"
           );
   
           updateOneChart(
               riskChart,
               m,
               "risk"
           );
       }
   
   
       // ======================================
       // 13. HODNOCENÝ ČAS
       // ======================================
   
       function setSelectedTime(value) {
   
           const max =
               Number(input.horizon.value);
   
           const step =
               Number(input.time.step) || 0.1;
   
           const rounded =
               Math.round(value / step) * step;
   
           const selected =
               clamp(rounded, 0, max);
   
           input.time.value =
               selected.toFixed(1);
   
           update();
       }
   
       function updateTimeLimit() {
   
           const T =
               Number(input.horizon.value);
   
           input.time.max =
               String(T);
   
           if (Number(input.time.value) > T) {
   
               input.time.value =
                   String(T);
           }
       }
   
   
       // ======================================
       // 14. ODKAZY NA MODUL PŘEŽITÍ
       // ======================================
   
       /*
          Aktuální stav experimentu předáme v URL.
   
          Například:
          survival.html?from=hr&hrRisk=40...
          #krivky-preziti
   
          Budoucí survival.html může podle "from=hr"
          zobrazit návratový odkaz.
   
          Při návratu musí zachovat stejné parametry
          a připojit #hr-charts.
       */
   
       function getExperimentParameters() {
   
           const params =
               new URLSearchParams();
   
           params.set("hrRisk", input.baseline.value);
           params.set("hrValue", input.hr.value);
           params.set("hrHorizon", input.horizon.value);
           params.set("hrTime", input.time.value);
           params.set("hrCohort", input.cohort.value);
   
           return params;
       }
   
       function updateSurvivalLinks() {
   
           const params =
               getExperimentParameters();
   
           params.set("from", "hr");
   
           const url =
               "../survival.html?" +
               params.toString() +
               "#krivky-preziti";
   
           document.querySelectorAll(
               "[data-hr-survival-link]"
           ).forEach(link => {
   
               link.href = url;
           });
       }
   
   
       // ======================================
       // 15. OBNOVENÍ PARAMETRŮ Z URL
       // ======================================
   
       function restoreFromURL() {
   
           const params =
               new URLSearchParams(
                   window.location.search
               );
   
           function restoreRange(element, name) {
   
               const value =
                   params.get(name);
   
               if (value === null) return;
   
               const number =
                   Number(value);
   
               if (!Number.isFinite(number)) return;
   
               const min =
                   Number(element.min);
   
               const max =
                   Number(element.max);
   
               const step =
                   Number(element.step) || 1;
   
               const safe =
                   clamp(number, min, max);
   
               const aligned =
                   min + Math.round(
                       (safe - min) / step
                   ) * step;
   
               element.value =
                   String(clamp(aligned, min, max));
           }
   
           restoreRange(
               input.baseline,
               "hrRisk"
           );
   
           restoreRange(
               input.hr,
               "hrValue"
           );
   
           const horizon =
               params.get("hrHorizon");
   
           if (
               horizon !== null &&
               Array.from(input.horizon.options)
                   .some(option => option.value === horizon)
           ) {
               input.horizon.value =
                   horizon;
           }
   
           updateTimeLimit();
   
           restoreRange(
               input.time,
               "hrTime"
           );
   
           const cohort =
               params.get("hrCohort");
   
           if (
               cohort !== null &&
               Array.from(input.cohort.options)
                   .some(option => option.value === cohort)
           ) {
               input.cohort.value =
                   cohort;
           }
       }
   
   
       // ======================================
       // 16. SPOLEČNÁ AKTUALIZACE
       // ======================================
   
       function update() {
   
           const model =
               calculate();
   
           displayResults(model);
           displayFormulas(model);
           displayChartNotes(model);
           updateCharts(model);
           updateSurvivalLinks();
       }
   
   
       // ======================================
       // 17. ROZBALOVACÍ VYSVĚTLENÍ
       // ======================================
   
       function initializePrimer() {
   
           const toggle =
               byId("hrPrimerToggle");
   
           const content =
               byId("hrPrimerContent");
   
           const label =
               byId("hrPrimerToggleText");
   
           if (!toggle || !content || !label) {
               return;
           }
   
           toggle.addEventListener("click", () => {
   
               const shouldOpen =
                   content.hidden;
   
               content.hidden =
                   !shouldOpen;
   
               toggle.setAttribute(
                   "aria-expanded",
                   String(shouldOpen)
               );
   
               label.textContent =
                   shouldOpen
                       ? "Skrýt −"
                       : "Vysvětlit +";
           });
       }
   
   
       // ======================================
       // 18. KONTROLNÍ OTÁZKA
       // ======================================
   
       function initializeQuiz() {
   
           document.querySelectorAll(
               "[data-hr-answer]"
           ).forEach(button => {
   
               button.addEventListener("click", () => {
   
                   const answer =
                       button.dataset.hrAnswer;
   
                   out.hrQuizFeedback.hidden = false;
   
                   if (answer === "B") {
   
                       out.hrQuizFeedback.textContent =
                           "Správně! HR = 0,60 znamená " +
                           "o 40 % nižší hazard sledované " +
                           "události při proporcionálních " +
                           "hazardech. Samotné HR " +
                           "neurčuje kumulativní riziko " +
                           "na konci sledování.";
   
                   } else {
   
                       out.hrQuizFeedback.textContent =
                           "Zkuste to znovu. " +
                           "HR porovnává hazardy, " +
                           "nikoliv přímo kumulativní " +
                           "pravděpodobnosti nebo délku přežití.";
                   }
               });
           });
       }
   
   
       // ======================================
       // 19. RESET A OVLÁDÁNÍ
       // ======================================
   
       function initializeInputs() {
   
           input.baseline.addEventListener(
               "input",
               update
           );
   
           input.hr.addEventListener(
               "input",
               update
           );
   
           input.cohort.addEventListener(
               "change",
               update
           );
   
           input.time.addEventListener(
               "input",
               update
           );
   
           input.horizon.addEventListener(
               "change",
               () => {
   
                   updateTimeLimit();
                   update();
               }
           );
   
           input.reset.addEventListener(
               "click",
               () => {
   
                   input.baseline.value = "40";
                   input.hr.value = "0.70";
                   input.horizon.value = "5";
                   input.time.value = "3";
                   input.cohort.value = "1000";
   
                   updateTimeLimit();
                   update();
               }
           );
       }
   
   
       // ======================================
       // 20. SPUŠTĚNÍ
       // ======================================
   
       function initialize() {
   
           restoreFromURL();
   
           initializeInputs();
           initializePrimer();
           initializeQuiz();
   
           // Texty a výpočty fungují nezávisle
           // na dostupnosti knihovny Chart.js.
   
           update();
   
           try {
   
               createCharts();
               updateCharts(calculate());
   
           } catch (error) {
   
               console.error(
                   "HR: Chyba při vytváření grafů:",
                   error
               );
           }
   
           console.info(
               "HTA Probability Lab – HR 1.0 aktivní"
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
   