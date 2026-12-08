
/* ============================================
   HTA PROBABILITY LAB
   MODUL 06 – GRAFICKÁ ZADÁNÍ
   scenarios-charts.js – verze 1.0

   SVG grafy bez externí knihovny.

   Podporované identifikátory:
   - km-median
   - extrapolation
   ============================================ */

   "use strict";

   window.HTAScenariosCharts = (() => {
   
       const NS = "http://www.w3.org/2000/svg";
   
       const COLORS = {
           navy: "#173452",
           teal: "#307A85",
           amber: "#D0A05B",
           purple: "#7465A3",
           grey: "#82929B",
           grid: "#DFE7EA"
       };
   
       // ======================================
       // SVG POMOCNÉ FUNKCE
       // ======================================
   
       function svgElement(name, attributes = {}) {
   
           const el = document.createElementNS(NS, name);
   
           Object.entries(attributes).forEach(
               ([key, value]) => {
                   el.setAttribute(key, String(value));
               }
           );
   
           return el;
       }
   
       function text(parent, x, y, value, attributes = {}) {
   
           const el = svgElement("text", {
               x,
               y,
               fill: COLORS.navy,
               "font-size": 12,
               ...attributes
           });
   
           el.textContent = value;
   
           parent.append(el);
   
           return el;
       }
   
       function line(parent, x1, y1, x2, y2, attributes = {}) {
   
           const el = svgElement("line", {
               x1,
               y1,
               x2,
               y2,
               stroke: COLORS.grid,
               "stroke-width": 1,
               ...attributes
           });
   
           parent.append(el);
   
           return el;
       }
   
       function path(parent, d, attributes = {}) {
   
           const el = svgElement("path", {
               d,
               fill: "none",
               ...attributes
           });
   
           parent.append(el);
   
           return el;
       }
   
   
       // ======================================
       // ZÁKLADNÍ PLOCHA GRAFU
       // ======================================
   
       function createPlot(maxTime, title, yLabel = "Přežití S(t)", xLabel = "Čas (roky)") {
   
           const width = 660;
           const height = 295;
   
           const area = {
               left: 58,
               right: 635,
               top: 28,
               bottom: 248
           };
   
           const svg = svgElement("svg", {
               viewBox: `0 0 ${width} ${height}`,
               role: "img",
               "aria-label": title,
               preserveAspectRatio: "xMidYMid meet"
           });
   
           const x = t =>
               area.left +
               (t / maxTime) *
               (area.right - area.left);
   
           const y = survival =>
               area.bottom -
               survival *
               (area.bottom - area.top);
   
           // Vodorovné pomocné čáry
           [0, 0.25, 0.5, 0.75, 1].forEach(value => {
   
               line(
                   svg,
                   area.left,
                   y(value),
                   area.right,
                   y(value),
                   {
                       stroke: COLORS.grid
                   }
               );
   
               text(
                   svg,
                   area.left - 10,
                   y(value) + 4,
                   Math.round(value * 100) + " %",
                   {
                       "text-anchor": "end",
                       "font-size": 11,
                       fill: COLORS.grey
                   }
               );
           });
   
           // Svislé pomocné čáry
           const tickStep = maxTime > 30 ? Math.ceil(maxTime / 10) :
                         maxTime > 15 ? Math.ceil(maxTime / 8) : 1;
        for (let t = 0; t <= maxTime; t += tickStep) {
   
               line(
                   svg,
                   x(t),
                   area.top,
                   x(t),
                   area.bottom,
                   {
                       "stroke-opacity": 0.45
                   }
               );
   
               text(
                   svg,
                   x(t),
                   area.bottom + 19,
                   String(t),
                   {
                       "text-anchor": "middle",
                       "font-size": 11,
                       fill: COLORS.grey
                   }
               );
           }
   
           // Osy
           line(
               svg,
               area.left,
               area.top,
               area.left,
               area.bottom,
               {
                   stroke: COLORS.navy,
                   "stroke-width": 1.5
               }
           );
   
           line(
               svg,
               area.left,
               area.bottom,
               area.right,
               area.bottom,
               {
                   stroke: COLORS.navy,
                   "stroke-width": 1.5
               }
           );
   
           text(
               svg,
               (area.left + area.right) / 2,
               height - 14,
               xLabel,
               {
                   "font-size": 12,
                   "text-anchor": "middle"
               }
           );
   
           text(
               svg,
               area.left,
               15,
               yLabel,
               {
                   "font-size": 12,
                   "font-weight": 700
               }
           );
   
           return {
               svg,
               area,
               x,
               y
           };
       }
   
   
       // ======================================
       // VÝKRES SPOJITÉ KŘIVKY
       // ======================================
   
       function drawCurve(plot, fn, maxTime, color) {
   
           const n = 180;
           const parts = [];
   
           for (let i = 0; i <= n; i++) {
   
               const t = maxTime * i / n;
   
               const value = Math.min(
                   1,
                   Math.max(0, fn(t))
               );
   
               parts.push(
                   (i === 0 ? "M" : "L") +
                   plot.x(t).toFixed(2) +
                   " " +
                   plot.y(value).toFixed(2)
               );
           }
   
           path(
               plot.svg,
               parts.join(" "),
               {
                   stroke: color,
                   "stroke-width": 2.8,
                   "stroke-linecap": "round",
                   "stroke-linejoin": "round"
               }
           );
       }
   
   
       // ======================================
       // KAPLANOVA–MEIEROVA KŘIVKA
       // ======================================
   
       function drawKM() {
   
           const plot = createPlot(
               6,
               "Kaplanova–Meierova křivka s poklesem pod 50 % v pátém roce"
           );
   
           const points = [
               [0, 1.00],
               [1, 0.90],
               [2, 0.80],
               [3, 0.65],
               [4, 0.55],
               [5, 0.45],
               [6, 0.35]
           ];
   
           let d =
               `M ${plot.x(0)} ${plot.y(1)}`;
   
           for (let i = 1; i < points.length; i++) {
   
               const [time, value] = points[i];
   
               const previous = points[i - 1][1];
   
               d +=
                   ` L ${plot.x(time)} ${plot.y(previous)}` +
                   ` L ${plot.x(time)} ${plot.y(value)}`;
           }
   
           // Hranice mediánu
           line(
               plot.svg,
               plot.x(0),
               plot.y(0.5),
               plot.x(6),
               plot.y(0.5),
               {
                   stroke: COLORS.amber,
                   "stroke-width": 1.8,
                   "stroke-dasharray": "6 5"
               }
           );
   
           path(
               plot.svg,
               d,
               {
                   stroke: COLORS.teal,
                   "stroke-width": 3.2,
                   "stroke-linejoin": "round"
               }
           );
   
           text(
               plot.svg,
               plot.x(6) - 6,
               plot.y(0.5) - 8,
               "50 %",
               {
                   "text-anchor": "end",
                   fill: COLORS.amber,
                   "font-weight": 700
               }
           );
   
           return {
               svg: plot.svg,
               caption:
                   "Syntetická KM křivka. Všimněte si prvního poklesu pod 50 %."
           };
       }
   
   
       // ======================================
       // EXTRAPOLACE PŘEŽITÍ
       // ======================================
   
       function drawExtrapolation() {
   
           const horizon = 10;
   
           const plot = createPlot(
               horizon,
               "Tři hypotetické extrapolace se stejným přežitím ve třetím roce"
           );
   
           const studyEnd = 3;
           const survivalAtEnd = 0.58;
   
           const h3 = -Math.log(survivalAtEnd);
   
           // Ilustrační matematické scénáře
           // ukotvené v S(3) = 0,58.
           //
           // Není prováděn statistický fit.
           // Nejde o identifikaci konkrétních
           // statisticky odhadnutých modelů.
   
           const modelA = t =>
               Math.exp(
                   -h3 * Math.pow(t / studyEnd, 0.7)
               );
   
           const modelB = t =>
               Math.exp(
                   -h3 * t / studyEnd
               );
   
           const modelC = t =>
               Math.exp(
                   -h3 * Math.pow(t / studyEnd, 1.5)
               );
   
           // Hranice studie
           line(
               plot.svg,
               plot.x(studyEnd),
               plot.area.top,
               plot.x(studyEnd),
               plot.area.bottom,
               {
                   stroke: COLORS.grey,
                   "stroke-width": 2,
                   "stroke-dasharray": "6 5"
               }
           );
   
           drawCurve(
               plot,
               modelA,
               horizon,
               COLORS.purple
           );
   
           drawCurve(
               plot,
               modelB,
               horizon,
               COLORS.teal
           );
   
           drawCurve(
               plot,
               modelC,
               horizon,
               COLORS.amber
           );
   
           // Společný bod
           plot.svg.append(
               svgElement("circle", {
                   cx: plot.x(studyEnd),
                   cy: plot.y(survivalAtEnd),
                   r: 5.5,
                   fill: COLORS.navy,
                   stroke: "#fff",
                   "stroke-width": 2
               })
           );
   
           text(
               plot.svg,
               plot.x(studyEnd) + 8,
               plot.y(survivalAtEnd) - 13,
               "Konec studie",
               {
                   "font-size": 12,
                   "font-weight": 700
               }
           );
   
           return {
               svg: plot.svg,
               caption:
                   "Tři ilustrativní modelové průběhy. " +
                   "Všechny mají S(3) = 58 %, " +
                   "ale odlišné předpoklady dlouhodobého přežití. " +
                   "Nejde o modely statisticky fitované na pacientská data."
           };
       }
   
   
       // ======================================
       // VEŘEJNÉ ROZHRANÍ
       // ======================================
   

       // Křivky pro výběr obrázku, čtení hodnot a klikací otázky.
       function drawAdditional(id) {
         let max=10, name='Výukový graf', fn=t=>Math.exp(-.2*t);
         let caption='Syntetická ilustrace – nejedná se o klinická data.';
         const H5=-Math.log(.60);
         if(id==='km-read'){
            max=18;name='Kaplanova–Meierova křivka';
            const pts=[[0,1],[2,.90],[4,.78],[6,.62],[8,.47],[11,.35],[14,.30]];
            fn=t=>pts.filter(a=>a[0]<=t).slice(-1)[0][1];
            caption='Čas v měsících. Určete okamžik, kdy křivka poprvé dosáhne nebo klesne pod 50 %.';
         }else if(id==='km-risk'){
            max=24;name='KM – počet v riziku';fn=t=>Math.exp(-.045*t);
            caption='Počet v riziku: 0 měsíců 100, 6: 62, 12: 31, 18: 9, 24: 2.';
         }else if(id==='markov-progress'){
            max=10;name='Obsazenost progrese';const a=-Math.log(.8),b=-Math.log(.95),c=-Math.log(.88);
            fn=t=>a*(Math.exp(-c*t)-Math.exp(-(a+b)*t))/(a+b-c);
            caption='Podíl kohorty v progresi; maximum přibližně kolem 5,2 roku.';
         }else if(id==='or-vs-rr'){
            max=90;name='RR/OR při OR=2';fn=t=>1/(1+t/100);
            caption='Osa x: výchozí riziko (%), osa y: podíl RR/OR.';
         }else if(id==='image-linear'){
            name='Lineární předpoklad';fn=t=>.2*t;
         }else if(id==='image-exponential-risk'){
            name='Konstantní hazard';fn=t=>1-Math.exp(-.2*t);
         }else if(id==='image-weibull-risk'){
            name='Rostoucí hazard';fn=t=>1-Math.exp(-Math.pow(t/6,2));
         }else if(id==='image-survival'){
            name='Přežití';fn=t=>Math.exp(-.2*t);
         }else if(id==='image-decreasing-survival'){
            name='Klesající hazard';fn=t=>Math.exp(-H5*Math.pow(t/5,.6));
         }else if(id==='image-constant-survival'){
            name='Konstantní hazard';fn=t=>Math.exp(-H5*t/5);
         }else if(id==='image-increasing-survival'){
            name='Rostoucí hazard';fn=t=>Math.exp(-H5*Math.pow(t/5,1.8));
         }else if(id==='image-linear-survival'){
            name='Lineární pokles';fn=t=>Math.max(0,1-.12*t);
         }else return null;
         let yLabel=['image-linear','image-exponential-risk','image-weibull-risk'].includes(id)?'Kumulativní riziko F(t)':'Přežití S(t)';
         if(id==='or-vs-rr')yLabel='RR / OR';
         if(id==='markov-progress')yLabel='Podíl v progresi';
         const xLabel=id==='or-vs-rr'?'Výchozí riziko (%)':(id==='km-read'||id==='km-risk'?'Čas (měsíce)':'Čas (roky)');
         const plot=createPlot(max,name,yLabel,xLabel);
         drawCurve(plot,fn,id==='image-linear'?5:max,COLORS.teal);
         return {svg:plot.svg,caption};
       }

       function render(chartId, container) {
   
           container.replaceChildren();
   
           let result = null;
   
           switch (chartId) {
   
               case "km-median":
                   result = drawKM();
                   break;
   
               case "extrapolation":
                   result = drawExtrapolation();
                   break;
   
               default:
                   result = drawAdditional(chartId);
                   if (!result) return false;
           }
   
           result.svg.dataset.xMax = String(chartId === "extrapolation" ? 10 : chartId === "km-median" ? 6 : ({"km-read":18,"km-risk":24,"or-vs-rr":90,"markov-progress":10})[chartId] ?? 10);
           container.append(result.svg);
   
           const caption = document.createElement("p");
   
           caption.className =
               "sc-visual-caption";
   
           caption.textContent =
               result.caption;
   
           container.append(caption);
   
           return true;
       }
   
       return Object.freeze({
           render
       });
   
   })();
   