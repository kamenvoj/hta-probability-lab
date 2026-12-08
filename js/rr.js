
/* ==========================================
   HTA PROBABILITY LAB
   MODUL 02.1 – RELATIVNÍ RIZIKO
   VERZE 1.6

   Změny:
   - Pevné měřítko posuvníku RR
   - Nápovědy pouze na kliknutí
   - Zachované výpočty a grafy
   ========================================== */

   "use strict";

   (function () {
   
       // ======================================
       // 1. HTML PRVKY
       // ======================================
   
       const byId = id => document.getElementById(id);
   
       const input = {
           p0: byId("baselineRisk"),
           rr: byId("relativeRisk"),
           n: byId("cohortSize")
       };
   
       const outputIds = [
           "baselineRiskValue",
           "relativeRiskValue",
           "rrMaximumLabel",
           "rrLimitNote",
           "interventionRisk",
           "absoluteMetricLabel",
           "absoluteEffect",
           "relativeMetricLabel",
           "relativeEffect",
           "numberNeededLabel",
           "numberNeeded",
           "numberNeededExplanation",
           "rrDynamicInterpretation",
           "rrFormulaExample",
           "absoluteFormulaHeading",
           "absoluteFormula",
           "absoluteFormulaDescription",
           "absoluteFormulaExample",
           "relativeFormulaHeading",
           "relativeFormula",
           "relativeFormulaExample",
           "numberNeededFormulaHeading",
           "numberNeededFormula",
           "numberNeededFormulaDescription",
           "numberNeededFormulaExample",
           "dynamicNumberNeededExplanation",
           "eventsExplanation"
       ];
   
       const out = {};
   
       outputIds.forEach(id => {
           out[id] = byId(id);
       });
   
       let riskChart = null;
       let eventsChart = null;
   
   
       // ======================================
       // 2. FORMÁTOVÁNÍ
       // ======================================
   
       function decimal(value, digits = 2) {
           return value.toLocaleString("cs-CZ", {
               minimumFractionDigits: digits,
               maximumFractionDigits: digits
           });
       }
   
       function percent(value) {
           return decimal(value * 100) + " %";
       }
   
       function points(value) {
           return decimal(value * 100) + " p. b.";
       }
   
   
       // ======================================
       // 3. MATEMATICKÝ MODEL
       // ======================================
   
       function calculate() {
   
           const p0 = Number(input.p0.value) / 100;
   
           // Pevné měřítko posuvníku.
           // Maximální poloha se NIKDY nemění.
   
           input.rr.min = "0.10";
           input.rr.max = "3.00";
           input.rr.step = "0.05";
   
           // Matematicky přípustné maximum:
           //
           // p1 = p0 * RR <= 1
           //
           // RR <= 1 / p0
           //
           // Hodnotu přizpůsobíme kroku 0,05.
   
           const mathematicalMax = Math.min(3, 1 / p0);
   
           const allowedMax = Math.floor(
               (mathematicalMax + 1e-12) * 20
           ) / 20;
   
           // Hodnotu RR upravíme POUZE tehdy,
           // když by vzniklo riziko nad 100 %.
   
           if (Number(input.rr.value) > allowedMax) {
               input.rr.value = allowedMax.toFixed(2);
           }
   
           const rr = Number(input.rr.value);
           const n = Number(input.n.value);
   
           const p1 = p0 * rr;
           const delta = p0 - p1;
           const absDelta = Math.abs(delta);
   
           const status =
               rr < 1 ? "benefit" :
               rr > 1 ? "harm" :
               "equal";
   
           const numberNeeded =
               status === "equal"
                   ? null
                   : Math.ceil(1 / absDelta - 1e-10);
   
           return {
               p0,
               p1,
               rr,
               n,
               delta,
               absDelta,
               allowedMax,
               status,
               numberNeeded,
               e0: n * p0,
               e1: n * p1
           };
       }
   
   
       // ======================================
       // 4. VÝSLEDKY A INTERPRETACE
       // ======================================
   
       function display(m) {
   
           out.baselineRiskValue.textContent =
               decimal(m.p0 * 100, 0) + " %";
   
           out.relativeRiskValue.textContent =
               decimal(m.rr);
   
           // Krajní hodnoty posuvníku zůstávají
           // stále 0,10 a 3,00.
   
           out.rrMaximumLabel.textContent = "3,00";
   
           if (m.allowedMax < 3) {
   
               out.rrLimitNote.textContent =
                   "Při současném výchozím riziku je " +
                   "nejvyšší přípustné RR " +
                   decimal(m.allowedMax) +
                   ". Měřítko posuvníku zůstává stejné. " +
                   "Vyšší hodnoty by vedly k riziku nad 100 %.";
   
           } else {
   
               out.rrLimitNote.textContent =
                   "Vyzkoušejte RR pod 1, rovno 1 " +
                   "a nad 1. Sledujte, co se mění.";
           }
   
           out.interventionRisk.textContent =
               percent(m.p1);
   
           out.rrFormulaExample.textContent =
               "RR = " +
               decimal(m.p1, 4) +
               " / " +
               decimal(m.p0, 4) +
               " = " +
               decimal(m.rr);
   
   
           // ----------------------------------
           // RR = 1
           // ----------------------------------
   
           if (m.status === "equal") {
   
               out.absoluteMetricLabel.textContent =
                   "Absolutní rozdíl rizik";
   
               out.absoluteEffect.textContent =
                   "0,00 p. b.";
   
               out.relativeMetricLabel.textContent =
                   "Relativní změna rizika";
   
               out.relativeEffect.textContent =
                   "0,00 %";
   
               out.numberNeededLabel.textContent =
                   "NNT / NNH";
   
               out.numberNeeded.textContent = "—";
   
               out.numberNeededExplanation.textContent =
                   "Riziko je v obou skupinách stejné. " +
                   "NNT ani NNH nemá konečnou hodnotu.";
   
               out.rrDynamicInterpretation.innerHTML =
                   "<strong>RR = 1.</strong> " +
                   "Obě skupiny mají stejnou " +
                   "pravděpodobnost sledované události. " +
                   "Absolutní i relativní změna je nulová.";
   
               out.absoluteFormulaHeading.textContent =
                   "Absolutní rozdíl rizik";
   
               out.absoluteFormula.textContent =
                   "p₀ − p₁ = 0";
   
               out.absoluteFormulaDescription.textContent =
                   "Rizika jsou v obou skupinách stejná.";
   
               out.absoluteFormulaExample.textContent =
                   "Rozdíl = 0,00 p. b.";
   
               out.relativeFormulaHeading.textContent =
                   "Relativní změna rizika";
   
               out.relativeFormula.textContent =
                   "1 − RR = 0";
   
               out.relativeFormulaExample.textContent =
                   "1 − 1,00 = 0,00 %";
   
               out.numberNeededFormulaHeading.textContent =
                   "NNT / NNH";
   
               out.numberNeededFormula.textContent =
                   "1 / 0 – není definováno";
   
               out.numberNeededFormulaDescription.textContent =
                   "Při nulovém absolutním rozdílu " +
                   "neexistuje konečné NNT ani NNH.";
   
               out.numberNeededFormulaExample.textContent =
                   "NNT / NNH = —";
   
               out.dynamicNumberNeededExplanation.textContent =
                   "Intervence v tomto modelu nemění " +
                   "pravděpodobnost ani očekávaný počet událostí.";
   
           } else {
   
               // --------------------------------
               // RR < 1 NEBO RR > 1
               // --------------------------------
   
               const benefit = m.status === "benefit";
   
               const absName = benefit ? "ARR" : "ARI";
               const relName = benefit ? "RRR" : "RRI";
               const needName = benefit ? "NNT" : "NNH";
   
               const absTitle = benefit
                   ? "absolutní snížení rizika"
                   : "absolutní zvýšení rizika";
   
               const relTitle = benefit
                   ? "relativní snížení rizika"
                   : "relativní zvýšení rizika";
   
               const relativeChange = benefit
                   ? 1 - m.rr
                   : m.rr - 1;
   
               // Absolutní změna
   
               out.absoluteMetricLabel.textContent =
                   absName + " – " + absTitle;
   
               out.absoluteEffect.textContent =
                   points(m.absDelta);
   
               // Relativní změna
   
               out.relativeMetricLabel.textContent =
                   relName + " – " + relTitle;
   
               out.relativeEffect.textContent =
                   percent(relativeChange);
   
               // NNT / NNH
   
               out.numberNeededLabel.textContent = benefit
                   ? "NNT – počet potřebných k léčbě"
                   : "NNH – počet potřebných k poškození";
   
               out.numberNeeded.textContent =
                   decimal(m.numberNeeded, 0);
   
               if (benefit) {
   
                   out.numberNeededExplanation.textContent =
                       "Při léčbě přibližně " +
                       decimal(m.numberNeeded, 0) +
                       " osob místo kontrolní strategie " +
                       "očekáváme prevenci jedné další " +
                       "nepříznivé události.";
   
               } else {
   
                   out.numberNeededExplanation.textContent =
                       "Při vystavení přibližně " +
                       decimal(m.numberNeeded, 0) +
                       " osob intervenci místo kontroly " +
                       "očekáváme jednu dodatečnou " +
                       "nepříznivou událost.";
               }
   
               // Dynamická interpretace
   
               out.rrDynamicInterpretation.innerHTML =
                   "<strong>RR je " +
                   (benefit ? "menší" : "větší") +
                   " než 1.</strong> " +
                   "Riziko nepříznivé události je " +
                   (benefit ? "relativně nižší" : "relativně vyšší") +
                   " o " +
                   percent(relativeChange) +
                   " a absolutně " +
                   (benefit ? "nižší" : "vyšší") +
                   " o " +
                   points(m.absDelta) +
                   " Změňte výchozí riziko " +
                   "a sledujte absolutní rozdíl.";
   
               // Absolutní změna – vzorce
   
               out.absoluteFormulaHeading.textContent =
                   absName + " – " + absTitle;
   
               out.absoluteFormula.textContent = benefit
                   ? "ARR = p₀ − p₁"
                   : "ARI = p₁ − p₀";
   
               out.absoluteFormulaDescription.textContent =
                   "Absolutní rozdíl pravděpodobností, " +
                   "vyjádřený v procentních bodech.";
   
               out.absoluteFormulaExample.textContent =
                   absName + " = " +
                   decimal(benefit ? m.p0 : m.p1, 4) +
                   " − " +
                   decimal(benefit ? m.p1 : m.p0, 4) +
                   " = " +
                   points(m.absDelta);
   
               // Relativní změna – vzorce
   
               out.relativeFormulaHeading.textContent =
                   relName + " – " + relTitle;
   
               out.relativeFormula.textContent = benefit
                   ? "RRR = 1 − RR"
                   : "RRI = RR − 1";
   
               out.relativeFormulaExample.textContent =
                   relName + " = " +
                   (benefit
                       ? "1 − " + decimal(m.rr)
                       : decimal(m.rr) + " − 1") +
                   " = " +
                   percent(relativeChange);
   
               // NNT / NNH – vzorce
   
               out.numberNeededFormulaHeading.textContent =
                   benefit
                       ? "Number Needed to Treat (NNT)"
                       : "Number Needed to Harm (NNH)";
   
               out.numberNeededFormula.textContent =
                   needName + " = 1 / " + absName;
   
               out.numberNeededFormulaDescription.textContent =
                   benefit
                       ? "Počet osob potřebných k prevenci " +
                         "jedné další nepříznivé události."
                       : "Počet osob, na který připadá " +
                         "jedna dodatečná nepříznivá událost.";
   
               out.numberNeededFormulaExample.textContent =
                   needName + " = 1 / " +
                   decimal(m.absDelta, 4) +
                   " → " +
                   decimal(m.numberNeeded, 0) +
                   " osob (zaokrouhleno nahoru)";
   
               // Další interpretační text
   
               if (benefit) {
   
                   out.dynamicNumberNeededExplanation.textContent =
                       "NNT = " +
                       decimal(m.numberNeeded, 0) +
                       " znamená, že při použití intervence " +
                       "namísto kontrolní strategie u přibližně " +
                       decimal(m.numberNeeded, 0) +
                       " osob očekáváme prevenci jedné další " +
                       "nepříznivé události během sledovaného období.";
   
               } else {
   
                   out.dynamicNumberNeededExplanation.textContent =
                       "NNH = " +
                       decimal(m.numberNeeded, 0) +
                       " znamená, že při intervenci u přibližně " +
                       decimal(m.numberNeeded, 0) +
                       " osob místo kontroly očekáváme jednu " +
                       "dodatečnou nepříznivou událost.";
               }
           }
   
           // Očekávané počty událostí
   
           const difference = Math.abs(m.e0 - m.e1);
   
           let differenceText;
   
           if (m.status === "benefit") {
               differenceText =
                   "Při intervenci očekáváme o " +
                   decimal(difference) +
                   " událostí méně.";
           } else if (m.status === "harm") {
               differenceText =
                   "Při intervenci očekáváme o " +
                   decimal(difference) +
                   " událostí více.";
           } else {
               differenceText =
                   "Očekávané počty událostí jsou stejné.";
           }
   
           out.eventsExplanation.textContent =
               "Kontrola: " +
               decimal(m.e0) +
               " očekávaných událostí. Intervence: " +
               decimal(m.e1) +
               ". " +
               differenceText +
               " Jde o modelové očekávané hodnoty.";
       }
   
   
       // ======================================
       // 5. GRAFY
       // ======================================
   
       function makeCharts() {
   
           const canvasRisk = byId("riskChart");
           const canvasEvents = byId("eventsChart");
   
           if (!canvasRisk || !canvasEvents) {
               console.warn("RR: Chybí HTML prvek grafu.");
               return;
           }
   
           if (typeof Chart === "undefined") {
   
               console.warn("RR: Chart.js není dostupná.");
   
               document.querySelectorAll(".rr-chart-box")
                   .forEach(box => {
   
                       box.textContent =
                           "Graf není dostupný. " +
                           "Zkontrolujte připojení k internetu.";
                   });
   
               return;
           }
   
           const colors = [
               "#307A85",
               "#D0A05B"
           ];
   
           function chartOptions(yMaximum, yTitle, integer) {
   
               return {
                   responsive: true,
                   maintainAspectRatio: false,
                   animation: false,
   
                   plugins: {
                       legend: {
                           display: false
                       },
   
                       tooltip: {
                           callbacks: {
                               label(context) {
   
                                   return decimal(context.parsed.y) +
                                       (integer ? " událostí" : " %");
                               }
                           }
                       }
                   },
   
                   scales: {
                       x: {
                           grid: {
                               display: false
                           }
                       },
   
                       y: {
                           beginAtZero: true,
   
                           ...(yMaximum !== null
                               ? { max: yMaximum }
                               : {}),
   
                           title: {
                               display: true,
                               text: yTitle
                           },
   
                           ticks: integer
                               ? { precision: 0 }
                               : {
                                   callback: value => value + " %"
                               },
   
                           grid: {
                               color: "rgba(23,52,82,0.08)"
                           }
                       }
                   }
               };
           }
   
   
           // Graf absolutních rizik
   
           riskChart = new Chart(canvasRisk, {
   
               type: "bar",
   
               data: {
                   labels: ["Kontrola", "Intervence"],
   
                   datasets: [{
                       data: [20, 10],
                       backgroundColor: colors,
                       borderRadius: 3,
                       maxBarThickness: 72
                   }]
               },
   
               options: chartOptions(
                   100,
                   "Riziko (%)",
                   false
               )
           });
   
   
           // Graf očekávaných událostí
   
           eventsChart = new Chart(canvasEvents, {
   
               type: "bar",
   
               data: {
                   labels: ["Kontrola", "Intervence"],
   
                   datasets: [{
                       data: [200, 100],
                       backgroundColor: colors,
                       borderRadius: 3,
                       maxBarThickness: 72
                   }]
               },
   
               options: chartOptions(
                   null,
                   "Očekávaný počet událostí",
                   true
               )
           });
       }
   
   
       // ======================================
       // 6. AKTUALIZACE GRAFŮ
       // ======================================
   
       function updateCharts(m) {
   
           if (riskChart) {
   
               riskChart.data.datasets[0].data = [
                   m.p0 * 100,
                   m.p1 * 100
               ];
   
               riskChart.update();
           }
   
           if (eventsChart) {
   
               eventsChart.data.datasets[0].data = [
                   m.e0,
                   m.e1
               ];
   
               eventsChart.update();
           }
       }
   
   
       // ======================================
       // 7. SPOLEČNÁ AKTUALIZACE
       // ======================================
   
       function update() {
   
           const model = calculate();
   
           display(model);
           updateCharts(model);
       }
   
   
       // ======================================
       // 8. NÁPOVĚDY – POUZE KLIKNUTÍ
       // ======================================
   
       
function initializeHelp() {

    const helpItems = [
        ...document.querySelectorAll(".rr-help")
    ];

    helpItems.forEach(help => {

        const trigger = help.querySelector("summary");

        if (!trigger) return;

        trigger.addEventListener("click", event => {

            // Zabráníme automatickému přepínání
            // HTML <details>, aby nedocházelo
            // ke konfliktu s naším ovládáním.
            event.preventDefault();

            const wasOpen = help.open;

            // Nejdříve zavřeme všechny nápovědy.
            helpItems.forEach(item => {
                item.open = false;
            });

            // Otevřeme pouze vybranou nápovědu,
            // pokud nebyla již otevřená.
            help.open = !wasOpen;
        });
    });

    // Kliknutí mimo nápovědu ji zavře.

    document.addEventListener("click", event => {

        if (!event.target.closest(".rr-help")) {

            helpItems.forEach(help => {
                help.open = false;
            });
        }
    });

    // Klávesa Escape zavře všechny nápovědy.

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            helpItems.forEach(help => {
                help.open = false;
            });
        }
    });
}

   
   
       // ======================================
       // 9. INICIALIZACE
       // ======================================
   
       function initialize() {
   
           const missing =
               !input.p0 ||
               !input.rr ||
               !input.n ||
               !byId("resetRR") ||
               Object.values(out).some(element => !element);
   
           if (missing) {
   
               console.error(
                   "RR 1.6: Chybí některé HTML prvky. " +
                   "Ověřte shodu rr.html a rr.js."
               );
   
               return;
           }
   
           // Posuvník má stálé měřítko.
   
           input.rr.min = "0.10";
           input.rr.max = "3.00";
           input.rr.step = "0.05";
   
           // Vstupy
   
           input.p0.addEventListener("input", update);
           input.rr.addEventListener("input", update);
           input.n.addEventListener("change", update);
   
           // Reset
   
           byId("resetRR").addEventListener("click", () => {
   
               input.p0.value = "20";
               input.rr.value = "0.50";
               input.n.value = "1000";
   
               update();
           });
   
           // Nápovědy
   
           initializeHelp();
   
           // První výpočet
   
           update();
   
           // Grafy jsou odděleny od výpočtů.
   
           try {
   
               makeCharts();
               updateCharts(calculate());
   
           } catch (error) {
   
               console.error(
                   "RR: Chyba při vytváření grafů:",
                   error
               );
           }
   
           console.info(
               "HTA Probability Lab – RR 1.6 aktivní"
           );
       }
   
   
       // ======================================
       // 10. SPUŠTĚNÍ
       // ======================================
   
       if (document.readyState === "loading") {
   
           document.addEventListener(
               "DOMContentLoaded",
               initialize
           );
   
       } else {
   
           initialize();
       }
   
   })();
   