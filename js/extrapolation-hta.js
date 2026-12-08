
/* ==========================================
   HTA PROBABILITY LAB
   EXTRAPOLACE V HTA – VERZE 1.0

   Vyžaduje extrapolation.js.

   Pozorovaná část:
   KM od 0 do 3 let.

   Extrapolovaná část:
   parametrické přežití od 3 let.

   Celková plocha = KM plocha +
                    extrapolovaná plocha.
   ========================================== */

   "use strict";

   (() => {
   
     const $ = id =>
       document.getElementById(id);
   
     const M =
       window.HTAExtrapolation;
   
     if (!M) {
   
       console.error(
         "Chybí společný soubor extrapolation.js."
       );
   
       return;
     }
   
     if (!$("htaMainChart")) return;
   
     const {
       STUDY_END,
       S_END,
       MODELS,
       MODEL_NAMES,
       COLORS,
       fmt,
       pct,
       survival,
       kmSurvival,
       kmPoints,
       observedArea,
       projectedArea,
       hybridRMST
     } = M;
   
     let horizon = 20;
     let readTime = 10;
   
     let highlight = "all";
     let areaModel = "exponential";
   
     let mainChart = null;
     let areaChart = null;
   
   
     // ======================================
     // 1. SPOLEČNÁ VÝPOČETNÍ FUNKCE
     // ======================================
   
     function hybridSurvival(t, name) {
   
       return t <= STUDY_END
         ? kmSurvival(t)
         : survival(t, name);
     }
   
   
     // ======================================
     // 2. PARAMETRICKÉ BODY ZA STUDIÍ
     // ======================================
   
     function projectedPoints(name, maxTime) {
   
       const result = [];
   
       const count =
         Math.max(120, Math.round(maxTime * 20));
   
       for (let i = 0; i <= count; i++) {
   
         const t =
           STUDY_END +
           (maxTime - STUDY_END) * i / count;
   
         result.push({
           x: t,
           y: survival(t, name) * 100
         });
       }
   
       return result;
     }
   
   
     // ======================================
     // 3. PLUGIN HRANICE POZOROVÁNÍ
     // ======================================
   
     const boundaryPlugin = {
   
       id: "htaBoundary",
   
       afterDatasetsDraw(chart) {
   
         const area = chart.chartArea;
   
         if (!area || !chart.scales.x) return;
   
         const x =
           chart.scales.x.getPixelForValue(STUDY_END);
   
         if (
           x < area.left ||
           x > area.right
         ) return;
   
         const ctx = chart.ctx;
   
         ctx.save();
   
         ctx.strokeStyle =
           "rgba(23,52,82,.65)";
   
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
     // 4. SPOLEČNÉ GRAFICKÉ NASTAVENÍ
     // ======================================
   
     function lineDataset(label, color) {
   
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
   
     function options() {
   
       return {
   
         responsive: true,
         maintainAspectRatio: false,
         animation: false,
   
         interaction: {
           mode: "nearest",
           intersect: false
         },
   
         plugins: {
   
           legend: {
             position: "bottom"
           },
   
           tooltip: {
   
             callbacks: {
   
               title(items) {
   
                 return items.length
                   ? "Čas: " +
                     fmt(items[0].parsed.x, 1) +
                     " roku"
                   : "";
               },
   
               label(item) {
   
                 return (
                   item.dataset.label +
                   ": " +
                   fmt(item.parsed.y, 2) +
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
             max: horizon,
   
             title: {
               display: true,
               text: "Čas (roky)"
             }
           },
   
           y: {
             min: 0,
             max: 100,
   
             title: {
               display: true,
               text: "Přežití bez události (%)"
             },
   
             ticks: {
               callback: value => value + " %"
             }
           }
         }
       };
     }
   
   
     // ======================================
     // 5. GRAF EXTRAPOLACÍ
     // ======================================
   
     function createMainChart() {
   
       return new Chart(
         $("htaMainChart"),
         {
   
           type: "line",
   
           plugins: [
             boundaryPlugin
           ],
   
           data: {
             datasets: [
               lineDataset(
                 "Pozorovaná KM",
                 COLORS.km
               ),
               ...MODELS.map(name => lineDataset(MODEL_NAMES[name], COLORS[name]))
             ]
           },
   
           options: {
   
             ...options(),
   
             onClick(event, items, chart) {
   
               const area =
                 chart.chartArea;
   
               if (
                 !area ||
                 event.x < area.left ||
                 event.x > area.right ||
                 event.y < area.top ||
                 event.y > area.bottom
               ) return;
   
               const time =
                 chart.scales.x
                   .getValueForPixel(event.x);
   
               readTime =
                 Math.max(
                   0,
                   Math.min(
                     horizon,
                     Math.round(time * 2) / 2
                   )
                 );
   
               $("htaTime").value = readTime;
   
               update();
             }
           }
         }
       );
     }
   
   
     // ======================================
     // 6. GRAF PLOCHY POD KŘIVKOU
     // ======================================
   
     function observedFilledPoints() {
   
       const steps = kmPoints();
   
       return steps.map(point => ({
         x: point.x,
         y: point.y
       }));
     }
   
     function createAreaChart() {
   
       return new Chart(
         $("htaAreaChart"),
         {
   
           type: "line",
   
           plugins: [
             boundaryPlugin
           ],
   
           data: {
             datasets: [
   
               {
                 ...lineDataset(
                   "Pozorovaná plocha",
                   COLORS.exponential
                 ),
   
                 backgroundColor:
                   "rgba(48,122,133,.22)",
   
                 fill: "origin"
               },
   
               {
                 ...lineDataset(
                   "Extrapolovaná plocha",
                   COLORS.weibull
                 ),
   
                 backgroundColor:
                   "rgba(208,160,91,.22)",
   
                 fill: "origin"
               }
             ]
           },
   
           options: options()
         }
       );
     }
   
   
     // ======================================
     // 7. AKTUALIZACE HLAVNÍHO GRAFU
     // ======================================
   
     function updateMainChart() {
   
       if (!mainChart) return;
   
       const sets =
         mainChart.data.datasets;
   
       sets[0].data =
         kmPoints();
   
       MODELS.forEach((name, index) => {
   
         const selected =
           highlight === "all" ||
           highlight === name;
   
         sets[index + 1].data =
           projectedPoints(name, horizon);
   
         sets[index + 1].borderWidth =
           selected ? 3 : 1;
   
         sets[index + 1].borderColor =
           selected
             ? COLORS[name]
             : "rgba(150,160,168,.25)";
       });
   
       mainChart.options.scales.x.max =
         horizon;
   
       mainChart.update();
     }
   
   
     // ======================================
     // 8. PŘEŽITÍ V JEDNOTLIVÝCH LETECH
     // ======================================
   
     function updateResults() {
   
       $("htaSelectedTimeLabel").textContent =
         "Přežití v čase " +
         fmt(readTime, 1) +
         " roku";
   
       const years = [
         {
           t: readTime,
           ids: [
             "htaSelectedExp",
             "htaSelectedWei",
             "htaSelectedLog", "htaSelectedGom", "htaSelectedLL", "htaSelectedGG"
           ]
         },
         {
           t: 5,
           ids: [
             "hta5Exp",
             "hta5Wei",
             "hta5Log", "hta5Gom", "hta5LL", "hta5GG"
           ]
         },
         {
           t: 10,
           ids: [
             "hta10Exp",
             "hta10Wei",
             "hta10Log", "hta10Gom", "hta10LL", "hta10GG"
           ]
         },
         {
           t: 20,
           ids: [
             "hta20Exp",
             "hta20Wei",
             "hta20Log", "hta20Gom", "hta20LL", "hta20GG"
           ]
         }
       ];
   
       years.forEach(row => {
   
         MODELS.slice(0, row.ids.length).forEach((name, index) => {
           const value = hybridSurvival(row.t, name);
           $(row.ids[index]).textContent = pct(value);
         });
       });
   
       const values =
         MODELS.map(
           name => hybridSurvival(readTime, name)
         );
   
       const difference =
         (
           Math.max(...values) -
           Math.min(...values)
         ) * 100;
   
       if (readTime <= STUDY_END) {
   
         $("htaInterpretation").textContent =
           "Ve zvoleném čase " +
           fmt(readTime, 1) +
           " roku ještě používáme pozorovaný " +
           "Kaplanův–Meierův odhad. " +
           "Rozdíl mezi šesti extrapolacemi " +
           "je proto nulový.";
   
       } else {
   
         $("htaInterpretation").textContent =
           "V čase " +
           fmt(readTime, 1) +
           " roku činí rozdíl mezi nejvyšším " +
           "a nejnižším modelovým přežitím " +
           fmt(difference, 1) +
           " procentního bodu. " +
           "Za hranicí studie již výsledky " +
           "závisí na extrapolačním modelu.";
       }
     }
   
   
     // ======================================
     // 9. PLOCHA POD KŘIVKOU
     // ======================================
   
     function updateArea() {
   
       const observed =
         observedArea(STUDY_END);
   
       const projected =
         projectedArea(areaModel, horizon);
   
       const total =
         hybridRMST(areaModel, horizon);
   
       const share =
         total > 0
           ? projected / total
           : 0;
   
       $("htaObservedArea").textContent =
         fmt(observed, 2) + " roku";
   
       $("htaProjectedArea").textContent =
         fmt(projected, 2) + " roku";
   
       $("htaTotalArea").textContent =
         fmt(total, 2) + " roku";
   
       $("htaProjectedShare").textContent =
         pct(share);
   
       $("htaAreaExplanation").textContent =
         "Pro " +
         MODEL_NAMES[areaModel].toLowerCase() +
         " model činí celkový očekávaný " +
         "čas bez události do " +
         horizon +
         " let " +
         fmt(total, 2) +
         " roku. Z toho " +
         pct(share) +
         " připadá na extrapolovanou část " +
         "za koncem tříletého pozorování.";
   
       if (areaChart) {
   
         areaChart.data.datasets[0].data =
           observedFilledPoints();
   
         areaChart.data.datasets[1].data =
           projectedPoints(areaModel, horizon);
   
         areaChart.options.scales.x.max =
           horizon;
   
         areaChart.update();
       }
     }
   
   
     // ======================================
     // 10. OVLÁDÁNÍ
     // ======================================
   
     function updateButtons() {
   
       document.querySelectorAll(
         "[data-hta-model]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(
             button.dataset.htaModel === highlight
           )
         );
       });
   
       document.querySelectorAll(
         "[data-area-model]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(
             button.dataset.areaModel === areaModel
           )
         );
       });
     }
   
     function update() {
   
       horizon =
         Number($("htaHorizon").value);
   
       readTime =
         Math.min(readTime, horizon);
   
       $("htaTime").max =
         String(horizon);
   
       $("htaTime").value =
         String(readTime);
   
       $("htaHorizonValue").textContent =
         horizon + " let";
   
       $("htaTimeValue").textContent =
         fmt(readTime, 1) + " roku";
   
       updateButtons();
   
       updateMainChart();
   
       updateResults();
   
       updateArea();
     }
   
     function initializeControls() {
   
       $("htaHorizon").addEventListener(
         "input",
         update
       );
   
       $("htaTime").addEventListener(
         "input",
         () => {
   
           readTime =
             Number($("htaTime").value);
   
           update();
         }
       );
   
       document.querySelectorAll(
         "[data-hta-model]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             highlight =
               button.dataset.htaModel;
   
             update();
           }
         );
       });
   
       document.querySelectorAll(
         "[data-area-model]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             areaModel =
               button.dataset.areaModel;
   
             update();
           }
         );
       });
     }
   
   
     // ======================================
     // 11. SPUŠTĚNÍ
     // ======================================
   
     function initialize() {
   
       initializeControls();
   
       if (typeof Chart !== "undefined") {
   
         try {
   
           mainChart =
             createMainChart();
   
           areaChart =
             createAreaChart();
   
         } catch (error) {
   
           console.error(
             "Extrapolace HTA: Chyba grafů.",
             error
           );
         }
       }
   
       update();
   
       console.info(
         "HTA Probability Lab – Extrapolace HTA 1.0"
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
   