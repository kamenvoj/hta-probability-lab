
/* ==========================================
   HTA PROBABILITY LAB
   MODUL OR – EXPERIMENT
   SESTAVENÍ 1.0
   ========================================== */

   "use strict";

   (function () {
   
       const byId = id => document.getElementById(id);
   
       const input = {
           baseline: byId("orBaseline"),
           or: byId("orValue"),
           cohort: byId("orCohort"),
           reset: byId("orReset")
       };
   
       const ids = [
           "orBaselineValue",
           "orValueLabel",
           "orInterventionRisk",
           "orControlOdds",
           "orInterventionOdds",
           "orEquivalentRR",
           "orAbsoluteLabel",
           "orAbsoluteDifference",
           "orRelativeLabel",
           "orRelativeChange",
           "orNeededLabel",
           "orNeeded",
           "orDynamicInterpretation",
           "orEventsExplanation",
           "orFormulaControl",
           "orFormulaRatio",
           "orFormulaRisk",
           "orFormulaRR",
           "orQuizFeedback"
       ];
   
       const out = {};
   
       ids.forEach(id => {
           out[id] = byId(id);
       });
   
       if (
           Object.values(input).some(x => !x) ||
           Object.values(out).some(x => !x)
       ) {
           console.error(
               "OR: Chybí některý HTML prvek. " +
               "Zkontrolujte or-experiment.html."
           );
           return;
       }
   
       let riskChart = null;
       let comparisonChart = null;
   
       // ======================================
       // 1. FORMÁTOVÁNÍ
       // ======================================
   
       function fmt(number, digits = 2) {
           return number.toLocaleString("cs-CZ", {
               minimumFractionDigits: digits,
               maximumFractionDigits: digits
           });
       }
   
       function pct(p) {
           return fmt(p * 100) + " %";
       }
   
       function pp(p) {
           return fmt(p * 100) + " p. b.";
       }
   
       // ======================================
       // 2. MATEMATIKA
       // ======================================
   
       function riskFromOR(p0, orValue) {
   
           return (orValue * p0) /
               (1 - p0 + orValue * p0);
       }
   
       function calculate() {
   
           const p0 = Number(input.baseline.value) / 100;
           const orValue = Number(input.or.value);
           const cohort = Number(input.cohort.value);
   
           const odds0 = p0 / (1 - p0);
           const odds1 = odds0 * orValue;
   
           const p1 = riskFromOR(p0, orValue);
   
           const rr = p1 / p0;
   
           const delta = p1 - p0;
           const absDelta = Math.abs(delta);
   
           const state =
               orValue < 1 ? "benefit" :
               orValue > 1 ? "harm" :
               "equal";
   
           const relativeChange = Math.abs(rr - 1);
   
           const numberNeeded = state === "equal"
               ? null
               : Math.ceil(1 / absDelta - 1e-10);
   
           return {
               p0,
               p1,
               orValue,
               odds0,
               odds1,
               rr,
               delta,
               absDelta,
               state,
               relativeChange,
               numberNeeded,
               cohort,
               events0: cohort * p0,
               events1: cohort * p1
           };
       }
   
       // ======================================
       // 3. HLAVNÍ VÝSLEDKY
       // ======================================
   
       function displayResults(m) {
   
           out.orBaselineValue.textContent =
               fmt(m.p0 * 100, 0) + " %";
   
           out.orValueLabel.textContent =
               fmt(m.orValue);
   
           out.orInterventionRisk.textContent =
               pct(m.p1);
   
           out.orControlOdds.textContent =
               fmt(m.odds0, 3);
   
           out.orInterventionOdds.textContent =
               fmt(m.odds1, 3);
   
           out.orEquivalentRR.textContent =
               fmt(m.rr, 3);
   
           if (m.state === "benefit") {
   
               out.orAbsoluteLabel.textContent =
                   "ARR – absolutní snížení rizika";
   
               out.orAbsoluteDifference.textContent =
                   pp(m.absDelta);
   
               out.orRelativeLabel.textContent =
                   "Relativní snížení rizika";
   
               out.orRelativeChange.textContent =
                   pct(m.relativeChange);
   
               out.orNeededLabel.textContent =
                   "NNT – počet potřebných k léčbě";
   
               out.orNeeded.textContent =
                   fmt(m.numberNeeded, 0);
   
           } else if (m.state === "harm") {
   
               out.orAbsoluteLabel.textContent =
                   "ARI – absolutní zvýšení rizika";
   
               out.orAbsoluteDifference.textContent =
                   pp(m.absDelta);
   
               out.orRelativeLabel.textContent =
                   "Relativní zvýšení rizika";
   
               out.orRelativeChange.textContent =
                   pct(m.relativeChange);
   
               out.orNeededLabel.textContent =
                   "NNH – počet potřebných k poškození";
   
               out.orNeeded.textContent =
                   fmt(m.numberNeeded, 0);
   
           } else {
   
               out.orAbsoluteLabel.textContent =
                   "Absolutní rozdíl rizik";
   
               out.orAbsoluteDifference.textContent =
                   "0,00 p. b.";
   
               out.orRelativeLabel.textContent =
                   "Relativní změna rizika";
   
               out.orRelativeChange.textContent =
                   "0,00 %";
   
               out.orNeededLabel.textContent =
                   "NNT / NNH";
   
               out.orNeeded.textContent = "—";
           }
   
           displayInterpretation(m);
       }
   
       // ======================================
       // 4. DYNAMICKÁ INTERPRETACE
       // ======================================
   
       function displayInterpretation(m) {
   
           const oddsChange = Math.abs(m.orValue - 1) * 100;
           const riskChange = Math.abs(m.rr - 1) * 100;
   
           if (m.state === "equal") {
   
               out.orDynamicInterpretation.textContent =
                   "OR = 1. Šance i riziko sledované události " +
                   "jsou v obou skupinách stejné. " +
                   "Absolutní změna je nulová a NNT/NNH " +
                   "nemá konečnou hodnotu.";
   
               return;
           }
   
           const lower = m.state === "benefit";
   
           const oddsDirection = lower
               ? "nižší"
               : "vyšší";
   
           const riskDirection = lower
               ? "nižší"
               : "vyšší";
   
           out.orDynamicInterpretation.innerHTML =
               "<strong>OR = " +
               fmt(m.orValue) +
               ".</strong> Šance na nepříznivou událost je " +
               "při intervenci o <strong>" +
               fmt(oddsChange) +
               " % " +
               oddsDirection +
               "</strong> než v kontrole. " +
               "Odpovídající riziko je však o " +
               "<strong>" +
               fmt(riskChange) +
               " % " +
               riskDirection +
               "</strong>. " +
               "Při výchozím riziku " +
               fmt(m.p0 * 100, 0) +
               " % je výsledné riziko " +
               pct(m.p1) +
               ". Absolutní rozdíl činí " +
               pp(m.absDelta);
       }
   
       // ======================================
       // 5. DYNAMICKÉ VZORCE
       // ======================================
   
       function displayFormulas(m) {
   
           const denominator =
               1 - m.p0 + m.orValue * m.p0;
   
           out.orFormulaControl.textContent =
               "odds₀ = " +
               fmt(m.p0, 4) +
               " / " +
               fmt(1 - m.p0, 4) +
               " = " +
               fmt(m.odds0, 4);
   
           out.orFormulaRatio.textContent =
               "OR = " +
               fmt(m.odds1, 4) +
               " / " +
               fmt(m.odds0, 4) +
               " ≈ " +
               fmt(m.orValue, 2);
   
           out.orFormulaRisk.textContent =
               "p₁ = (" +
               fmt(m.orValue, 2) +
               " × " +
               fmt(m.p0, 4) +
               ") / (" +
               fmt(1 - m.p0, 4) +
               " + " +
               fmt(m.orValue, 2) +
               " × " +
               fmt(m.p0, 4) +
               ") = " +
               fmt(m.orValue * m.p0, 4) +
               " / " +
               fmt(denominator, 4) +
               " ≈ " +
               fmt(m.p1, 4);
   
           out.orFormulaRR.textContent =
               "RR = " +
               fmt(m.p1, 4) +
               " / " +
               fmt(m.p0, 4) +
               " ≈ " +
               fmt(m.rr, 3);
       }
   
       // ======================================
       // 6. POČTY UDÁLOSTÍ
       // ======================================
   
       function displayEvents(m) {
   
           let differenceText;
   
           const difference =
               Math.abs(m.events1 - m.events0);
   
           if (m.state === "benefit") {
   
               differenceText =
                   "Při intervenci očekáváme o " +
                   fmt(difference) +
                   " událostí méně.";
   
           } else if (m.state === "harm") {
   
               differenceText =
                   "Při intervenci očekáváme o " +
                   fmt(difference) +
                   " událostí více.";
   
           } else {
   
               differenceText =
                   "Počty očekávaných událostí jsou stejné.";
           }
   
           out.orEventsExplanation.textContent =
               "Kontrola: " +
               fmt(m.events0) +
               " očekávaných událostí. Intervence: " +
               fmt(m.events1) +
               ". " +
               differenceText +
               " Jde o očekávané, nikoli náhodně " +
               "simulované počty.";
       }
   
       // ======================================
       // 7. GRAFY
       // ======================================
   
       function createCharts() {
   
           const riskCanvas = byId("orRiskChart");
           const comparisonCanvas = byId("orComparisonChart");
   
           if (!riskCanvas || !comparisonCanvas) {
               console.warn("OR: Chybí plátno grafu.");
               return;
           }
   
           if (typeof Chart === "undefined") {
               console.warn(
                   "OR: Chart.js není dostupná. " +
                   "Výpočty a interpretace zůstávají funkční."
               );
   
               document.querySelectorAll(".or-chart-box")
                   .forEach(box => {
                       const message =
                           document.createElement("p");
                       message.className = "or-chart-note";
                       message.textContent =
                           "Graf není dostupný. " +
                           "Zkontrolujte připojení k internetu.";
                       box.replaceChildren(message);
                   });
   
               return;
           }
   
           riskChart = new Chart(riskCanvas, {
               type: "bar",
               data: {
                   labels: ["Kontrola", "Intervence"],
                   datasets: [{
                       data: [20, 33.3333],
                       backgroundColor: [
                           "#307A85",
                           "#D0A05B"
                       ],
                       borderRadius: 3,
                       maxBarThickness: 78
                   }]
               },
               options: {
                   responsive: true,
                   maintainAspectRatio: false,
                   animation: false,
                   plugins: {
                       legend: { display: false },
                       tooltip: {
                           callbacks: {
                               label: context =>
                                   fmt(context.parsed.y) + " %"
                           }
                       }
                   },
                   scales: {
                       x: {
                           grid: { display: false }
                       },
                       y: {
                           beginAtZero: true,
                           max: 100,
                           title: {
                               display: true,
                               text: "Riziko (%)"
                           },
                           ticks: {
                               callback: value => value + " %"
                           }
                       }
                   }
               }
           });
   
           comparisonChart = new Chart(comparisonCanvas, {
               type: "line",
               data: {
                   datasets: [
                       {
                           label: "Odds Ratio (OR)",
                           data: [],
                           parsing: false,
                           borderColor: "#D0A05B",
                           backgroundColor: "#D0A05B",
                           pointRadius: 0,
                           borderWidth: 3,
                           borderDash: [6, 4],
                           tension: 0
                       },
                       {
                           label: "Odpovídající RR",
                           data: [],
                           parsing: false,
                           borderColor: "#307A85",
                           backgroundColor: "#307A85",
                           pointRadius: 0,
                           borderWidth: 3,
                           tension: 0
                       },
                       {
                           label: "Aktuální nastavení",
                           data: [],
                           parsing: false,
                           showLine: false,
                           pointRadius: 6,
                           pointHoverRadius: 8,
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
                               boxWidth: 18,
                               font: { size: 11 }
                           }
                       },
                       tooltip: {
                           callbacks: {
                               title(items) {
                                   return "Výchozí riziko: " +
                                       fmt(items[0].parsed.x, 0) +
                                       " %";
                               },
                               label(context) {
                                   return context.dataset.label +
                                       ": " +
                                       fmt(context.parsed.y, 3);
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
                               callback: value => value + " %"
                           }
                       },
                       y: {
                           beginAtZero: true,
                           title: {
                               display: true,
                               text: "OR / RR"
                           }
                       }
                   }
               }
           });
       }
   
       // ======================================
       // 8. AKTUALIZACE GRAFŮ
       // ======================================
   
       function updateCharts(m) {
   
           if (riskChart) {
   
               riskChart.data.datasets[0].data = [
                   m.p0 * 100,
                   m.p1 * 100
               ];
   
               riskChart.update();
           }
   
           if (comparisonChart) {
   
               const curve = [];
               const orLine = [];
   
               // Výchozí riziko 1–95 %.
               // Pro každou hodnotu přepočítáme
               // stejné OR na odpovídající RR.
   
               for (let percent = 1; percent <= 95; percent++) {
   
                   const baseline = percent / 100;
   
                   const intervention =
                       riskFromOR(baseline, m.orValue);
   
                   const rr = intervention / baseline;
   
                   curve.push({
                       x: percent,
                       y: rr
                   });
   
                   orLine.push({
                       x: percent,
                       y: m.orValue
                   });
               }
   
               comparisonChart.data.datasets[0].data =
                   orLine;
   
               comparisonChart.data.datasets[1].data =
                   curve;
   
               comparisonChart.data.datasets[2].data = [{
                   x: m.p0 * 100,
                   y: m.rr
               }];
   
               comparisonChart.update();
           }
       }
   
       // ======================================
       // 9. AKTUALIZACE VŠEHO
       // ======================================
   
       function update() {
   
           const model = calculate();
   
           displayResults(model);
           displayFormulas(model);
           displayEvents(model);
           updateCharts(model);
       }
   
       // ======================================
       // 10. OVLÁDÁNÍ
       // ======================================
   
       input.baseline.addEventListener("input", update);
       input.or.addEventListener("input", update);
       input.cohort.addEventListener("change", update);
   
       input.reset.addEventListener("click", () => {
   
           input.baseline.value = "20";
           input.or.value = "2.00";
           input.cohort.value = "1000";
   
           update();
       });
   
       // ======================================
       // 11. KONTROLNÍ OTÁZKA
       // ======================================
   
       document.querySelectorAll("[data-or-answer]")
           .forEach(button => {
   
               button.addEventListener("click", () => {
   
                   const answer =
                       Number(button.dataset.orAnswer);
   
                   out.orQuizFeedback.hidden = false;
   
                   if (answer === 67) {
   
                       out.orQuizFeedback.textContent =
                           "Správně! Při riziku 50 % " +
                           "jsou výchozí šance 1. " +
                           "OR = 2 znamená šance 2, " +
                           "tedy pravděpodobnost " +
                           "2 / (1 + 2) = 66,7 %. " +
                           "Odpovídající RR je přibližně 1,33.";
   
                   } else {
   
                       out.orQuizFeedback.textContent =
                           "Zkuste to znovu. " +
                           "OR = 2 zdvojnásobuje šance, " +
                           "nikoliv pravděpodobnost. " +
                           "Nejdříve vypočítejte výchozí šance " +
                           "a poté je převeďte zpět na riziko.";
                   }
               });
           });
   
       // ======================================
       // 12. INICIALIZACE
       // ======================================
   
       // Výsledky mají fungovat i bez Chart.js.
       update();
   
       try {
           createCharts();
           updateCharts(calculate());
       } catch (error) {
           console.error(
               "OR: Problém při vytváření grafů:",
               error
           );
       }
   
       console.info(
           "HTA Probability Lab – OR Experiment 1.0 aktivní"
       );
   
   })();
   