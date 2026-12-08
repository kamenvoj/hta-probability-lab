
/* ==========================================
   HTA PROBABILITY LAB
   POROVNÁNÍ RR / OR / HR – SESTAVENÍ 1.0

   RR: p1 = RR * p0
   OR: p1 = OR*p0/(1-p0+OR*p0)
   HR: p1 = 1-(1-p0)^HR

   HR převod:
   proporcionální hazardy, bez konkurenčních
   událostí, společný časový horizont.

   Časový graf:
   exponenciální model s konstantním hazardem.
   ========================================== */

   "use strict";

   (function () {
   
       const byId = id => document.getElementById(id);
   
       const input = {
           baseline: byId("cmpBaseline"),
           effect: byId("cmpEffect"),
           reset: byId("cmpReset"),
           horizon: byId("cmpHorizon"),
           time: byId("cmpTime")
       };
   
       const ids = [
           "cmpBaselineValue",
           "cmpEffectValue",
           "cmpEffectMaxLabel",
           "cmpEffectLimitNote",
           "cmpMainExplanation",
           "cmpMainChartDescription",
           "cmpTableBaseline",
           "cmpTableRR",
           "cmpTableOR",
           "cmpTableHR",
           "cmpDiffRR",
           "cmpDiffOR",
           "cmpDiffHR",
           "cmpCurveExplanation",
           "cmpTimeValue",
           "cmpTimeHR",
           "cmpTimeRR",
           "cmpTimeDifference",
           "cmpTimeExplanation",
           "cmpInterpretRRTitle",
           "cmpInterpretORTitle",
           "cmpInterpretHRTitle",
           "cmpInterpretRR",
           "cmpInterpretOR",
           "cmpInterpretHR"
       ];
   
       const out = {};
       ids.forEach(id => out[id] = byId(id));
   
       if (
           Object.values(input).some(element => !element) ||
           Object.values(out).some(element => !element)
       ) {
           console.error(
               "Porovnání: Chybí některé HTML prvky."
           );
           return;
       }
   
       const COLORS = {
           control: "#8B9BA6",
           rr: "#307A85",
           or: "#D0A05B",
           hr: "#7465A3",
           marker: "#173452"
       };
   
       let view = "risk";
       let mainChart = null;
       let baselineChart = null;
       let timeChart = null;
   
   
       // ======================================
       // FORMÁTOVÁNÍ A MATEMATIKA
       // ======================================
   
       function fmt(value, digits = 2) {
           return value.toLocaleString("cs-CZ", {
               minimumFractionDigits: digits,
               maximumFractionDigits: digits
           });
       }
   
       function pct(value, digits = 1) {
           return fmt(value * 100, digits) + " %";
       }
   
       function signedPP(value) {
           if (Math.abs(value) < 1e-10) {
               return "0,0 p. b.";
           }
   
           const sign = value < 0 ? "−" : "+";
   
           return sign +
               fmt(Math.abs(value) * 100, 1) +
               " p. b.";
       }
   
       function clamp(value, min, max) {
           return Math.min(max, Math.max(min, value));
       }
   
       function probabilityFromOR(p0, OR) {
           return (OR * p0) / (1 - p0 + OR * p0);
       }
   
       function probabilityFromHR(p0, HR) {
           // Numericky stabilnější ekvivalent:
           // 1 - (1-p0)^HR
           return -Math.expm1(HR * Math.log1p(-p0));
       }
   
       function calculateAtBaseline(p0, effect) {
           const pRR = p0 * effect;
           const pOR = probabilityFromOR(p0, effect);
           const pHR = probabilityFromHR(p0, effect);
   
           return {
               p0,
               effect,
               pRR,
               pOR,
               pHR,
               dRR: pRR - p0,
               dOR: pOR - p0,
               dHR: pHR - p0
           };
       }
   
       // ======================================
       // OMEZENÍ HODNOTY RR
       // ======================================
   
       /*
          Je nutné dodržet:
          p0 * RR <= 1
   
          OR a HR toto omezení nepotřebují,
          jejich převody dávají platné riziko.
   
          Stejné číslo však používáme pro všechny
          tři ukazatele. Proto společný posuvník
          respektuje omezení pro RR.
       */
   
       function updateEffectLimit() {
   
           const p0 =
               Number(input.baseline.value) / 100;
   
           const min = 0.20;
           const globalMax = 2.00;
           const step = 0.05;
   
           const theoreticalMax =
               Math.min(globalMax, 1 / p0);
   
           const steps =
               Math.floor(
                   (theoreticalMax - min) / step + 1e-9
               );
   
           const safeMax =
               Math.round((min + steps * step) * 100) / 100;
   
           input.effect.max = String(safeMax);
   
           if (Number(input.effect.value) > safeMax) {
               input.effect.value = String(safeMax);
           }
   
           out.cmpEffectMaxLabel.textContent =
               fmt(safeMax);
   
           if (safeMax < globalMax) {
               out.cmpEffectLimitNote.textContent =
                   "Při tomto výchozím riziku je " +
                   "společná hodnota omezena na " +
                   fmt(safeMax) +
                   ", aby převod přes RR " +
                   "nepřekročil pravděpodobnost 100 %.";
           } else {
               out.cmpEffectLimitNote.textContent =
                   "Pevný rozsah 0,20–2,00. " +
                   "Pokud zvýšíte výchozí riziko, " +
                   "může se nejvyšší přípustná " +
                   "hodnota pro RR snížit.";
           }
       }
   
       function getModel() {
   
           const p0 =
               Number(input.baseline.value) / 100;
   
           const effect =
               Number(input.effect.value);
   
           return calculateAtBaseline(p0, effect);
       }
   
   
       // ======================================
       // HLAVNÍ VÝSLEDKY A TEXTY
       // ======================================
   
       function updateResults(m) {
   
           out.cmpBaselineValue.textContent =
               pct(m.p0, 0);
   
           out.cmpEffectValue.textContent =
               fmt(m.effect);
   
           out.cmpTableBaseline.textContent =
               pct(m.p0);
   
           out.cmpTableRR.textContent =
               pct(m.pRR);
   
           out.cmpTableOR.textContent =
               pct(m.pOR);
   
           out.cmpTableHR.textContent =
               pct(m.pHR);
   
           out.cmpDiffRR.textContent =
               signedPP(m.dRR);
   
           out.cmpDiffOR.textContent =
               signedPP(m.dOR);
   
           out.cmpDiffHR.textContent =
               signedPP(m.dHR);
   
           out.cmpMainExplanation.textContent =
               "Při výchozím riziku " +
               pct(m.p0, 0) +
               " a hodnotě relativního účinku " +
               fmt(m.effect) +
               " vychází riziko intervence " +
               pct(m.pRR) +
               " při RR, " +
               pct(m.pOR) +
               " při OR a " +
               pct(m.pHR) +
               " při HR. " +
               "Výchozí riziko je stejné, " +
               "ale matematická definice " +
               "každého ukazatele je jiná.";
   
           const maxDifference =
               Math.max(m.pRR, m.pOR, m.pHR) -
               Math.min(m.pRR, m.pOR, m.pHR);
   
           if (Math.abs(m.effect - 1) < 1e-10) {
               out.cmpCurveExplanation.textContent =
                   "Při hodnotě 1,00 se všechny tři " +
                   "převody shodují s výchozím rizikem. " +
                   "Žádný z ukazatelů nevyjadřuje změnu.";
           } else {
               out.cmpCurveExplanation.textContent =
                   "Při aktuálním výchozím riziku " +
                   pct(m.p0, 0) +
                   " činí rozdíl mezi nejvyšším " +
                   "a nejnižším vypočteným " +
                   "rizikem " +
                   fmt(maxDifference * 100, 1) +
                   " procentního bodu. " +
                   "Zkuste výchozí riziko zvýšit " +
                   "a sledujte, jak se křivky rozcházejí.";
           }
   
           updateInterpretation(m);
       }
   
   
       // ======================================
       // DYNAMICKÁ INTERPRETACE
       // ======================================
   
       function metricSentence(metric, effect) {
   
           const nouns = {
               RR: "riziko",
               OR: "šance",
               HR: "hazard"
           };
   
           const noun = nouns[metric];
           const adjective = metric === "OR" ? "šanci" : noun;
   
           if (Math.abs(effect - 1) < 1e-10) {
               return (
                   "Hodnota 1,00 znamená, že " +
                   noun +
                   " sledované události " +
                   ({ RR: "je v obou skupinách stejné.", OR: "je v obou skupinách stejná.", HR: "je v obou skupinách stejný." })[metric]
               );
           }
   
           if (effect < 1) {
               const change = (1 - effect) * 100;
   
               return (
                   "Intervence má o " +
                   fmt(change, 0) +
                   " % nižší " +
                   adjective +
                   " sledované události oproti kontrole."
               );
           }
   
           const increase = (effect - 1) * 100;
   
           return (
               "Intervence má o " +
               fmt(increase, 0) +
               " % vyšší " +
               adjective +
               " sledované události oproti kontrole."
           );
       }
   
       function updateInterpretation(m) {
   
           out.cmpInterpretRRTitle.textContent =
               "RR = " + fmt(m.effect);
   
           out.cmpInterpretORTitle.textContent =
               "OR = " + fmt(m.effect);
   
           out.cmpInterpretHRTitle.textContent =
               "HR = " + fmt(m.effect);
   
           out.cmpInterpretRR.textContent =
               metricSentence("RR", m.effect);
   
           out.cmpInterpretOR.textContent =
               metricSentence("OR", m.effect);
   
           out.cmpInterpretHR.textContent =
               metricSentence("HR", m.effect);
       }
   
   
       // ======================================
       // GRAFICKÝ PLUGIN: SVISLÝ MARKER
       // ======================================
   
       const markerPlugin = {
           id: "comparisonMarker",
   
           afterDatasetsDraw(chart) {
   
               const selected =
                   chart.$comparisonMarker;
   
               if (
                   selected === undefined ||
                   !chart.scales.x ||
                   !chart.chartArea
               ) {
                   return;
               }
   
               const x =
                   chart.scales.x.getPixelForValue(selected);
   
               const area = chart.chartArea;
               const ctx = chart.ctx;
   
               if (
                   x < area.left ||
                   x > area.right
               ) {
                   return;
               }
   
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
       // HLAVNÍ GRAF
       // ======================================
   
       function createMainChart() {
   
           const canvas = byId("cmpMainChart");
   
           return new Chart(canvas, {
               type: "bar",
   
               data: {
                   labels: ["Kontrola", "RR", "OR", "HR"],
                   datasets: [{
                       label: "Riziko (%)",
                       data: [],
                       backgroundColor: [
                           COLORS.control,
                           COLORS.rr,
                           COLORS.or,
                           COLORS.hr
                       ],
                       borderRadius: 4,
                       maxBarThickness: 44
                   }]
               },
   
               options: {
                   indexAxis: "y",
                   responsive: true,
                   maintainAspectRatio: false,
                   animation: false,
   
                   plugins: {
                       legend: { display: false },
                       tooltip: {
                           callbacks: {
                               label(context) {
                                   const value =
                                       context.parsed.x;
   
                                   if (view === "risk") {
                                       return (
                                           "Riziko: " +
                                           fmt(value, 2) +
                                           " %"
                                       );
                                   }
   
                                   return (
                                       "Změna: " +
                                       fmt(value, 2) +
                                       " p. b."
                                   );
                               }
                           }
                       }
                   },
   
                   scales: {
                       x: {
                           min: 0,
                           max: 100,
                           title: {
                               display: true,
                               text: "Kumulativní riziko (%)"
                           },
                           ticks: {
                               callback: value =>
                                   value + " %"
                           }
                       },
                       y: {
                           grid: { display: false }
                       }
                   }
               }
           });
       }
   
       function updateMainChart(m) {
   
           const riskData = [
               m.p0 * 100,
               m.pRR * 100,
               m.pOR * 100,
               m.pHR * 100
           ];
   
           const differenceData = [
               0,
               m.dRR * 100,
               m.dOR * 100,
               m.dHR * 100
           ];
   
           out.cmpMainChartDescription.textContent =
               view === "risk"
                   ? "Kumulativní riziko v kontrolní " +
                     "skupině a při třech způsobech " +
                     "vyjádření účinku."
                   : "Absolutní změna rizika vůči kontrole " +
                     "v procentních bodech. Záporné " +
                     "hodnoty znamenají snížení rizika.";
   
           if (!mainChart) return;
   
           mainChart.data.datasets[0].data =
               view === "risk"
                   ? riskData
                   : differenceData;
   
           mainChart.options.scales.x.title.text =
               view === "risk"
                   ? "Kumulativní riziko (%)"
                   : "Změna rizika (p. b.)";
   
           if (view === "risk") {
               mainChart.options.scales.x.min = 0;
               mainChart.options.scales.x.max = 100;
           } else {
               const maxAbs = Math.max(
                   5,
                   ...differenceData.map(v => Math.abs(v))
               );
   
               const limit =
                   Math.min(100, Math.ceil(maxAbs / 5) * 5);
   
               mainChart.options.scales.x.min = -limit;
               mainChart.options.scales.x.max = limit;
           }
   
           mainChart.update();
       }
   
   
       // ======================================
       // GRAF 2: ZÁVISLOST NA VÝCHOZÍM RIZIKU
       // ======================================
   
       function makeLine(label, color) {
   
           return {
               label,
               data: [],
               parsing: false,
               borderColor: color,
               backgroundColor: color,
               borderWidth: 3,
               pointRadius: 0,
               pointHoverRadius: 4,
               tension: 0,
               spanGaps: false
           };
       }
   
       function createBaselineChart() {
   
           const chart = new Chart(
               byId("cmpBaselineChart"),
               {
                   type: "line",
                   plugins: [markerPlugin],
   
                   data: {
                       datasets: [
                           makeLine("RR", COLORS.rr),
                           makeLine("OR", COLORS.or),
                           makeLine("HR", COLORS.hr)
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
   
                           const value =
                               chartInstance.scales.x
                                   .getValueForPixel(event.x);
   
                           input.baseline.value =
                               String(
                                   clamp(
                                       Math.round(value),
                                       5,
                                       90
                                   )
                               );
   
                           updateEffectLimit();
                           update();
                       },
   
                       plugins: {
                           legend: {
                               position: "bottom"
                           },
                           tooltip: {
                               callbacks: {
                                   title(items) {
                                       return (
                                           "Výchozí riziko: " +
                                           fmt(items[0].parsed.x, 0) +
                                           " %"
                                       );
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
                               min: 1,
                               max: 95,
                               title: {
                                   display: true,
                                   text: "Výchozí riziko (%)"
                               },
                               ticks: {
                                   callback: value =>
                                       value + " %"
                               }
                           },
                           y: {
                               min: 0,
                               max: 100,
                               title: {
                                   display: true,
                                   text: "Riziko intervence (%)"
                               },
                               ticks: {
                                   callback: value =>
                                       value + " %"
                               }
                           }
                       }
                   }
               }
           );
   
           return chart;
       }
   
       function updateBaselineChart(m) {
   
           if (!baselineChart) return;
   
           const rrData = [];
           const orData = [];
           const hrData = [];
   
           for (let percent = 1; percent <= 95; percent++) {
   
               const p = percent / 100;
               const pRR = p * m.effect;
   
               rrData.push({
                   x: percent,
                   y: pRR <= 1 + 1e-12
                       ? pRR * 100
                       : null
               });
   
               orData.push({
                   x: percent,
                   y: probabilityFromOR(p, m.effect) * 100
               });
   
               hrData.push({
                   x: percent,
                   y: probabilityFromHR(p, m.effect) * 100
               });
           }
   
           baselineChart.data.datasets[0].data =
               rrData;
   
           baselineChart.data.datasets[1].data =
               orData;
   
           baselineChart.data.datasets[2].data =
               hrData;
   
           baselineChart.$comparisonMarker =
               m.p0 * 100;
   
           baselineChart.update();
       }
   
   
       // ======================================
       // GRAF 3: HR A RR(t)
       // ======================================
   
       function timeModel(m) {
   
           const T = Number(input.horizon.value);
           const t = Number(input.time.value);
   
           const lambda0 =
               -Math.log1p(-m.p0) / T;
   
           const lambda1 =
               m.effect * lambda0;
   
           const p0t =
               -Math.expm1(-lambda0 * t);
   
           const p1t =
               -Math.expm1(-lambda1 * t);
   
           return {
               T,
               t,
               lambda0,
               lambda1,
               p0t,
               p1t,
               rr: p0t > 0
                   ? p1t / p0t
                   : null,
               difference: p1t - p0t
           };
       }
   
       function createTimeChart() {
   
           return new Chart(
               byId("cmpTimeChart"),
               {
                   type: "line",
                   plugins: [markerPlugin],
   
                   data: {
                       datasets: [
                           {
                               ...makeLine(
                                   "HR",
                                   COLORS.hr
                               ),
                               borderDash: [6, 4]
                           },
                           makeLine(
                               "RR(t)",
                               COLORS.rr
                           ),
                           {
                               label: "Vybraný čas",
                               data: [],
                               parsing: false,
                               showLine: false,
                               pointRadius: 6,
                               pointHoverRadius: 8,
                               pointBackgroundColor: COLORS.marker,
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
   
                           const value =
                               chartInstance.scales.x
                                   .getValueForPixel(event.x);
   
                           const min =
                               Number(input.time.min);
   
                           const max =
                               Number(input.time.max);
   
                           const selected =
                               clamp(
                                   Math.round(value * 10) / 10,
                                   min,
                                   max
                               );
   
                           input.time.value =
                               selected.toFixed(1);
   
                           update();
                       },
   
                       plugins: {
                           legend: {
                               position: "bottom",
                               labels: {
                                   filter(item) {
                                       return item.datasetIndex < 2;
                                   }
                               }
                           },
   
                           tooltip: {
                               callbacks: {
                                   title(items) {
                                       return (
                                           "Čas: " +
                                           fmt(items[0].parsed.x, 1) +
                                           " roku"
                                       );
                                   },
                                   label(context) {
                                       return (
                                           context.dataset.label +
                                           ": " +
                                           fmt(context.parsed.y, 3)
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
                               }
                           },
                           y: {
                               beginAtZero: true,
                               title: {
                                   display: true,
                                   text: "Hodnota HR / RR"
                               }
                           }
                       }
                   }
               }
           );
       }
   
       function updateTimeChart(m, tm) {
   
           if (!timeChart) return;
   
           const hrLine = [];
           const rrLine = [];
   
           for (let i = 1; i <= 100; i++) {
   
               const t = tm.T * i / 100;
   
               const risk0 =
                   -Math.expm1(-tm.lambda0 * t);
   
               const risk1 =
                   -Math.expm1(-tm.lambda1 * t);
   
               hrLine.push({
                   x: t,
                   y: m.effect
               });
   
               rrLine.push({
                   x: t,
                   y: risk1 / risk0
               });
           }
   
           // Propojení s limitou při t -> 0:
           // limit RR(t) = HR, ale RR(0)
           // není přímo definováno.
           hrLine.unshift({
               x: 0,
               y: m.effect
           });
   
           timeChart.data.datasets[0].data =
               hrLine;
   
           timeChart.data.datasets[1].data =
               rrLine;
   
           timeChart.data.datasets[2].data = [{
               x: tm.t,
               y: tm.rr
           }];
   
           timeChart.$comparisonMarker =
               tm.t;
   
           timeChart.options.scales.x.max =
               tm.T;
   
           timeChart.update();
       }
   
       function updateTimeResults(m, tm) {
   
           out.cmpTimeValue.textContent =
               fmt(tm.t, 1) + " roku";
   
           out.cmpTimeHR.textContent =
               fmt(m.effect, 3);
   
           out.cmpTimeRR.textContent =
               tm.rr === null
                   ? "—"
                   : fmt(tm.rr, 3);
   
           out.cmpTimeDifference.textContent =
               signedPP(tm.difference);
   
           out.cmpTimeExplanation.textContent =
               "Při konstantním HR = " +
               fmt(m.effect, 2) +
               " je ve vybraném čase " +
               fmt(tm.t, 1) +
               " roku kumulativní riziko v kontrole " +
               pct(tm.p0t) +
               " a při intervenci " +
               pct(tm.p1t) +
               ". Odpovídající RR(t) = " +
               (tm.rr === null ? "nedefinováno" : fmt(tm.rr, 3)) +
               ". Absolutní změna rizika je " +
               signedPP(tm.difference) +
               " Přestože HR zůstává konstantní, " +
               "RR kumulativních rizik se " +
               "může s časem měnit.";
       }
   
   
       // ======================================
       // HORIZONT A ČAS
       // ======================================
   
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
       // VYTVOŘENÍ GRAFŮ
       // ======================================
   
       function initializeCharts() {
   
           if (typeof Chart === "undefined") {
   
               console.warn(
                   "Porovnání: Chart.js není dostupná."
               );
   
               document.querySelectorAll(
                   ".cmp-chart-wrap"
               ).forEach(box => {
   
                   const note =
                       document.createElement("p");
   
                   note.className = "cmp-small";
   
                   note.textContent =
                       "Graf nelze zobrazit. " +
                       "Zkontrolujte připojení k internetu.";
   
                   box.replaceChildren(note);
               });
   
               return;
           }
   
           mainChart = createMainChart();
           baselineChart = createBaselineChart();
           timeChart = createTimeChart();
       }
   
   
       // ======================================
       // PŘEPÍNÁNÍ HLAVNÍHO GRAFU
       // ======================================
   
       function initializeViewButtons() {
   
           document.querySelectorAll(
               "[data-cmp-view]"
           ).forEach(button => {
   
               button.addEventListener("click", () => {
   
                   view =
                       button.dataset.cmpView;
   
                   document.querySelectorAll(
                       "[data-cmp-view]"
                   ).forEach(other => {
   
                       const active =
                           other.dataset.cmpView === view;
   
                       other.classList.toggle(
                           "active",
                           active
                       );
   
                       other.setAttribute(
                           "aria-pressed",
                           active ? "true" : "false"
                       );
                   });
   
                   update();
               });
           });
       }
   
   
       // ======================================
       // KONTROLNÍ OTÁZKY
       // ======================================
   
       function initializeQuiz() {
   
           const correct = {
               q1: "b",
               q2: "b"
           };
   
           const feedback = {
               q1: byId("cmpFeedbackQ1"),
               q2: byId("cmpFeedbackQ2")
           };
   
           document.querySelectorAll(
               "[data-cmp-question]"
           ).forEach(button => {
   
               button.addEventListener("click", () => {
   
                   const question =
                       button.dataset.cmpQuestion;
   
                   const answer =
                       button.dataset.cmpAnswer;
   
                   const target =
                       feedback[question];
   
                   if (!target) return;
   
                   target.hidden = false;
   
                   if (answer === correct[question]) {
   
                       target.textContent =
                           question === "q1"
                           ? "Správně. OR = 0,60 znamená " +
                             "o 40 % nižší šanci sledované " +
                             "události. Odpovídající změna " +
                             "rizika závisí na výchozím riziku."
                           : "Správně. HR může být konstantní, " +
                             "zatímco poměr kumulativních " +
                             "rizik RR(t) se mění v čase.";
   
                   } else {
   
                       target.textContent =
                           question === "q1"
                           ? "Zkuste to znovu. OR porovnává " +
                             "šance, nikoliv přímo rizika " +
                             "nebo hazardy."
                           : "Zkuste to znovu. HR a RR " +
                             "popisují jiné veličiny. " +
                             "Kumulativní riziko závisí " +
                             "na průběhu hazardu a čase.";
                   }
               });
           });
       }
   
   
       // ======================================
       // AKTUALIZACE
       // ======================================
   
       function update() {
   
           const m = getModel();
           const tm = timeModel(m);
   
           updateResults(m);
           updateMainChart(m);
           updateBaselineChart(m);
           updateTimeChart(m, tm);
           updateTimeResults(m, tm);
       }
   
   
       // ======================================
       // OVLÁDÁNÍ
       // ======================================
   
       function initializeInputs() {
   
           input.baseline.addEventListener(
               "input",
               () => {
                   updateEffectLimit();
                   update();
               }
           );
   
           input.effect.addEventListener(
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
   
           input.time.addEventListener(
               "input",
               update
           );
   
           input.reset.addEventListener(
               "click",
               () => {
   
                   input.baseline.value = "40";
                   input.effect.value = "0.70";
                   input.horizon.value = "5";
                   input.time.value = "3";
   
                   view = "risk";
   
                   document.querySelectorAll(
                       "[data-cmp-view]"
                   ).forEach(button => {
   
                       const active =
                           button.dataset.cmpView === view;
   
                       button.classList.toggle(
                           "active",
                           active
                       );
   
                       button.setAttribute(
                           "aria-pressed",
                           String(active)
                       );
                   });
   
                   updateEffectLimit();
                   updateTimeLimit();
                   update();
               }
           );
       }
   
   
       // ======================================
       // SPUŠTĚNÍ
       // ======================================
   
       function initialize() {
   
           updateEffectLimit();
           updateTimeLimit();
   
           initializeInputs();
           initializeViewButtons();
           initializeQuiz();
   
           // Texty a výpočty nejprve.
           update();
   
           // Grafy mohou selhat nezávisle.
           try {
               initializeCharts();
               update();
           } catch (error) {
               console.error(
                   "Porovnání: Chyba při vytváření grafů.",
                   error
               );
           }
   
           console.info(
               "HTA Probability Lab – Porovnání 1.0 aktivní"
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
   