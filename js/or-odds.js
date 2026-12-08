/* ==========================================
   HTA PROBABILITY LAB
   OR – PRAVDĚPODOBNOST A ŠANCE
   SESTAVENÍ 1.1

   Změny:
   - Porovnání jmenovatelů
   - Dva dynamické grafické pruhy
   - Vysvětlující texty
   ========================================== */

   "use strict";

   (function () {
   
       const byId = id => document.getElementById(id);
   
       const slider = byId("oddsProbability");
   
       if (!slider) {
           console.error("OR Odds: Chybí posuvník.");
           return;
       }
   
       const elements = {
           probabilityValue: byId("oddsProbabilityValue"),
           probabilityResult: byId("oddsProbabilityResult"),
           oddsResult: byId("oddsResult"),
           ratioResult: byId("oddsRatioResult"),
           eventCount: byId("oddsEventCount"),
           noEventCount: byId("oddsNoEventCount"),
           interpretation: byId("oddsVerbalInterpretation"),
           probabilityFormula: byId("probabilityFormulaExample"),
           oddsFormula: byId("oddsFormulaExample"),
           reverseFormula: byId("reverseFormulaExample"),
           people: byId("oddsPeople"),
           quizFeedback: byId("oddsQuizFeedback"),
   
           // Nové – porovnání jmenovatelů
   
           probabilityComparison: byId("oddsProbabilityComparison"),
           oddsComparison: byId("oddsOddsComparison"),
   
           probabilityComparisonText:
               byId("oddsProbabilityComparisonText"),
   
           oddsComparisonText:
               byId("oddsOddsComparisonText"),
   
           probabilityBarEvent:
               byId("oddsProbabilityBarEvent"),
   
           probabilityBarRest:
               byId("oddsProbabilityBarRest"),
   
           oddsBarEvent:
               byId("oddsOddsBarEvent"),
   
           oddsBarRest:
               byId("oddsOddsBarRest")
       };
   
       if (Object.values(elements).some(element => !element)) {
           console.error("OR Odds: Chybí některé HTML prvky.");
           return;
       }
   
   
       // ======================================
       // 1. FORMÁTOVÁNÍ
       // ======================================
   
       function format(value, digits = 2) {
   
           return value.toLocaleString("cs-CZ", {
               minimumFractionDigits: digits,
               maximumFractionDigits: digits
           });
       }
   
       function gcd(a, b) {
   
           while (b !== 0) {
   
               const remainder = a % b;
   
               a = b;
               b = remainder;
           }
   
           return a;
       }
   
   
       // ======================================
       // 2. VIZUALIZACE 100 OSOB
       // ======================================
   
       const people = [];
   
       function createPeople() {
   
           elements.people.replaceChildren();
   
           for (let i = 0; i < 100; i++) {
   
               const person = document.createElement("div");
   
               person.className = "odds-person";
               person.setAttribute("aria-hidden", "true");
   
               elements.people.appendChild(person);
               people.push(person);
           }
       }
   
       function updatePeople(events) {
   
           people.forEach((person, index) => {
   
               person.classList.toggle(
                   "event",
                   index < events
               );
           });
   
           elements.people.setAttribute(
               "aria-label",
               `${events} osob s událostí a ` +
               `${100 - events} osob bez události ze 100`
           );
       }
   
   
       // ======================================
       // 3. SLOVNÍ INTERPRETACE ŠANCE
       // ======================================
   
       function verbalInterpretation(events, noEvents) {
   
           const divisor = gcd(events, noEvents);
   
           const a = events / divisor;
           const b = noEvents / divisor;
   
           if (a === 1 && b === 1) {
   
               return (
                   "Na jednu osobu bez události " +
                   "připadá jedna osoba s událostí. " +
                   "Událost a její nevýskyt jsou stejně časté."
               );
           }
   
           if (a === 1) {
   
               return (
                   `Na ${b === 2 ? "každé 2 osoby" : b === 3 ? "každé 3 osoby" : b === 4 ? "každé 4 osoby" : "každých " + b + " osob"} bez události ` +
                   "připadá 1 osoba s událostí."
               );
           }
   
           if (b === 1) {
   
               return (
                   "Na každou osobu bez události " +
                   `${a >= 2 && a <= 4 ? "připadají" : "připadá"} ${a} ${a >= 2 && a <= 4 ? "osoby" : "osob"} s událostí.`
               );
           }
   
           return (
               `Na ${b === 2 ? "každé 2 osoby" : b === 3 ? "každé 3 osoby" : b === 4 ? "každé 4 osoby" : "každých " + b + " osob"} bez události ` +
               `${a >= 2 && a <= 4 ? "připadají" : "připadá"} ${a} ${a >= 2 && a <= 4 ? "osoby" : "osob"} s událostí.`
           );
       }
   
   
       // ======================================
       // 4. AKTUALIZACE SROVNÁNÍ JMENOVATELŮ
       // ======================================
   
       function updateComparison(events, noEvents, odds) {
   
           const percentEvents = events + "%";
           const percentRest = noEvents + "%";
   
           // Numerické výsledky
   
           elements.probabilityComparison.textContent =
               `${events} / 100 = ${events} %`;
   
           elements.oddsComparison.textContent =
               `${events} / ${noEvents} = ${format(odds, 3)}`;
   
           // Popis jmenovatelů
   
           elements.probabilityComparisonText.textContent =
               `${events} osob s událostí ze všech 100 osob.`;
   
           elements.oddsComparisonText.textContent =
               `${events} osob s událostí vůči ` +
               `${noEvents} osobám bez události.`;
   
           // Grafické znázornění stejné skupiny:
           // Pravděpodobnost i šance vycházejí
           // ze stejného počtu osob.
   
           elements.probabilityBarEvent.style.width =
               percentEvents;
   
           elements.probabilityBarRest.style.width =
               percentRest;
   
           elements.oddsBarEvent.style.width =
               percentEvents;
   
           elements.oddsBarRest.style.width =
               percentRest;
       }
   
   
       // ======================================
       // 5. HLAVNÍ VÝPOČET
       // ======================================
   
       function update() {
   
           const events = Number(slider.value);
           const noEvents = 100 - events;
   
           const p = events / 100;
           const odds = p / (1 - p);
   
           const divisor = gcd(events, noEvents);
   
           const a = events / divisor;
           const b = noEvents / divisor;
   
   
           // Hlavní výsledky
   
           elements.probabilityValue.textContent =
               `${events} %`;
   
           elements.probabilityResult.textContent =
               `${events} %`;
   
           elements.oddsResult.textContent =
               format(odds, 3);
   
           elements.ratioResult.textContent =
               `${a} : ${b}`;
   
           elements.eventCount.textContent =
               events;
   
           elements.noEventCount.textContent =
               noEvents;
   
           elements.interpretation.textContent =
               verbalInterpretation(events, noEvents);
   
   
           // ==================================
           // DYNAMICKÉ VZORCE
           // ==================================
   
           elements.probabilityFormula.textContent =
               `p = ${events} / 100 = ${format(p, 2)}`;
   
           elements.oddsFormula.textContent =
               `odds = ${format(p, 2)} / ` +
               `${format(1 - p, 2)} = ${format(odds, 3)}`;
   
           const reverseProbability =
               odds / (1 + odds);
   
           elements.reverseFormula.textContent =
               `p = ${format(odds, 3)} / ` +
               `(1 + ${format(odds, 3)}) ≈ ` +
               `${format(reverseProbability, 2)}`;
   
   
           // ==================================
           // VIZUALIZACE
           // ==================================
   
           updatePeople(events);
   
           updateComparison(
               events,
               noEvents,
               odds
           );
   
   
           // ==================================
           // AKTIVNÍ PŘEDVOLBA
           // ==================================
   
           document.querySelectorAll(
               "[data-probability]"
           ).forEach(button => {
   
               const selected =
                   Number(button.dataset.probability) === events;
   
               button.classList.toggle(
                   "selected",
                   selected
               );
   
               button.setAttribute(
                   "aria-pressed",
                   selected ? "true" : "false"
               );
           });
       }
   
   
       // ======================================
       // 6. PŘEDVOLBY
       // ======================================
   
       document.querySelectorAll(
           "[data-probability]"
       ).forEach(button => {
   
           button.addEventListener("click", () => {
   
               slider.value =
                   button.dataset.probability;
   
               update();
           });
       });
   
   
       // ======================================
       // 7. KONTROLNÍ OTÁZKA
       // ======================================
   
       document.querySelectorAll(
           "[data-answer]"
       ).forEach(button => {
   
           button.addEventListener("click", () => {
   
               const answer =
                   Number(button.dataset.answer);
   
               elements.quizFeedback.hidden = false;
   
               if (answer === 75) {
   
                   elements.quizFeedback.textContent =
                       "Správně! Šance 3 : 1 znamená, " +
                       "že na 3 osoby s událostí připadá " +
                       "1 osoba bez události. " +
                       "Pravděpodobnost je tedy " +
                       "3 / (3 + 1) = 75 %.";
   
               } else {
   
                   elements.quizFeedback.textContent =
                       "Zkuste to znovu. Šance 3 : 1 " +
                       "znamená 3 osoby s událostí " +
                       "na 1 osobu bez události. " +
                       "Kolik osob je tedy celkem?";
               }
           });
       });
   
   
       // ======================================
       // 8. SPUŠTĚNÍ
       // ======================================
   
       createPeople();
   
       slider.addEventListener("input", update);
   
       update();
   
       console.info(
           "HTA Probability Lab – OR Odds 1.1 aktivní"
       );
   
   })();
   