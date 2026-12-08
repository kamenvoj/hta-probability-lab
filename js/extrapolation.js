
/* ==========================================
   HTA PROBABILITY LAB
   EXTRAPOLACE PŘEŽITÍ – VERZE 1.0

   Společná matematika + první stránka.

   Ilustrativní modely:
   - exponenciální
   - Weibullův
   - log-normální

   Pozorovaná KM křivka: 0–3 roky.
   Všechny modely mají S(3) = 0.58.

   Pozor: nejde o statistické fitování.
   ========================================== */

   "use strict";

   (() => {
   
     const $ = id => document.getElementById(id);
   
     const STUDY_END = 3;
     const S_END = 0.58;
   
     const COLORS = {
       km: "#173452",
       exponential: "#307A85",
       weibull: "#D0A05B",
       lognormal: "#7465A3",
       gompertz: "#B05B65",
       loglogistic: "#4469A1",
       gengamma: "#587F61"
     };
   
     // Syntetická KM pozorování.
     // Žádná skutečná klinická studie.
   
     const KM = [
       { t: 0,    s: 1.00 },
       { t: 0.35, s: 0.96 },
       { t: 0.70, s: 0.92 },
       { t: 1.05, s: 0.85 },
       { t: 1.45, s: 0.79 },
       { t: 1.90, s: 0.72 },
       { t: 2.40, s: 0.66 },
       { t: 2.75, s: 0.61 },
       { t: 3.00, s: S_END }
     ];
   
     const MODELS = [
       "exponential",
       "weibull",
       "lognormal",
       "gompertz",
       "loglogistic",
       "gengamma"
     ];
   
     const MODEL_NAMES = {
       exponential: "Exponenciální",
       weibull: "Weibullův",
       lognormal: "Log-normální",
       gompertz: "Gompertzův",
       loglogistic: "Log-logistický",
       gengamma: "Zobecněné gama"
     };
   
     const WEIBULL_SHAPE = 1.28;
     const LOGNORMAL_SIGMA = 1.1;
     const GOMPERTZ_GROWTH = 0.17;
     const LOGLOGISTIC_SHAPE = 1.5;
     const LOGLOGISTIC_SCALE = STUDY_END / Math.pow(1 / S_END - 1, 1 / LOGLOGISTIC_SHAPE);
     // Jeden konkrétní výukový člen rodiny zobecněného gama:
     // S(t) = exp(-x)*(1+x), x = x3*(t/3)^beta,
     // což odpovídá gama tvaru 2 a exponentu beta=0,85.
     const GENGAMMA_BETA = 0.85;
     const GENGAMMA_X3 = (() => {let lo=0,hi=20; for(let i=0;i<80;i++){let x=(lo+hi)/2; if(Math.exp(-x)*(1+x)>S_END)lo=x;else hi=x;}return (lo+hi)/2;})();
   
   
     // ======================================
     // 1. FORMÁTOVÁNÍ
     // ======================================
   
     function fmt(value, digits = 1) {
   
       return value.toLocaleString("cs-CZ", {
         minimumFractionDigits: digits,
         maximumFractionDigits: digits
       });
     }
   
     function pct(value) {
       return fmt(100 * value, 1) + " %";
     }
   
   
     // ======================================
     // 2. NORMÁLNÍ DISTRIBUČNÍ FUNKCE
     // ======================================
   
     /*
        Používáme standardní numerickou
        aproximaci distribuční funkce.
   
        Je určena pro výukovou vizualizaci.
     */
   
     function normalCDF(x) {
   
       const ax = Math.abs(x);
       const t = 1 / (1 + 0.2316419 * ax);
   
       const density =
         Math.exp(-0.5 * ax * ax) /
         Math.sqrt(2 * Math.PI);
   
       const poly =
         t * (
           0.319381530 +
           t * (
             -0.356563782 +
             t * (
               1.781477937 +
               t * (
                 -1.821255978 +
                 t * 1.330274429
               )
             )
           )
         );
   
       const positive = 1 - density * poly;
   
       return x >= 0 ? positive : 1 - positive;
     }
   
     function inverseNormalCDF(p) {
   
       // Binární hledání kvantilu.
       let low = -9;
       let high = 9;
   
       for (let i = 0; i < 90; i++) {
   
         const mid = (low + high) / 2;
   
         if (normalCDF(mid) < p) {
           low = mid;
         } else {
           high = mid;
         }
       }
   
       return (low + high) / 2;
     }
   
   
     // ======================================
     // 3. PARAMETRY MODELU
     // ======================================
   
     const H3 = -Math.log(S_END);
   
     const lognormalZ3 =
       inverseNormalCDF(1 - S_END);
   
     const lognormalMu =
       Math.log(STUDY_END) -
       LOGNORMAL_SIGMA * lognormalZ3;
   
   
     // ======================================
     // 4. FUNKCE PŘEŽITÍ
     // ======================================
   
     function survival(t, name) {
   
       if (t <= 0) return 1;
   
       if (name === "exponential") {
   
         const lambda = H3 / STUDY_END;
   
         return Math.exp(-lambda * t);
       }
   
       if (name === "weibull") {
   
         const H =
           H3 * Math.pow(
             t / STUDY_END,
             WEIBULL_SHAPE
           );
   
         return Math.exp(-H);
       }
   
       if (name === "lognormal") {
   
         const z =
           (Math.log(t) - lognormalMu) /
           LOGNORMAL_SIGMA;
   
         return Math.max(
           0,
           Math.min(1, 1 - normalCDF(z))
         );
       }
   
       if (name === "gompertz") {
         const H = H3 * Math.expm1(GOMPERTZ_GROWTH * t) /
           Math.expm1(GOMPERTZ_GROWTH * STUDY_END);
         return Math.exp(-H);
       }
       if (name === "loglogistic") {
         return 1 / (1 + Math.pow(t / LOGLOGISTIC_SCALE, LOGLOGISTIC_SHAPE));
       }
       if (name === "gengamma") {
         const x = GENGAMMA_X3 * Math.pow(t / STUDY_END, GENGAMMA_BETA);
         return Math.exp(-x) * (1 + x);
       }
       throw new Error("Neznámý model: " + name);
     }
   
   
     // ======================================
     // 5. HAZARD
     // ======================================
   
     function hazard(t, name) {
   
       if (name === "exponential") {
         return H3 / STUDY_END;
       }
   
       if (name === "weibull") {
   
         if (t <= 0) return 0;
   
         return (
           H3 *
           WEIBULL_SHAPE /
           STUDY_END *
           Math.pow(
             t / STUDY_END,
             WEIBULL_SHAPE - 1
           )
         );
       }
   
       if (name === "lognormal") {
   
         if (t <= 0) return 0;
   
         const z =
           (Math.log(t) - lognormalMu) /
           LOGNORMAL_SIGMA;
   
         const density =
           Math.exp(-0.5 * z * z) /
           (
             t *
             LOGNORMAL_SIGMA *
             Math.sqrt(2 * Math.PI)
           );
   
         const S = survival(t, name);
   
         return S > 1e-12
           ? density / S
           : null;
       }
   
       if (name === "gompertz") {
         return H3 * GOMPERTZ_GROWTH * Math.exp(GOMPERTZ_GROWTH * t) /
           Math.expm1(GOMPERTZ_GROWTH * STUDY_END);
       }
       if (name === "loglogistic") {
         if (t <= 0) return 0;
         const ratio = t / LOGLOGISTIC_SCALE;
         return (LOGLOGISTIC_SHAPE / LOGLOGISTIC_SCALE) *
           Math.pow(ratio, LOGLOGISTIC_SHAPE - 1) /
           (1 + Math.pow(ratio, LOGLOGISTIC_SHAPE));
       }
       if (name === "gengamma") {
         if (t <= 0) return 0;
         const x=GENGAMMA_X3*Math.pow(t/STUDY_END,GENGAMMA_BETA);
         return GENGAMMA_BETA*x*x/(t*(1+x));
       }
       throw new Error("Neznámý model: " + name);
     }
   
   
     // ======================================
     // 6. POZOROVANÁ KM KŘIVKA
     // ======================================
   
     function kmSurvival(t) {
   
       let result = 1;
   
       for (const item of KM) {
   
         if (item.t <= t) {
           result = item.s;
         } else {
           break;
         }
       }
   
       return result;
     }
   
     function kmPoints() {
   
       const points = [{ x: 0, y: 100 }];
   
       let oldS = 1;
   
       for (const row of KM.slice(1)) {
   
         points.push({
           x: row.t,
           y: oldS * 100
         });
   
         points.push({
           x: row.t,
           y: row.s * 100
         });
   
         oldS = row.s;
       }
   
       return points;
     }
   
   
     // ======================================
     // 7. DATA PARAMETRICKÝCH KŘIVEK
     // ======================================
   
     function curvePoints(name, maxTime, percent = true) {
   
       const result = [];
   
       const count = Math.max(
         120,
         Math.round(maxTime * 24)
       );
   
       for (let i = 0; i <= count; i++) {
   
         const t = i * maxTime / count;
   
         const s = survival(t, name);
   
         result.push({
           x: t,
           y: percent ? s * 100 : s
         });
       }
   
       return result;
     }
   
     function hazardPoints(name, maxTime) {
   
       const result = [];
       const count = 250;
   
       for (let i = 1; i <= count; i++) {
   
         const t = i * maxTime / count;
         const h = hazard(t, name);
   
         result.push({
           x: t,
           y: Number.isFinite(h) ? h : null
         });
       }
   
       return result;
     }
   
   
     // ======================================
     // 8. NUMERICKÁ INTEGRACE
     // ======================================
   
     /*
        RMST modelu od času 0 do T.
        Simpsonovo pravidlo.
   
        Pro HTA stránku navíc použijeme
        pozorovanou KM plochu 0–3 roky
        a modelovou plochu 3–T.
     */
   
     function integrate(fn, start, end, n = 1000) {
   
       if (end <= start) return 0;
   
       if (n % 2 !== 0) n++;
   
       const h = (end - start) / n;
   
       let sum = fn(start) + fn(end);
   
       for (let i = 1; i < n; i++) {
   
         const x = start + i * h;
   
         sum += (i % 2 === 0 ? 2 : 4) * fn(x);
       }
   
       return sum * h / 3;
     }
   
     function observedArea(to = STUDY_END) {
   
       const end = Math.min(to, STUDY_END);
   
       if (end <= 0) return 0;
   
       let area = 0;
   
       for (let i = 0; i < KM.length; i++) {
   
         const start = KM[i].t;
         const stop = i + 1 < KM.length
           ? KM[i + 1].t
           : STUDY_END;
   
         if (start >= end) break;
   
         const right = Math.min(stop, end);
   
         if (right > start) {
           area += (right - start) * KM[i].s;
         }
       }
   
       return area;
     }
   
     function projectedArea(name, horizon) {
   
       return integrate(
         t => survival(t, name),
         STUDY_END,
         horizon
       );
     }
   
     function hybridRMST(name, horizon) {
   
       if (horizon <= STUDY_END) {
         return observedArea(horizon);
       }
   
       return observedArea(STUDY_END) +
         projectedArea(name, horizon);
     }
   
   
     // ======================================
     // 9. SDÍLENÉ FUNKCE PRO DRUHOU STRÁNKU
     // ======================================
   
     window.HTAExtrapolation = Object.freeze({
   
       STUDY_END,
       S_END,
       KM,
       MODELS,
       MODEL_NAMES,
       COLORS,
   
       fmt,
       pct,
       survival,
       hazard,
       kmSurvival,
       kmPoints,
       curvePoints,
       hazardPoints,
       observedArea,
       projectedArea,
       hybridRMST
     });
   
   
     // ======================================
     // 10. PRVNÍ STRÁNKA
     // ======================================
   
     // Pokud jsme na druhé stránce,
     // první stránku nespouštíme.
   
     if (!$("exMainChart")) return;
   
     let horizon = 20;
     let readTime = 10;
   
     let highlight = "all";
     let shapeModel = "exponential";
   
     let mainChart = null;
     let survivalChart = null;
     let hazardChart = null;
   
   
     // ======================================
     // 11. ZNAČKA KONCE STUDIE
     // ======================================
   
     const boundaryPlugin = {
   
       id: "extrapolationBoundary",
   
       afterDatasetsDraw(chart) {
   
         if (!chart.$showBoundary) return;
   
         const x = chart.scales.x
           .getPixelForValue(STUDY_END);
   
         const area = chart.chartArea;
         const ctx = chart.ctx;
   
         if (
           x < area.left ||
           x > area.right
         ) return;
   
         ctx.save();
   
         // Značka hranice pozorování.
         ctx.strokeStyle = "#173452";
         ctx.lineWidth = 1.5;
         ctx.setLineDash([5, 4]);
   
         ctx.beginPath();
         ctx.moveTo(x, area.top);
         ctx.lineTo(x, area.bottom);
         ctx.stroke();
   
         ctx.restore();
       }
     };
   
   
     // ======================================
     // 12. SPOLEČNÉ NASTAVENÍ GRAFŮ
     // ======================================
   
     function lineData(label, color, data, dashed = false) {
   
       return {
         label,
         data,
         parsing: false,
         borderColor: color,
         backgroundColor: color,
         borderWidth: 2.5,
         borderDash: dashed ? [6, 4] : [],
         pointRadius: 0,
         pointHoverRadius: 4,
         tension: 0,
         spanGaps: false
       };
     }
   
     function standardOptions(
       xMax,
       yTitle,
       yMax = null
     ) {
   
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
             display: false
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
                   (yMax === 100 ? " %" : " rok⁻¹")
                 );
               }
             }
           }
         },
   
         scales: {
           x: {
             type: "linear",
             min: 0,
             max: xMax,
             title: {
               display: true,
               text: "Čas (roky)"
             }
           },
   
           y: {
             beginAtZero: true,
             min: 0,
             ...(yMax === null ? {} : { max: yMax }),
             title: {
               display: true,
               text: yTitle
             }
           }
         }
       };
     }
   
   
     // ======================================
     // 13. HLAVNÍ GRAF S KM SCHODY
     // ======================================
   
     function createMainChart() {
   
       return new Chart($("exMainChart"), {
   
         type: "line",
         plugins: [boundaryPlugin],
   
         data: {
           datasets: [
             lineData("Pozorovaná KM", COLORS.km, []),
             ...MODELS.map(name => lineData(MODEL_NAMES[name], COLORS[name], []))
           ]
         },
   
         options: {
           ...standardOptions(
             horizon,
             "Přežití bez události (%)",
             100
           ),
   
           onClick(event, items, chart) {
   
             const area = chart.chartArea;
   
             if (
               !area ||
               event.x < area.left ||
               event.x > area.right ||
               event.y < area.top ||
               event.y > area.bottom
             ) return;
   
             const t = chart.scales.x
               .getValueForPixel(event.x);
   
             readTime = Math.max(
               0,
               Math.min(
                 horizon,
                 Math.round(t * 2) / 2
               )
             );
   
             $("exReadTime").value = readTime;
             update();
           }
         }
       });
     }
   
   
     // ======================================
     // 14. MODELOVÉ GRAFY
     // ======================================
   
     function createSmallChart(id, isHazard) {
   
       return new Chart($(id), {
   
         type: "line",
   
         data: {
           datasets: [
             lineData(
               "Model",
               COLORS.exponential,
               []
             )
           ]
         },
   
         options: standardOptions(
           horizon,
           isHazard
             ? "Hazard (rok⁻¹)"
             : "Přežití (%)",
           isHazard ? null : 100
         )
       });
     }
   
   
     // ======================================
     // 15. AKTUALIZACE PRVNÍ STRÁNKY
     // ======================================
   
     function update() {
   
       horizon = Number($("exHorizon").value);
   
       readTime = Math.min(
         readTime,
         horizon
       );
   
       $("exReadTime").max =
         String(horizon);
   
       $("exReadTime").value =
         String(readTime);
   
       $("exHorizonValue").textContent =
         horizon + " let";
   
       $("exReadTimeValue").textContent =
         fmt(readTime, 1) + " roku";
   
       document.querySelectorAll(
         "[data-model]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(button.dataset.model === highlight)
         );
       });
   
       document.querySelectorAll(
         "[data-shape-model]"
       ).forEach(button => {
   
         button.setAttribute(
           "aria-pressed",
           String(
             button.dataset.shapeModel === shapeModel
           )
         );
       });
   
       if (mainChart) {
   
         const sets = mainChart.data.datasets;
   
         sets[0].data = kmPoints();
   
         MODELS.forEach((name, i) => {
   
           sets[i + 1].data =
             curvePoints(name, horizon);
   
           const selected =
             highlight === "all" ||
             highlight === name;
   
           sets[i + 1].borderWidth =
             selected ? 3 : 1;
   
           sets[i + 1].borderColor =
             selected
               ? COLORS[name]
               : "rgba(150,160,168,.25)";
   
           sets[i + 1].borderDash =
             readTime > STUDY_END ? [] : [];
         });
   
         mainChart.options.scales.x.max =
           horizon;
   
         mainChart.$showBoundary = true;
         mainChart.update();
       }
   
       if (survivalChart) {
   
         survivalChart.data.datasets[0].data =
           curvePoints(shapeModel, horizon);
   
         survivalChart.data.datasets[0].label =
           MODEL_NAMES[shapeModel];
   
         survivalChart.data.datasets[0].borderColor =
           COLORS[shapeModel];
   
         survivalChart.options.scales.x.max =
           horizon;
   
         survivalChart.update();
       }
   
       if (hazardChart) {
   
         hazardChart.data.datasets[0].data =
           hazardPoints(shapeModel, horizon);
   
         hazardChart.data.datasets[0].label =
           MODEL_NAMES[shapeModel];
   
         hazardChart.data.datasets[0].borderColor =
           COLORS[shapeModel];
   
         hazardChart.options.scales.x.max =
           horizon;
   
         hazardChart.update();
       }
   
       updateTexts();
     }
   
   
     // ======================================
     // 16. INTERPRETACE
     // ======================================
   
     function updateTexts() {
   
       const intro =
         $("exPrincipExplanation");
   
       if (readTime <= STUDY_END) {
   
         const sKM = kmSurvival(readTime);
   
         intro.textContent =
           "Ve zvoleném čase " +
           fmt(readTime, 1) +
           " roku máme pozorovaný KM odhad " +
           pct(sKM) +
           ". Hladké křivky představují " +
           "modelové aproximace pozorovaného " +
           "průběhu. Nemusí přesně procházet " +
           "každým schodem.";
       } else {
   
         const values = MODELS.map(
           name => ({
             name,
             s: survival(readTime, name)
           })
         );
   
         const minimum =
           Math.min(...values.map(v => v.s));
   
         const maximum =
           Math.max(...values.map(v => v.s));
   
         intro.textContent =
           "V čase " +
           fmt(readTime, 1) +
           " roku už nemáme pozorovaná data. " +
           "Jednotlivé modely předpovídají " +
           "přežití od " +
           pct(minimum) +
           " do " +
           pct(maximum) +
           ". Rozdíl vzniká z jejich " +
           "odlišných předpokladů.";
       }
   
       const descriptions = {
   
         exponential:
           "Exponenciální model má konstantní " +
           "hazard. Křivka přežití postupně " +
           "klesá, ale okamžitá intenzita " +
           "události se nemění.",
   
         weibull:
           "V této ukázce má Weibullův model " +
           "rostoucí hazard. S prodlužujícím " +
           "se časem tedy intenzita události " +
           "mezi dosud ohroženými osobami roste.",
   
         lognormal:
           "Log-normální model umožňuje " +
           "hazard, který nejprve roste " +
           "a později klesá. Jeho dlouhodobý " +
           "průběh se proto může významně " +
           "lišit od ostatních modelů."
       };
   
       $("exHazardExplanation").textContent =
         descriptions[shapeModel];
     }
   
   
     // ======================================
     // 17. OVLÁDÁNÍ
     // ======================================
   
     function initializeControls() {
   
       $("exHorizon").addEventListener(
         "input",
         update
       );
   
       $("exReadTime").addEventListener(
         "input",
         () => {
   
           readTime =
             Number($("exReadTime").value);
   
           update();
         }
       );
   
       document.querySelectorAll(
         "[data-model]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             highlight = button.dataset.model;
   
             update();
           }
         );
       });
   
       document.querySelectorAll(
         "[data-shape-model]"
       ).forEach(button => {
   
         button.addEventListener(
           "click",
           () => {
   
             shapeModel =
               button.dataset.shapeModel;
   
             update();
           }
         );
       });
     }
   
   
     // ======================================
     // 18. SPUŠTĚNÍ
     // ======================================
   
     function initialize() {
   
       initializeControls();
   
       if (typeof Chart !== "undefined") {
   
         try {
   
           mainChart =
             createMainChart();
   
           survivalChart =
             createSmallChart(
               "exSurvivalChart",
               false
             );
   
           hazardChart =
             createSmallChart(
               "exHazardChart",
               true
             );
   
         } catch (error) {
   
           console.error(
             "Extrapolace: Chyba při vykreslování.",
             error
           );
         }
       }
   
       update();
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
   