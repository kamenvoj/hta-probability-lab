
/* ==========================================
   HTA PROBABILITY LAB
   MODUL 05 – ČAS DO UDÁLOSTI V DES
   VERZE 1.0

   Základní princip:
   - konstantní intenzity událostí
   - exponenciální čekací časy
   - konkurenční události
   - individuální pacientské historie
   - souhrnné výsledky kohorty

   Vyžaduje:
   js/modeling-core.js
   Chart.js 4.x
   ========================================== */

   "use strict";

   (() => {
   
     const $ = id => document.getElementById(id);
   
     if (!$("desProgress")) return;
   
     const M = window.HTAModeling;
   
     if (!M) {
       console.error("DES: Chybí modeling-core.js.");
       return;
     }
   
     const {
       defaults,
       rates,
       format,
       percent
     } = M;
   
     const state = {
       ...defaults
     };
   
     let patient = null;
     let patientStep = 2;
   
     let cohort = [];
     let cohortChart = null;
   
   
     // ======================================
     // 1. ČTENÍ VSTUPŮ
     // ======================================
   
     function readInputs() {
   
       state.pProgress =
         Number($("desProgress").value) / 100;
   
       state.pDeathStable =
         Number($("desDeathStable").value) / 100;
   
       state.pDeathProgress =
         Number($("desDeathProgress").value) / 100;
   
       state.hr =
         Number($("desHR").value);
   
       state.treated =
         $("desTreated").checked;
   
       state.horizon =
         Number($("desHorizon").value);
   
       state.cohort =
         Number($("desCohortSize").value);
     }
   
   
     // ======================================
     // 2. NÁHODNÝ ČAS DO UDÁLOSTI
     // ======================================
   
     /*
        Pokud T ~ Exp(lambda), pak:
   
        T = -ln(U) / lambda
   
        kde U ~ Uniform(0,1).
   
        Používáme otevřený interval (0,1),
        aby nebylo možné logaritmovat nulu.
     */
   
     function sampleExponential(rate) {
   
       if (rate <= 0) return Infinity;
   
       const u =
         1 - Math.random();
   
       return -Math.log(u) / rate;
     }
   
   
     // ======================================
     // 3. SIMULACE JEDNOHO PACIENTA
     // ======================================
   
     function simulatePatient() {
   
       const r = rates(state);
   
       // Potenciální časy konkurenčních
       // událostí ze stabilního stavu.
   
       const waitProgress =
         sampleExponential(r.a);
   
       const waitDeathStable =
         sampleExponential(r.b);
   
       const firstIsProgress =
         waitProgress < waitDeathStable;
   
       let progressionTime = Infinity;
       let deathTime = Infinity;
       let waitDeathAfterProgress = null;
   
       if (firstIsProgress) {
   
         progressionTime = waitProgress;
   
         // Po progresi již pacient není
         // ve stabilním stavu.
         // Čas do úmrtí se generuje nově
         // podle hazardu v progresi.
   
         waitDeathAfterProgress =
           sampleExponential(r.c);
   
         deathTime =
           progressionTime + waitDeathAfterProgress;
   
       } else {
   
         // Úmrtí ze stabilního stavu
         // nastalo dříve než progrese.
   
         deathTime = waitDeathStable;
       }
   
       return {
         waitProgress,
         waitDeathStable,
         waitDeathAfterProgress,
         firstIsProgress,
         progressionTime,
         deathTime
       };
     }
   
   
     // ======================================
     // 4. STAV PACIENTA V ČASE
     // ======================================
   
     function patientStateAt(p, time) {
   
       if (time >= p.deathTime) {
         return "death";
       }
   
       if (time >= p.progressionTime) {
         return "progress";
       }
   
       return "stable";
     }
   
     function hasProgressed(p) {
   
       return p.progressionTime <= state.horizon;
     }
   
     function hasDied(p) {
   
       return p.deathTime <= state.horizon;
     }
   
   
     // ======================================
     // 5. HISTORIE PACIENTA
     // ======================================
   
     function observedEvents(p) {
   
       const events = [
         {
           time: 0,
           type: "start",
           label: "Začátek sledování"
         }
       ];
   
       if (p.progressionTime <= state.horizon) {
   
         events.push({
           time: p.progressionTime,
           type: "progress",
           label: "Progrese"
         });
       }
   
       if (p.deathTime <= state.horizon) {
   
         events.push({
           time: p.deathTime,
           type: "death",
           label: "Úmrtí"
         });
       }
   
       events.sort(
         (a, b) => a.time - b.time
       );
   
       return events;
     }
   
   
     // ======================================
     // 6. FORMÁT ČASU
     // ======================================
   
     function timeText(time) {
   
       if (!Number.isFinite(time)) {
         return "Nenastane při nulovém hazardu";
       }
   
       return format(time, 2) + " roku";
     }
   
   
     // ======================================
     // 7. AKTUALIZACE VSTUPŮ
     // ======================================
   
     function renderInputs() {
   
       const r = rates(state);
   
       $("desProgressOut").textContent =
         percent(state.pProgress, 0);
   
       $("desDeathStableOut").textContent =
         percent(state.pDeathStable, 0);
   
       $("desDeathProgressOut").textContent =
         percent(state.pDeathProgress, 0);
   
       $("desHROut").textContent =
         format(state.hr, 2);
   
       $("desHorizonOut").textContent =
         state.horizon + " let";
   
       $("desRateProgress").textContent =
         format(r.a, 4) + " rok⁻¹";
   
       $("desRateDeathStable").textContent =
         format(r.b, 4) + " rok⁻¹";
   
       $("desTimelineMiddle").textContent =
         format(state.horizon / 2, 1) + " roku";
   
       $("desTimelineEnd").textContent =
         state.horizon + " let";
   
       $("desPatientAxis").textContent =
         "Čas od 0 do " +
         state.horizon +
         " let";
     }
   
   
     // ======================================
     // 8. ČASOVÁ OSA JEDNOHO PACIENTA
     // ======================================
   
     function renderPatientTimeline() {
   
       const track =
         $("desTimelineTrack");
   
       const markers =
         $("desTimelineMarkers");
   
       track.replaceChildren();
       markers.replaceChildren();
   
       const events =
         observedEvents(patient);
   
       // Zobrazené kroky:
       // 0 = začátek
       // 1 = první událost, pokud nastane
       // 2 = kompletní historie
   
       const visibleEvents =
         patientStep === 0
           ? events.slice(0, 1)
           : patientStep === 1
             ? events.slice(0, 2)
             : events;
   
       const visibleUntil =
         patientStep === 0
           ? 0
           : patientStep === 1 && events.length > 1
             ? events[1].time
             : state.horizon;
   
       const end =
         Math.min(
           visibleUntil,
           state.horizon,
           patient.deathTime
         );
   
       const stableEnd =
         Math.min(
           end,
           patient.progressionTime
         );
   
       const progressEnd =
         Math.max(
           0,
           end - Math.min(
             end,
             patient.progressionTime
           )
         );
   
       const stableSegment =
         document.createElement("span");
   
       stableSegment.className =
         "des-segment stable";
   
       stableSegment.style.left = "0%";
   
       stableSegment.style.width =
         (100 * stableEnd / state.horizon) + "%";
   
       track.append(stableSegment);
   
       if (progressEnd > 0) {
   
         const progressSegment =
           document.createElement("span");
   
         progressSegment.className =
           "des-segment progress";
   
         progressSegment.style.left =
           (100 * stableEnd / state.horizon) + "%";
   
         progressSegment.style.width =
           (100 * progressEnd / state.horizon) + "%";
   
         track.append(progressSegment);
       }
   
       for (const event of visibleEvents.slice(1)) {
   
         const marker =
           document.createElement("div");
   
         marker.className =
           "des-marker " + event.type;
   
         marker.style.left =
           (100 * event.time / state.horizon) + "%";
   
         const label =
           document.createElement("span");
   
         label.textContent =
           event.label +
           " · " +
           format(event.time, 2) +
           " r.";
   
         marker.append(label);
         markers.append(marker);
       }
     }
   
   
     // ======================================
     // 9. TEXT JEDNOHO PACIENTA
     // ======================================
   
     function renderPatient() {
   
       if (!patient) return;
   
       $("desWaitProgress").textContent =
         timeText(patient.waitProgress);
   
       $("desWaitDeath").textContent =
         timeText(patient.waitDeathStable);
   
       $("desProgressCard").classList.toggle(
         "winner",
         patient.firstIsProgress
       );
   
       $("desDeathCard").classList.toggle(
         "winner",
         !patient.firstIsProgress
       );
   
       const events =
         observedEvents(patient);
   
       let explanation;
   
       if (patientStep === 0) {
   
         explanation =
           "Pacient vstupuje do simulace ve stabilním stavu. " +
           "Dva potenciální časy byly vylosovány, " +
           "ale zatím jsme neprovedli první událost.";
   
       } else if (patientStep === 1) {
   
         if (events.length === 1) {
   
           explanation =
             "Žádná z potenciálních událostí " +
             "nenastane během zvoleného horizontu. " +
             "Pacient zůstává stabilní do jeho konce.";
   
         } else {
   
           const first = events[1];
   
           explanation =
             "První pozorovanou událostí je " +
             first.label.toLowerCase() +
             " v čase " +
             format(first.time, 2) +
             " roku.";
         }
   
       } else {
   
         if (events.length === 1) {
   
           explanation =
             "Během " +
             state.horizon +
             " let nedošlo ani k progresi, ani k úmrtí. " +
             "Pacient je na konci horizontu ve stabilním stavu.";
   
         } else if (hasProgressed(patient)) {
   
           explanation =
             "Nejdříve nastala progrese v čase " +
             format(patient.progressionTime, 2) +
             " roku. " +
             (
               hasDied(patient)
                 ? "Po progresi následovalo úmrtí v čase " +
                   format(patient.deathTime, 2) +
                   " roku."
                 : "Pacient zůstává na konci horizontu " +
                   "naživu ve stavu progrese."
             );
   
         } else {
   
           explanation =
             "Úmrtí ze stabilního stavu nastalo v čase " +
             format(patient.deathTime, 2) +
             " roku, dříve než potenciální progrese.";
         }
       }
   
       $("desWinnerText").textContent =
         explanation;
   
       renderPatientTimeline();
       renderPatientHistory(events);
     }
   
   
     // ======================================
     // 10. TABULKA HISTORIE PACIENTA
     // ======================================
   
     function renderPatientHistory(events) {
   
       const root =
         $("desHistory");
   
       root.replaceChildren();
   
       const shown =
         patientStep === 0
           ? events.slice(0, 1)
           : patientStep === 1
             ? events.slice(0, 2)
             : events;
   
       shown.forEach(event => {
   
         const row =
           document.createElement("div");
   
         row.className =
           "des-history-row";
   
         const time =
           document.createElement("strong");
   
         time.textContent =
           format(event.time, 2) + " r.";
   
         const description =
           document.createElement("span");
   
         description.textContent =
           event.label;
   
         row.append(time, description);
         root.append(row);
       });
   
       if (patientStep === 2) {
   
         const lastEvent =
           events[events.length - 1];
   
         if (lastEvent.type !== "death") {
   
           const row =
             document.createElement("div");
   
           row.className =
             "des-history-row";
   
           const time =
             document.createElement("strong");
   
           time.textContent =
             format(state.horizon, 2) + " r.";
   
           const description =
             document.createElement("span");
   
           description.textContent =
             "Konec modelového horizontu – " +
             "další vývoj není simulován.";
   
           row.append(time, description);
           root.append(row);
         }
       }
     }
   
   
     // ======================================
     // 11. VYTVOŘENÍ NOVÉHO PACIENTA
     // ======================================
   
     function newPatient() {
   
       patient =
         simulatePatient();
   
       patientStep = 2;
   
       renderPatient();
     }
   
   
     // ======================================
     // 12. SOUHRNNÉ VÝSLEDKY POPULACE
     // ======================================
   
     function cohortSummary() {
   
       const n = cohort.length;
   
       if (n === 0) return null;
   
       let alive = 0;
       let progressed = 0;
       let deaths = 0;
       let totalAliveTime = 0;
       let stableTime = 0;
       let progressTime = 0;
   
       for (const p of cohort) {
   
         const deathWithin =
           hasDied(p);
   
         const progressWithin =
           hasProgressed(p);
   
         if (!deathWithin) alive++;
         if (progressWithin) progressed++;
         if (deathWithin) deaths++;
   
         const endAlive =
           Math.min(
             p.deathTime,
             state.horizon
           );
   
         totalAliveTime += endAlive;
   
         stableTime +=
           Math.min(
             p.progressionTime,
             endAlive
           );
   
         if (progressWithin) {
   
           progressTime += Math.max(
             0,
             endAlive - p.progressionTime
           );
         }
       }
   
       return {
         n,
         alive,
         progressed,
         deaths,
         totalAliveTime,
         stableTime,
         progressTime,
         meanAliveTime: totalAliveTime / n
       };
     }
   
   
     // ======================================
     // 13. VÝVOJ KOHORTY V ČASE
     // ======================================
   
     function cohortTimeSeries() {
   
       const points = [];
       const steps = 100;
   
       for (let i = 0; i <= steps; i++) {
   
         const t =
           state.horizon * i / steps;
   
         let stable = 0;
         let progress = 0;
         let death = 0;
   
         for (const p of cohort) {
   
           const current =
             patientStateAt(p, t);
   
           if (current === "stable") {
             stable++;
           } else if (current === "progress") {
             progress++;
           } else {
             death++;
           }
         }
   
         points.push({
           t,
           stable,
           progress,
           death
         });
       }
   
       return points;
     }
   
   
     // ======================================
     // 14. GRAF POPULACE
     // ======================================
   
     function createCohortChart() {
   
       if (typeof Chart === "undefined") {
         return null;
       }
   
       return new Chart($("desCohortChart"), {
   
         type: "line",
   
         data: {
           datasets: [
             {
               label: "Stabilní",
               data: [],
               parsing: false,
               borderColor: "#307A85",
               backgroundColor: "rgba(48,122,133,.50)",
               borderWidth: 1.5,
               pointRadius: 0,
               tension: 0,
               fill: "origin"
             },
             {
               label: "Progrese",
               data: [],
               parsing: false,
               borderColor: "#D0A05B",
               backgroundColor: "rgba(208,160,91,.55)",
               borderWidth: 1.5,
               pointRadius: 0,
               tension: 0,
               fill: "-1"
             },
             {
               label: "Úmrtí",
               data: [],
               parsing: false,
               borderColor: "#8A95A3",
               backgroundColor: "rgba(138,149,163,.38)",
               borderWidth: 1.5,
               pointRadius: 0,
               tension: 0,
               fill: "-1"
             }
           ]
         },
   
         options: {
   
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
                   return items.length
                     ? "Čas: " +
                       format(items[0].parsed.x, 2) +
                       " roku"
                     : "";
                 },
   
                 label(item) {
   
                   const total =
                     cohort.length;
   
                   const row =
                     cohortSeriesCache[item.dataIndex];
   
                   if (!row || total === 0) {
                     return "";
                   }
   
                   const counts = [
                     row.stable,
                     row.progress,
                     row.death
                   ];
   
                   return (
                     item.dataset.label +
                     ": " +
                     percent(
                       counts[item.datasetIndex] / total
                     )
                   );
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
                 text: "Podíl kohorty (%)"
               },
   
               ticks: {
                 callback: value => value + " %"
               }
             }
           }
         }
       });
     }
   
     let cohortSeriesCache = [];
   
   
     // ======================================
     // 15. VYKRESLENÍ GRAFU
     // ======================================
   
     function renderCohortChart() {
   
       if (!cohortChart) return;
   
       const rows =
         cohortTimeSeries();
   
       cohortSeriesCache = rows;
   
       const n = cohort.length;
   
       const dataStable = [];
       const dataProgressUpper = [];
       const dataAll = [];
   
       for (const row of rows) {
   
         dataStable.push({
           x: row.t,
           y: 100 * row.stable / n
         });
   
         dataProgressUpper.push({
           x: row.t,
           y: 100 * (
             row.stable + row.progress
           ) / n
         });
   
         dataAll.push({
           x: row.t,
           y: 100
         });
       }
   
       const sets =
         cohortChart.data.datasets;
   
       sets[0].data =
         dataStable;
   
       sets[1].data =
         dataProgressUpper;
   
       sets[2].data =
         dataAll;
   
       cohortChart.options.scales.x.max =
         state.horizon;
   
       cohortChart.update();
     }
   
   
     // ======================================
     // 16. UKÁZKA INDIVIDUÁLNÍCH HISTORIÍ
     // ======================================
   
     function renderPatientRows() {
   
       const root =
         $("desPatientRows");
   
       root.replaceChildren();
   
       const count =
         Math.min(12, cohort.length);
   
       for (let i = 0; i < count; i++) {
   
         const p = cohort[i];
   
         const row =
           document.createElement("div");
   
         row.className =
           "des-patient-row";
   
         const label =
           document.createElement("span");
   
         label.textContent =
           "P" + (i + 1);
   
         const bar =
           document.createElement("div");
   
         bar.className =
           "des-patient-bar";
   
         const stableEnd =
           Math.min(
             state.horizon,
             p.progressionTime,
             p.deathTime
           );
   
         const aliveEnd =
           Math.min(
             state.horizon,
             p.deathTime
           );
   
         const progressLength =
           Math.max(
             0,
             aliveEnd - p.progressionTime
           );
   
         const stableSegment =
           document.createElement("span");
   
         stableSegment.className =
           "stable";
   
         stableSegment.style.width =
           100 * stableEnd / state.horizon + "%";
   
         bar.append(stableSegment);
   
         if (progressLength > 0) {
   
           const progressSegment =
             document.createElement("span");
   
           progressSegment.className =
             "progress";
   
           progressSegment.style.width =
             100 * progressLength / state.horizon + "%";
   
           bar.append(progressSegment);
         }
   
         const description =
           "Pacient " + (i + 1) +
           ": " +
           (
             hasProgressed(p)
               ? "progrese v " +
                 format(p.progressionTime, 2) +
                 " roku; "
               : "bez progrese; "
           ) +
           (
             hasDied(p)
               ? "úmrtí v " +
                 format(p.deathTime, 2) +
                 " roku."
               : "na konci horizontu naživu."
           );
   
         row.title = description;
   
         row.append(label, bar);
   
         root.append(row);
       }
     }
   
   
     // ======================================
     // 17. VÝSTUPY POPULACE
     // ======================================
   
     function renderCohort() {
   
       const summary =
         cohortSummary();
   
       if (!summary) return;
   
       $("desAlive").textContent =
         summary.alive +
         " (" +
         percent(summary.alive / summary.n) +
         ")";
   
       $("desProgressed").textContent =
         summary.progressed +
         " (" +
         percent(summary.progressed / summary.n) +
         ")";
   
       $("desDeaths").textContent =
         summary.deaths +
         " (" +
         percent(summary.deaths / summary.n) +
         ")";
   
       $("desMeanAliveTime").textContent =
         format(summary.meanAliveTime, 2) +
         " roku";
   
       $("desCohortExplanation").textContent =
         "V této simulaci " +
         summary.n +
         " pacientů činí průměrný čas naživu " +
         format(summary.meanAliveTime, 2) +
         " roku na pacienta. " +
         "Změna vstupních hazardů ovlivňuje " +
         "rozdělení časů událostí; při novém " +
         "spuštění se výsledky mohou lišit " +
         "také vlivem náhodného výběru.";
   
       renderCohortChart();
       renderPatientRows();
     }
   
   
     // ======================================
     // 18. SPUŠTĚNÍ SIMULACE KOHORTY
     // ======================================
   
     function runCohort() {
   
       const n =
         state.cohort;
   
       cohort = [];
   
       for (let i = 0; i < n; i++) {
   
         cohort.push(
           simulatePatient()
         );
       }
   
       renderCohort();
     }
   
   
     // ======================================
     // 19. ZMĚNA PARAMETRŮ
     // ======================================
   
     function parametersChanged() {
   
       readInputs();
       renderInputs();
   
       // Nové parametry mění rozdělení,
       // ze kterého losujeme časy.
       // Proto generujeme nové realizace.
   
       newPatient();
       runCohort();
     }
   
   
     // ======================================
     // 20. VÝCHOZÍ NASTAVENÍ
     // ======================================
   
     function resetDefaults() {
   
       state.pProgress =
         defaults.pProgress;
   
       state.pDeathStable =
         defaults.pDeathStable;
   
       state.pDeathProgress =
         defaults.pDeathProgress;
   
       state.hr =
         defaults.hr;
   
       state.treated =
         false;
   
       state.horizon =
         defaults.horizon;
   
       $("desProgress").value =
         100 * state.pProgress;
   
       $("desDeathStable").value =
         100 * state.pDeathStable;
   
       $("desDeathProgress").value =
         100 * state.pDeathProgress;
   
       $("desHR").value =
         state.hr;
   
       $("desTreated").checked =
         false;
   
       $("desHorizon").value =
         state.horizon;
   
       parametersChanged();
     }
   
   
     // ======================================
     // 21. OVLÁDACÍ PRVKY
     // ======================================
   
     function initializeControls() {
   
       [
         "desProgress",
         "desDeathStable",
         "desDeathProgress",
         "desHR",
         "desHorizon"
       ].forEach(id => {
   
         $(id).addEventListener(
           "change",
           parametersChanged
         );
       });
   
       $("desTreated").addEventListener(
         "change",
         parametersChanged
       );
   
       $("desCohortSize").addEventListener(
         "change",
         parametersChanged
       );
   
       $("desReset").addEventListener(
         "click",
         resetDefaults
       );
   
       $("desNewPatient").addEventListener(
         "click",
         newPatient
       );
   
       $("desReplayPatient").addEventListener(
         "click",
         () => {
   
           if (patientStep === 2) {
             patientStep = 0;
           } else {
             patientStep++;
           }
   
           renderPatient();
         }
       );
   
       $("desPatientFull").addEventListener(
         "click",
         () => {
   
           patientStep = 2;
   
           renderPatient();
         }
       );
   
       $("desRunCohort").addEventListener(
         "click",
         runCohort
       );
     }
   
   
     // ======================================
     // 22. SPUŠTĚNÍ
     // ======================================
   
     function initialize() {
   
       initializeControls();
   
       readInputs();
       renderInputs();
   
       if (typeof Chart !== "undefined") {
   
         try {
   
           cohortChart =
             createCohortChart();
   
         } catch (error) {
   
           console.error(
             "DES: Chyba při vytváření grafu.",
             error
           );
         }
   
       } else {
   
         console.warn(
           "DES: Není dostupná knihovna Chart.js."
         );
       }
   
       newPatient();
       runCohort();
   
       console.info(
         "HTA Probability Lab – DES 1.0"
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
   