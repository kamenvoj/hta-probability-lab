
/* ==========================================
   HTA PROBABILITY LAB
   KAPLAN–MEIER – SESTAVENÍ 1.2

   Nové:
   - chronologické kroky událostí i cenzorování
   - značky cenzorování během stavby křivky
   - zvýraznění pacientů na časové ose
   - kompletní tabulka pozorování
   - správné zpracování shodných časů
   ========================================== */

   "use strict";

   (() => {
   
     const $ = id => document.getElementById(id);
   
     const TOTAL = 24;
   
     const fmt = (value, digits = 1) =>
       value.toLocaleString("cs-CZ", {
         minimumFractionDigits: digits,
         maximumFractionDigits: digits
       });
   
     const pct = value =>
       fmt(value * 100, 1) + " %";
   
   
     // ======================================
     // 1. PACIENTSKÁ DATA
     // ======================================
   
     const defaultPatients = [
       { t: 5,  event: true  },
       { t: 9,  event: false },
       { t: 12, event: true  },
       { t: 15, event: false },
       { t: 18, event: true  },
       { t: 20, event: false },
       { t: 22, event: true  },
       { t: 24, event: false }
     ];
   
     const copyPatients = data =>
       data.map(p => ({ ...p }));
   
     let patients = copyPatients(defaultPatients);
   
     // timeline obsahuje události i cenzorování.
     // kmSteps obsahuje pouze kroky s událostmi.
   
     let timeline = [];
     let kmSteps = [];
   
     // Počet již zpracovaných kroků.
     // 0 = začátek sledování.
   
     let step = 0;
   
     let buildChart = null;
     let readChart = null;
   
   
     // ======================================
     // 2. CHRONOLOGIE POZOROVÁNÍ
     // ======================================
   
     /*
        Pro každý odlišný čas sestavíme:
   
        1. Události, pokud nastaly.
        2. Cenzorování, pokud nastalo.
   
        Je-li více událostí ve stejném čase,
        zpracujeme je společně jako jeden KM pokles.
   
        Je-li více cenzorování ve stejném čase,
        zpracujeme je společně jako jeden
        zobrazovací krok.
   
        Při shodném čase jsou všichni pacienti,
        kteří jsou cenzorováni právě v tomto čase,
        stále zahrnuti do rizikové množiny pro
        události nastalé v témže čase.
     */
   
     function calculateTimeline(data) {
   
       const times = [
         ...new Set(data.map(p => p.t))
       ].sort((a, b) => a - b);
   
       let survival = 1;
   
       const rows = [];
   
       for (const time of times) {
   
         const eventIndices = [];
         const censorIndices = [];
   
         data.forEach((p, index) => {
   
           if (p.t !== time) return;
   
           if (p.event) {
             eventIndices.push(index);
           } else {
             censorIndices.push(index);
           }
         });
   
         // Riziková množina těsně před
         // zpracováním tohoto času.
   
         const nAtTime =
           data.filter(p => p.t >= time).length;
   
         // ---- UDÁLOSTI ----
   
         if (eventIndices.length > 0) {
   
           const d = eventIndices.length;
   
           const before = survival;
   
           survival *= 1 - d / nAtTime;
   
           rows.push({
             time,
             type: "event",
             count: d,
             atRisk: nAtTime,
             before,
             survival,
             patientIndices: eventIndices
           });
         }
   
         // ---- CENZOROVÁNÍ ----
   
         if (censorIndices.length > 0) {
   
           // Pokud v tomtéž čase nastaly
           // události, ty již byly zpracovány.
   
           const nBeforeCensor =
             nAtTime - eventIndices.length;
   
           rows.push({
             time,
             type: "censor",
             count: censorIndices.length,
             atRisk: nBeforeCensor,
             before: survival,
             survival,
             patientIndices: censorIndices
           });
         }
       }
   
       return rows;
     }
   
   
     // ======================================
     // 3. KM VÝPOČTY
     // ======================================
   
     function survivalAt(time) {
   
       let value = 1;
   
       for (const row of kmSteps) {
   
         if (row.time > time) break;
   
         value = row.survival;
       }
   
       return value;
     }
   
     function getMedian() {
   
       const crossing =
         kmSteps.find(row => row.survival <= 0.5);
   
       return crossing
         ? fmt(crossing.time, 0) + " měs."
         : "Nedosažen";
     }
   
     function calculateRMST(time) {
   
       let previousTime = 0;
       let previousSurvival = 1;
       let area = 0;
   
       for (const row of kmSteps) {
   
         if (row.time > time) break;
   
         area +=
           (row.time - previousTime) *
           previousSurvival;
   
         previousTime = row.time;
         previousSurvival = row.survival;
       }
   
       area +=
         (time - previousTime) *
         previousSurvival;
   
       return area;
     }
   
     function getRiskSetAfter(time) {
   
       return patients.filter(
         patient => patient.t > time
       ).length;
     }
   
   
     // ======================================
     // 4. BODY SCHODOVITÉ KŘIVKY
     // ======================================
   
     /*
        Graf stavíme pouze do času
        posledního zpracovaného kroku.
   
        Cenzorování vytvoří vodorovný
        úsek a samostatnou značku.
   
        Událost vytvoří svislý pokles.
     */
   
     function makeStepPoints(processedSteps, complete) {
   
       const points = [
         { x: 0, y: 100 }
       ];
   
       let currentTime = 0;
       let currentSurvival = 100;
   
       for (const row of timeline.slice(0, processedSteps)) {
   
         if (row.time > currentTime) {
   
           points.push({
             x: row.time,
             y: currentSurvival
           });
   
           currentTime = row.time;
         }
   
         if (row.type === "event") {
   
           currentSurvival =
             row.survival * 100;
   
           points.push({
             x: row.time,
             y: currentSurvival
           });
         }
   
         // Při cenzorování není nový
         // svislý pokles přidáván.
       }
   
       // Za posledním pozorovaným časem KM křivku neprodlužujeme.
       if (complete && currentTime < Math.max(...patients.map(p => p.t))) {
   
         points.push({
           x: Math.max(...patients.map(p => p.t)),
           y: currentSurvival
         });
       }
   
       return points;
     }
   
   
     // ======================================
     // 5. ZNAČKY CENZOROVÁNÍ
     // ======================================
   
     function makeCensorPoints(processedSteps) {
   
       const rows =
         timeline.slice(0, processedSteps);
   
       const result = [];
   
       for (const row of rows) {
   
         if (row.type !== "censor") continue;
   
         // Každého pacienta lze vykreslit
         // samostatným symbolem. Při stejném
         // čase se značky mohou překrývat.
   
         for (let i = 0; i < row.count; i++) {
   
           result.push({
             x: row.time,
             y: row.survival * 100
           });
         }
       }
   
       return result;
     }
   
   
     // ======================================
     // 6. VÝBĚR PRÁVĚ ZPRACOVÁVANÝCH
     //    PACIENTŮ
     // ======================================
   
     function currentPatientIndices() {
   
       if (step === 0) return [];
   
       return timeline[step - 1].patientIndices;
     }
   
     function highlightPatients() {
   
       const active =
         new Set(currentPatientIndices());
   
       document.querySelectorAll(
         ".sv-patient"
       ).forEach((element, index) => {
   
         element.classList.toggle(
           "sv-current",
           active.has(index)
         );
       });
     }
   
   
     // ======================================
     // 7. PACIENTSKÉ ČASOVÉ OSY
     // ======================================
   
     function renderPatients() {
   
       const root = $("svPatients");
   
       root.replaceChildren();
   
       patients.forEach((patient, index) => {
   
         const row =
           document.createElement("div");
   
         row.className = "sv-patient";
   
         const label =
           document.createElement("label");
   
         label.textContent = "P" + (index + 1);
   
         const track =
           document.createElement("div");
   
         track.className =
           "sv-track" +
           (patient.event ? "" : " censored");
   
         track.style.setProperty(
           "--width",
           (patient.t / TOTAL * 100) + "%"
         );
   
         track.setAttribute(
           "aria-hidden",
           "true"
         );
   
         const time =
           document.createElement("input");
   
         time.type = "number";
         time.min = "1";
         time.max = String(TOTAL);
         time.step = "1";
         time.value = patient.t;
   
         time.setAttribute(
           "aria-label",
           "Čas pacienta " +
           (index + 1) +
           " v měsících"
         );
   
         time.addEventListener("change", () => {
   
           const value =
             Number(time.value);
   
           if (Number.isFinite(value)) {
   
             patient.t = Math.max(
               1,
               Math.min(
                 TOTAL,
                 Math.round(value)
               )
             );
           }
   
           refresh();
         });
   
         const type =
           document.createElement("select");
   
         type.setAttribute(
           "aria-label",
           "Stav pacienta " + (index + 1)
         );
   
         [
           ["event", "Událost"],
           ["censor", "Cenzorován"]
         ].forEach(([value, text]) => {
   
           const option =
             document.createElement("option");
   
           option.value = value;
           option.textContent = text;
   
           type.append(option);
         });
   
         type.value =
           patient.event
             ? "event"
             : "censor";
   
         type.addEventListener("change", () => {
   
           patient.event =
             type.value === "event";
   
           refresh();
         });
   
         row.append(
           label,
           track,
           time,
           type
         );
   
         root.append(row);
       });
   
       highlightPatients();
     }
   
   
     // ======================================
     // 8. TABULKA VŠECH KROKŮ
     // ======================================
   
     function renderTimelineTable() {
   
       const tbody = $("svKMRows");
   
       tbody.replaceChildren();
   
       timeline.forEach((row, index) => {
   
         const tr =
           document.createElement("tr");
   
         if (row.type === "censor") {
           tr.classList.add("sv-censor-row");
         }
   
         if (index === step - 1) {
           tr.classList.add("sv-current-row");
         }
   
         const typeText =
           row.type === "event"
             ? "Událost"
             : "Cenzor.";
   
         const values = [
           row.time,
           typeText,
           row.atRisk,
           row.type === "event" ? row.count : 0,
           row.type === "censor" ? row.count : 0,
           pct(row.survival)
         ];
   
         values.forEach(value => {
   
           const td =
             document.createElement("td");
   
           td.textContent = value;
   
           tr.append(td);
         });
   
         tbody.append(tr);
       });
     }
   
   
     // ======================================
     // 9. VYSVĚTLENÍ AKTUÁLNÍHO KROKU
     // ======================================
   
     function renderStepExplanation() {
   
       const indicator =
         $("svStepIndicator");
   
       const heading =
         $("svStepHeading");
   
       const explanation =
         $("svStepText");
   
       const formula =
         $("svStepFormula");
   
       $("svPrev").disabled =
         step === 0;
   
       $("svNext").disabled =
         step === timeline.length;
   
       indicator.classList.remove("censor");
   
       if (step === 0) {
   
         indicator.textContent =
           "Krok 0 z " +
           timeline.length +
           " · Začátek sledování";
   
         heading.textContent =
           "Přežití začíná na 100 %";
   
         explanation.textContent =
           "Na začátku je všech " +
           patients.length +
           " pacientů v riziku. " +
           "Zatím nebyla zpracována " +
           "žádná událost ani cenzorování.";
   
         formula.textContent =
           "Ŝ(0) = 100 %. " +
           "Klikněte na Další krok.";
   
         return;
       }
   
       const row =
         timeline[step - 1];
   
       const patientLabels =
         row.patientIndices
           .map(index => "P" + (index + 1))
           .join(", ");
   
       const prefix =
         "Krok " +
         step +
         " z " +
         timeline.length +
         " · " +
         row.time +
         ". měsíc";
   
       if (row.type === "event") {
   
         indicator.textContent =
           prefix + " · Událost";
   
         heading.textContent =
           row.count === 1
             ? "Nastala sledovaná událost"
             : "Nastalo " +
               row.count +
               " událostí ve stejném čase";
   
         explanation.textContent =
           "Pacient" +
           (row.count > 1 ? "i " : " ") +
           patientLabels +
           ". Těsně před událostí bylo v riziku " +
           row.atRisk +
           " osob. " +
           "Křivka nyní klesá na " +
           pct(row.survival) +
           ".";
   
         formula.textContent =
           pct(row.before) +
           " × (1 − " +
           row.count +
           "/" +
           row.atRisk +
           ") = " +
           pct(row.survival) +
           ". Pokles odpovídá " +
           row.count +
           " události" +
           (row.count === 1 ? "." : "em ve stejném čase.");
   
       } else {
   
         indicator.classList.add("censor");
   
         indicator.textContent =
           prefix + " · Cenzorování";
   
         heading.textContent =
           row.count === 1
             ? "Pacient byl cenzorován"
             : "Nastalo více cenzorování";
   
         explanation.textContent =
           "Pacient" +
           (row.count > 1 ? "i " : " ") +
           patientLabels +
           ". Křivka zůstává na " +
           pct(row.survival) +
           ". Po tomto kroku bude v riziku pro " +
           "následující časy o " +
           row.count +
           " osob" +
           (row.count === 1 ? "u" : "") +
           " méně.";
   
         formula.textContent =
           "Cenzorování: " +
           pct(row.before) +
           " → " +
           pct(row.survival) +
           ". Odhad přežití se nemění. " +
           "Počet v riziku po cenzorování: " +
           (row.atRisk - row.count) +
           ".";
       }
     }
   
   
     // ======================================
     // 10. VYTVOŘENÍ GRAFŮ
     // ======================================
   
     const selectedTimePlugin = {
   
       id: "svSelectedTime",
   
       afterDatasetsDraw(chart) {
   
         if (!chart.$selectedTimeEnabled) return;
   
         const selectedTime =
           Number($("svReadTime").value);
   
         const xScale =
           chart.scales.x;
   
         const area =
           chart.chartArea;
   
         if (!xScale || !area) return;
   
         const x =
           xScale.getPixelForValue(selectedTime);
   
         const ctx =
           chart.ctx;
   
         ctx.save();
   
         ctx.strokeStyle =
           "rgba(23,52,82,.50)";
   
         ctx.lineWidth = 1.5;
         ctx.setLineDash([5, 5]);
   
         ctx.beginPath();
         ctx.moveTo(x, area.top);
         ctx.lineTo(x, area.bottom);
         ctx.stroke();
   
         ctx.restore();
       }
     };
   
   
     function createChart(id, interactive) {
   
       if (typeof Chart === "undefined") {
         return null;
       }
   
       const chart =
         new Chart($(id), {
   
           type: "line",
   
           plugins: [
             selectedTimePlugin
           ],
   
           data: {
   
             datasets: [
   
               {
                 label: "KM přežití",
                 data: [],
                 parsing: false,
                 borderColor: "#307A85",
                 backgroundColor:
                   "rgba(48,122,133,.11)",
                 borderWidth: 3,
                 pointRadius: 0,
                 tension: 0,
                 fill: false
               },
   
               {
                 label: "Cenzorování",
                 data: [],
                 parsing: false,
                 showLine: false,
                 pointStyle: "crossRot",
                 pointRadius: 6,
                 pointHoverRadius: 7,
                 pointBorderWidth: 2,
                 pointBorderColor: "#D0A05B",
                 pointBackgroundColor: "#D0A05B"
               },
   
               {
                 label: "Vybraný čas",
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
                   filter(item) {
   
                     return interactive
                       ? true
                       : item.datasetIndex < 2;
                   }
                 }
               },
   
               tooltip: {
   
                 callbacks: {
   
                   title(items) {
   
                     if (!items.length) return "";
   
                     return (
                       fmt(items[0].parsed.x, 0) +
                       ". měsíc"
                     );
                   },
   
                   label(item) {
   
                     return (
                       item.dataset.label +
                       ": " +
                       fmt(item.parsed.y, 1) +
                       " %"
                     );
                   }
                 }
               }
             },
   
             onClick(event, items, chartInstance) {
   
               if (!interactive) return;
   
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
                     TOTAL,
                     Math.round(time)
                   )
                 );
   
               $("svReadTime").value =
                 String(selected);
   
               updateReading();
             },
   
             scales: {
   
               x: {
                 type: "linear",
                 min: 0,
                 max: TOTAL,
   
                 title: {
                   display: true,
                   text: "Čas (měsíce)"
                 },
   
                 ticks: {
                   stepSize: 6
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
           }
         });
   
       chart.$selectedTimeEnabled =
         interactive;
   
       return chart;
     }
   
   
     // ======================================
     // 11. GRAF POSTUPNÉHO SESTAVOVÁNÍ
     // ======================================
   
     function updateBuildChart() {
   
       if (!buildChart) return;
   
       const complete =
         step === timeline.length;
   
       buildChart.data.datasets[0].data =
         makeStepPoints(step, complete);
   
       buildChart.data.datasets[1].data =
         makeCensorPoints(step);
   
       buildChart.data.datasets[2].data = [];
   
       buildChart.update();
     }
   
   
     // ======================================
     // 12. POSTUPNÉ KROKOVÁNÍ
     // ======================================
   
     function renderStep() {
   
       renderStepExplanation();
   
       renderTimelineTable();
   
       highlightPatients();
   
       updateBuildChart();
     }
   
   
     // ======================================
     // 13. KOMPLETNÍ KM KŘIVKA
     // ======================================
   
     function updateReadChart(time) {
   
       if (!readChart) return;
   
       readChart.data.datasets[0].data =
         makeStepPoints(
           timeline.length,
           true
         );
   
       readChart.data.datasets[1].data =
         makeCensorPoints(
           timeline.length
         );
   
       readChart.data.datasets[2].data = [
         {
           x: time,
           y: survivalAt(time) * 100
         }
       ];
   
       readChart.update();
     }
   
   
     // ======================================
     // 14. ODEČÍTÁNÍ V ČASE
     // ======================================
   
     function updateReading() {
   
       const lastObserved = Math.max(...patients.map(p => p.t));
       $("svReadTime").max = String(lastObserved);
       const time = Math.min(lastObserved, Number($("svReadTime").value));
       $("svReadTime").value = String(time);
   
       const survival =
         survivalAt(time);
   
       const risk =
         1 - survival;
   
       const events =
         patients.filter(p => p.event).length;
   
       const censored =
         patients.length - events;
   
       const remaining =
         getRiskSetAfter(time);
   
       const area =
         calculateRMST(time);
   
       $("svReadTimeLabel").textContent =
         time + " měsíců";
   
       $("svSurvival").textContent =
         pct(survival);
   
       $("svRisk").textContent =
         pct(risk);
   
       $("svMedian").textContent =
         getMedian();
   
       $("svAtRisk").textContent =
         String(remaining);
   
       $("svCounts").textContent =
         events + " / " + censored;
   
       $("svRMST").textContent =
         fmt(area, 2) + " měs.";
   
       $("svReadingText").textContent =
         "Do " +
         time +
         ". měsíce je odhad přežití bez události " +
         pct(survival) +
         " a odhad kumulativního rizika " +
         pct(risk) +
         ". Těsně po tomto čase zůstává v riziku " +
         remaining +
         " osob. RMST do vybraného času činí " +
         fmt(area, 2) +
         " měsíce bez události.";
   
       updateReadChart(time);
     }
   
   

     // Počet v riziku před časem: praktická pomůcka ke KM grafu.
     function renderAtRiskSummary(){
       const root=document.getElementById('hta-km-at-risk');
       if(!root)return;
       const times=[0,6,12,18,24].filter(t=>t<=Math.max(...patients.map(p=>p.t)));
       root.replaceChildren();
       const table=document.createElement('table');
       const head=document.createElement('tr');
       ['Čas (měsíce)',...times.map(t=>String(t))].forEach(v=>{let th=document.createElement('th');th.textContent=v;head.append(th)});
       table.append(head);
       const row=document.createElement('tr');let td=document.createElement('td');td.textContent='Počet v riziku';row.append(td);
       times.forEach(t=>{let x=document.createElement('td');x.textContent=String(patients.filter(p=>p.t>=t).length);row.append(x);});
       table.append(row);root.append(table);
     }

     // ======================================
     // 15. OBNOVENÍ VÝPOČTU
     // ======================================
   
     function refresh() {
   
       timeline =
         calculateTimeline(patients);
   
       kmSteps =
         timeline.filter(
           row => row.type === "event"
         );
   
       // Po změně pacientských dat začínáme
       // znovu, aby kroky odpovídaly
       // aktuálnímu chronologickému pořadí.
   
       step = 0;
   
       renderPatients();
       renderStep();
       renderAtRiskSummary();
       updateReading();
     }
   
   
     // ======================================
     // 16. KONTEXTOVÁ NAVIGACE Z HR
     // ======================================
   
     function initializeReturn() {
   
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
   
       const hazardLink =
         "survival-hazard.html?" +
         keep.toString() +
         "#hazard";
   
       $("svHazardLink").href =
         hazardLink;
   
       $("svHazardNext").href =
         hazardLink;
     }
   
   
     // ======================================
     // 17. OVLÁDACÍ PRVKY
     // ======================================
   
     function initializeControls() {
   
       $("svPrev").addEventListener(
         "click",
         () => {
   
           step = Math.max(
             0,
             step - 1
           );
   
           renderStep();
         }
       );
   
       $("svNext").addEventListener(
         "click",
         () => {
   
           step = Math.min(
             timeline.length,
             step + 1
           );
   
           renderStep();
         }
       );
   
       $("svAll").addEventListener(
         "click",
         () => {
   
           step = timeline.length;
   
           renderStep();
         }
       );
   
       $("svReadTime").addEventListener(
         "input",
         updateReading
       );
   
       $("svResetPatients").addEventListener(
         "click",
         () => {
   
           patients =
             copyPatients(defaultPatients);
   
           refresh();
         }
       );
   
       $("svNoMedian").addEventListener(
         "click",
         () => {
   
           // Pouze dvě časné události.
           // Ostatní pacienti jsou cenzorováni.
   
           patients =
             copyPatients(defaultPatients)
               .map((patient, index) => ({
                 ...patient,
                 event: index === 0 || index === 2
               }));
   
           refresh();
         }
       );
     }
   
   
     // ======================================
     // 18. SPUŠTĚNÍ
     // ======================================
   
     function initialize() {
   
       try {
   
         buildChart =
           createChart(
             "svBuildChart",
             false
           );
   
         readChart =
           createChart(
             "svReadChart",
             true
           );
   
       } catch (error) {
   
         console.error(
           "KM: Nepodařilo se vytvořit grafy.",
           error
         );
       }
   
       initializeControls();
   
       initializeReturn();
   
       refresh();
   
       if (!buildChart || !readChart) {
   
         console.warn(
           "Kaplan–Meier: Pro vykreslení " +
           "grafů je nutná knihovna Chart.js."
         );
       }
   
       console.info(
         "HTA Probability Lab – Kaplan–Meier 1.2"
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
   