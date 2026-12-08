
/* =============================================
   HTA PROBABILITY LAB

   MODUL 05 – MARKOV VERSUS DES
   Verze 1.0

   Srovnání:
   - společné klinické hazardy
   - přesný kohortový výpočet přechodů
   - stochastická simulace pacientů
   - přežití a obsazenost zdravotních stavů
   - očekávaný čas ve stavech

   Vyžaduje:
   - modeling-core.js
   - Chart.js 4.x
   ============================================= */

   "use strict";

   (() => {
   
       const $ = id => document.getElementById(id);
   
       if (!$("mcProgress")) return;
   
       const M = window.HTAModeling;
   
       if (!M) {
           console.error(
               "Chybí js/modeling-core.js"
           );
           return;
       }
   
       const {
           defaults,
           rates,
           simulate,
           occupancy,
           format,
           percent
       } = M;
   
       const state = {
           ...defaults
       };
   
       let markovResult = null;
       let patients = [];
       let numberOfRuns = 0;
   
       let survivalChart = null;
       let progressChart = null;
   
   
       // ======================================
       // 01 / NAČTENÍ KLINICKÝCH PARAMETRŮ
       // ======================================
   
       function readInputs() {
   
           state.pProgress =
               Number($("mcProgress").value) / 100;
   
           state.pDeathStable =
               Number($("mcDeathStable").value) / 100;
   
           state.pDeathProgress =
               Number($("mcDeathProgress").value) / 100;
   
           state.hr =
               Number($("mcHR").value);
   
           state.treated =
               $("mcTreated").checked;
   
           state.horizon =
               Number($("mcHorizon").value);
   
           state.cyclesPerYear =
               Number($("mcCycle").value);
   
           state.cohort =
               Number($("mcCohort").value);
       }
   
   
       // ======================================
       // 02 / VÝCHOZÍ NASTAVENÍ
       // ======================================
   
       function resetInputs() {
   
           $("mcProgress").value =
               defaults.pProgress * 100;
   
           $("mcDeathStable").value =
               defaults.pDeathStable * 100;
   
           $("mcDeathProgress").value =
               defaults.pDeathProgress * 100;
   
           $("mcHR").value =
               defaults.hr;
   
           $("mcTreated").checked =
               false;
   
           $("mcHorizon").value =
               defaults.horizon;
   
           $("mcCycle").value =
               defaults.cyclesPerYear;
   
           $("mcCohort").value =
               defaults.cohort;
   
           parametersChanged();
       }
   
   
       // ======================================
       // 03 / ZOBRAZENÍ PARAMETRŮ
       // ======================================
   
       function renderInputs() {
   
           const r = rates(state);
   
           $("mcProgressOut").textContent =
               percent(state.pProgress, 0);
   
           $("mcDeathStableOut").textContent =
               percent(state.pDeathStable, 0);
   
           $("mcDeathProgressOut").textContent =
               percent(state.pDeathProgress, 0);
   
           $("mcHROut").textContent =
               format(state.hr, 2);
   
           $("mcHorizonOut").textContent =
               state.horizon + " let";
   
           $("mcRateProgress").textContent =
               format(r.a, 4) + " rok⁻¹";
   
           $("mcRateDeathStable").textContent =
               format(r.b, 4) + " rok⁻¹";
   
           $("mcRateDeathProgress").textContent =
               format(r.c, 4) + " rok⁻¹";
   
           $("mcCohortOut").textContent =
               format(state.cohort, 0);
   
           $("mcRuns").textContent =
               numberOfRuns.toString();
       }
   
   
       // ======================================
       // 04 / SIMULACE JEDNOHO PACIENTA V DES
       // ======================================
   
       function randomExponential(rate) {
   
           if (rate <= 0) {
               return Infinity;
           }
   
           const u = 1 - Math.random();
   
           return -Math.log(u) / rate;
       }
   
       function simulatePatient(r) {
   
           // Dvě možné první události
           // ze stabilního stavu.
   
           const timeToProgress =
               randomExponential(r.a);
   
           const timeToDeathStable =
               randomExponential(r.b);
   
           let progressTime = Infinity;
           let deathTime = Infinity;
   
           if (timeToProgress < timeToDeathStable) {
   
               // První událostí je progrese.
   
               progressTime =
                   timeToProgress;
   
               // Po progresi generujeme
               // další čas do úmrtí.
   
               const timeToDeathProgress =
                   randomExponential(r.c);
   
               deathTime =
                   progressTime + timeToDeathProgress;
   
           } else {
   
               // První událostí je úmrtí
               // přímo ze stabilního stavu.
   
               deathTime =
                   timeToDeathStable;
           }
   
           return {
               progressTime,
               deathTime
           };
       }
   
   
       // ======================================
       // 05 / SPUŠTĚNÍ DES
       // ======================================
   
       function runDES() {
   
           const r = rates(state);
   
           patients = new Array(state.cohort);
   
           for (let i = 0; i < state.cohort; i++) {
   
               patients[i] =
                   simulatePatient(r);
           }
   
           numberOfRuns++;
   
           $("mcRuns").textContent =
               numberOfRuns.toString();
       }
   
   
       // ======================================
       // 06 / VÝSLEDKY MARKOVOVA MODELU
       // ======================================
   
       function calculateMarkov() {
   
           const result =
               simulate(state);
   
           const last =
               result.rows[result.rows.length - 1];
   
           const n =
               state.cohort;
   
           const stable =
               last.states[0];
   
           const progress =
               last.states[1];
   
           const dead =
               last.states[2];
   
           const totalRate =
               result.rates.a + result.rates.b;
   
           // Kumulativní podíl pacientů,
           // jejichž první událostí byla progrese.
           //
           // P(progrese do T) =
           // a / (a+b) * [1 - exp(-(a+b)*T)]
           //
           // Toto není obsazenost stavu progrese.
   
           const everProgressedProbability =
               totalRate > 0
                   ? result.rates.a / totalRate *
                     (-Math.expm1(
                         -totalRate * state.horizon
                     ))
                   : 0;
   
           const stableYears =
               last.years[0];
   
           const progressYears =
               last.years[1];
   
           return {
               stable,
               progress,
               dead,
   
               survivalProbability:
                   (stable + progress) / n,
   
               progressionProbability:
                   everProgressedProbability,
   
               stableTimePerPatient:
                   stableYears / n,
   
               progressTimePerPatient:
                   progressYears / n,
   
               aliveTimePerPatient:
                   (stableYears + progressYears) / n,
   
               expectedProgressed:
                   n * everProgressedProbability,
   
               expectedDead:
                   dead
           };
       }
   
   
       // ======================================
       // 07 / SOUHRNNÉ VÝSLEDKY DES
       // ======================================
   
       function calculateDES() {
   
           const n = patients.length;
           const horizon = state.horizon;
   
           let alive = 0;
           let progressed = 0;
           let dead = 0;
   
           let totalStableTime = 0;
           let totalProgressTime = 0;
   
           for (const patient of patients) {
   
               const aliveUntil =
                   Math.min(
                       patient.deathTime,
                       horizon
                   );
   
               const stableUntil =
                   Math.min(
                       patient.progressTime,
                       aliveUntil
                   );
   
               const progressDuration =
                   Math.max(
                       0,
                       aliveUntil - patient.progressTime
                   );
   
               totalStableTime += stableUntil;
               totalProgressTime += progressDuration;
   
               if (patient.deathTime > horizon) {
                   alive++;
               } else {
                   dead++;
               }
   
               if (patient.progressTime <= horizon) {
                   progressed++;
               }
           }
   
           return {
               alive,
               progressed,
               dead,
   
               survivalProbability:
                   alive / n,
   
               progressionProbability:
                   progressed / n,
   
               stableTimePerPatient:
                   totalStableTime / n,
   
               progressTimePerPatient:
                   totalProgressTime / n,
   
               aliveTimePerPatient:
                   (totalStableTime + totalProgressTime) / n
           };
       }
   
   
       // ======================================
       // 08 / FORMÁT POROVNÁVACÍ TABULKY
       // ======================================
   
       function differenceText(value, digits = 2) {
   
           const sign =
               value > 0 ? "+" : "";
   
           return sign + format(value, digits).replace(/^\s*-/, "−");
       }
   
       function appendResultRow(
           label,
           markovValue,
           desValue,
           options = {}
       ) {
   
           const tbody =
               $("mcResultRows");
   
           const tr =
               document.createElement("tr");
   
           if (options.highlight) {
               tr.className =
                   "mc-result-highlight";
           }
   
           const values = [
               label,
               options.percent
                   ? percent(markovValue)
                   : format(markovValue, options.digits ?? 2),
               options.percent
                   ? percent(desValue)
                   : format(desValue, options.digits ?? 2),
               options.percent
                   ? differenceText(
                       (desValue - markovValue) * 100,
                       2
                     ) + " p. b."
                   : differenceText(
                       desValue - markovValue,
                       options.digits ?? 2
                     )
           ];
   
           values.forEach((value, i) => {
   
               const cell =
                   document.createElement("td");
   
               cell.textContent = value;
   
               if (i === 1) {
                   cell.className = "mc-markov";
               }
   
               if (i === 2) {
                   cell.className = "mc-des";
               }
   
               tr.append(cell);
           });
   
           tbody.append(tr);
       }
   
   
       // ======================================
       // 09 / ZOBRAZENÍ VÝSLEDKŮ
       // ======================================
   
       function renderResults() {
   
           const markov =
               calculateMarkov();
   
           const des =
               calculateDES();
   
           $("mcResultRows").replaceChildren();
   
           appendResultRow(
               "Přežití na konci horizontu",
               markov.survivalProbability,
               des.survivalProbability,
               {
                   percent: true,
                   highlight: true
               }
           );
   
           appendResultRow(
               "Pacienti s progresí během horizontu",
               markov.progressionProbability,
               des.progressionProbability,
               {
                   percent: true
               }
           );
   
           appendResultRow(
               "Úmrtí během horizontu",
               markov.expectedDead / state.cohort,
               des.dead / state.cohort,
               {
                   percent: true
               }
           );
   
           appendResultRow(
               "Čas ve stabilním stavu (roky/pacienta)",
               markov.stableTimePerPatient,
               des.stableTimePerPatient
           );
   
           appendResultRow(
               "Čas v progresi (roky/pacienta)",
               markov.progressTimePerPatient,
               des.progressTimePerPatient
           );
   
           appendResultRow(
               "Celkový čas naživu (roky/pacienta)",
               markov.aliveTimePerPatient,
               des.aliveTimePerPatient,
               {
                   highlight: true
               }
           );
   
           const p = des.survivalProbability;
           const n = patients.length;
   
           const standardError =
               Math.sqrt(
                   p * (1 - p) / n
               );
   
           $("mcSE").textContent =
               format(standardError * 100, 2) +
               " p. b.";
   
           const difference =
               (
                   des.survivalProbability -
                   markov.survivalProbability
               ) * 100;
   
           $("mcInterpretation").textContent =
               "Markovův model odhaduje přežití " +
               percent(markov.survivalProbability) +
               ", zatímco aktuální simulace DES poskytuje " +
               percent(des.survivalProbability) +
               ". Rozdíl činí " +
               differenceText(difference, 2) +
               " procentního bodu. " +
               "Při opakovaném spuštění DES se stejnými " +
               "vstupy zůstává očekávaný výsledek " +
               "Markovova modelu stejný, ale výsledky " +
               "DES mohou náhodně kolísat.";
       }
   
   
       // ======================================
       // 10 / VÝPOČET KŘIVEK V ČASE
       // ======================================
   
       function timeSeries() {
   
           const n =
               state.cohort;
   
           const r =
               rates(state);
   
           const points = [];
           const numberOfPoints = 100;
   
           for (
               let i = 0;
               i <= numberOfPoints;
               i++
           ) {
   
               const time =
                   state.horizon *
                   i / numberOfPoints;
   
               // Markov:
               // přesná očekávaná obsazenost stavů
               // v libovolném čase.
   
               const markovStates =
                   occupancy(
                       [n, 0, 0],
                       r,
                       time
                   );
   
               let desStable = 0;
               let desProgress = 0;
               let desDead = 0;
   
               // DES:
               // empirická obsazenost stavů.
   
               for (const patient of patients) {
   
                   if (time >= patient.deathTime) {
   
                       desDead++;
   
                   } else if (
                       time >= patient.progressTime
                   ) {
   
                       desProgress++;
   
                   } else {
   
                       desStable++;
                   }
               }
   
               points.push({
                   time,
   
                   markovSurvival:
                       (
                           markovStates[0] +
                           markovStates[1]
                       ) / n * 100,
   
                   desSurvival:
                       (
                           desStable +
                           desProgress
                       ) / n * 100,
   
                   markovProgress:
                       markovStates[1] / n * 100,
   
                   desProgress:
                       desProgress / n * 100
               });
           }
   
           return points;
       }
   
   
       // ======================================
       // 11 / NASTAVENÍ GRAFU
       // ======================================
   
       function chartOptions(yTitle) {
   
           return {
   
               responsive: true,
   
               maintainAspectRatio: false,
   
               animation: false,
   
               interaction: {
                   mode: "index",
                   intersect: false
               },
   
               plugins: {
   
                   legend: {
                       position: "bottom"
                   },
   
                   tooltip: {
   
                       callbacks: {
   
                           title(items) {
   
                               if (!items.length) {
                                   return "";
                               }
   
                               return "Čas: " +
                                   format(
                                       items[0].parsed.x,
                                       2
                                   ) + " roku";
                           },
   
                           label(item) {
   
                               return item.dataset.label +
                                   ": " +
                                   format(
                                       item.parsed.y,
                                       1
                                   ) + " %";
                           }
                       }
                   }
               },
   
               scales: {
   
                   x: {
   
                       type: "linear",
   
                       min: 0,
   
                       max: state.horizon,
   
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
                           text: yTitle
                       },
   
                       ticks: {
                           callback: value =>
                               value + " %"
                       }
                   }
               }
           };
       }
   
   
       // ======================================
       // 12 / VYTVOŘENÍ GRAFŮ
       // ======================================
   
       function createChart(
           canvasId,
           yTitle
       ) {
   
           return new Chart($(canvasId), {
   
               type: "line",
   
               data: {
   
                   datasets: [
   
                       {
                           label: "Markov",
                           data: [],
                           parsing: false,
                           borderColor: "#307A85",
                           backgroundColor: "#307A85",
                           borderWidth: 2.5,
                           pointRadius: 0,
                           tension: 0,
                           fill: false
                       },
   
                       {
                           label: "DES",
                           data: [],
                           parsing: false,
                           borderColor: "#7465A3",
                           backgroundColor: "#7465A3",
                           borderWidth: 2,
                           borderDash: [5, 4],
                           pointRadius: 0,
                           tension: 0,
                           fill: false
                       }
                   ]
               },
   
               options: chartOptions(yTitle)
           });
       }
   
   
       // ======================================
       // 13 / AKTUALIZACE GRAFŮ
       // ======================================
   
       function updateCharts() {
   
           if (
               !survivalChart ||
               !progressChart
           ) {
               return;
           }
   
           const rows =
               timeSeries();
   
           const toPoints = key =>
               rows.map(row => ({
                   x: row.time,
                   y: row[key]
               }));
   
           survivalChart.data.datasets[0].data =
               toPoints("markovSurvival");
   
           survivalChart.data.datasets[1].data =
               toPoints("desSurvival");
   
           progressChart.data.datasets[0].data =
               toPoints("markovProgress");
   
           progressChart.data.datasets[1].data =
               toPoints("desProgress");
   
           survivalChart.options.scales.x.max =
               state.horizon;
   
           progressChart.options.scales.x.max =
               state.horizon;
   
           survivalChart.update("none");
           progressChart.update("none");
       }
   
   
       // ======================================
       // 14 / HLAVNÍ VÝPOČET
       // ======================================
   
       function calculateAll() {
   
           readInputs();
   
           // Markov:
           // deterministický kohortový výpočet.
   
           markovResult =
               simulate(state);
   
           // DES:
           // nové individuální historie.
   
           numberOfRuns = 0;
   
           runDES();
   
           renderInputs();
           renderResults();
           updateCharts();
       }
   
   
       // ======================================
       // 15 / OPAKOVÁNÍ DES
       // ======================================
   
       function repeatDES() {
   
           // Parametry se nemění.
           // Markovův výpočet proto není
           // nutné znovu provádět.
   
           runDES();
   
           renderInputs();
           renderResults();
           updateCharts();
       }
   
   
       // ======================================
       // 16 / ZMĚNA PARAMETRŮ
       // ======================================
   
       function parametersChanged() {
   
           calculateAll();
       }
   
   
       // ======================================
       // 17 / OVLÁDÁNÍ
       // ======================================
   
       function initializeControls() {
   
           [
               "mcProgress",
               "mcDeathStable",
               "mcDeathProgress",
               "mcHR",
               "mcHorizon"
           ].forEach(id => {
   
               // Změny po uvolnění posuvníku,
               // aby se zbytečně nespouštěla
               // nová simulace při každém pixelu.
   
               $(id).addEventListener(
                   "change",
                   parametersChanged
               );
           });
   
           [
               "mcCycle",
               "mcCohort",
               "mcTreated"
           ].forEach(id => {
   
               $(id).addEventListener(
                   "change",
                   parametersChanged
               );
           });
   
           $("mcRun").addEventListener(
               "click",
               calculateAll
           );
   
           $("mcRepeat").addEventListener(
               "click",
               repeatDES
           );
   
           $("mcReset").addEventListener(
               "click",
               resetInputs
           );
       }
   
   
       // ======================================
       // 18 / INICIALIZACE
       // ======================================
   
       function initialize() {
   
           initializeControls();
   
           readInputs();
   
           if (typeof Chart !== "undefined") {
   
               survivalChart = createChart(
                   "mcSurvivalChart",
                   "Podíl pacientů naživu (%)"
               );
   
               progressChart = createChart(
                   "mcProgressChart",
                   "Podíl pacientů v progresi (%)"
               );
   
           } else {
   
               console.warn(
                   "Chart.js není dostupný."
               );
           }
   
           calculateAll();
   
           console.info(
               "HTA Probability Lab – " +
               "Markov versus DES, v1.0"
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
   