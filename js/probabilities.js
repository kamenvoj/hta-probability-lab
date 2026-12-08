
// ==========================================
// HTA PROBABILITY LAB
// MODUL 01 – PRAVDĚPODOBNOSTI
// VERZE 1.3
// ==========================================


// ==========================================
// 1. HTML PRVKY
// ==========================================

const inputs = {
    annualRisk: document.getElementById("annualRisk"),
    cycleLength: document.getElementById("cycleLength"),
    timeHorizon: document.getElementById("timeHorizon"),
    cohortSize: document.getElementById("cohortSize")
};

const outputs = {
    annualRiskValue:
        document.getElementById("annualRiskValue"),

    cycleProbability:
        document.getElementById("cycleProbability"),

    annualHazardValue:
        document.getElementById("annualHazardValue"),

    numberOfCycles:
        document.getElementById("numberOfCycles"),

    firstCycleEvents:
        document.getElementById("firstCycleEvents"),

    horizonProbability:
        document.getElementById("horizonProbability"),

    hazardCalculation:
        document.getElementById("hazardCalculation"),

    cycleCalculation:
        document.getElementById("cycleCalculation"),

    horizonCalculation:
        document.getElementById("horizonCalculation"),

    dynamicInterpretation:
        document.getElementById("dynamicInterpretation"),

    cohortExplanation:
        document.getElementById("cohortExplanation")
};

const resetButton =
    document.getElementById("resetParameters");


// ==========================================
// 2. FORMÁTOVÁNÍ
// ==========================================

function formatNumber(number, digits = 2) {
    return number.toLocaleString("cs-CZ", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
    });
}

function formatPercent(probability) {
    return probability > .9999 && probability < 1 ? "> 99,99 %" : formatNumber(probability * 100, 2) + " %";
}

function monthDescription(months) {
    const descriptions = {
        1: "jednoměsíčního",
        3: "tříměsíčního",
        6: "šestiměsíčního",
        12: "dvanáctiměsíčního"
    };

    return descriptions[months] || (months + "měsíčního");
}

function horizonDescription(months) {
    if (months === 12) return "1 rok";
    if (months === 24) return "2 roky";
    if (months === 60) return "5 let";

    return months + " měsíců";
}


// ==========================================
// 3. MATEMATICKÉ FUNKCE
// ==========================================

// Roční pravděpodobnost -> roční hazard
// Předpoklad: konstantní intenzita rizika.

function probabilityToHazard(pAnnual) {
    return -Math.log1p(-pAnnual);
}


// Pravděpodobnost přežití bez události
// do času v měsících.

function survivalProbability(hazard, months) {
    return Math.exp(-hazard * months / 12);
}


// Kumulativní pravděpodobnost události
// do času v měsících.

function cumulativeProbability(hazard, months) {
    return -Math.expm1(-hazard * months / 12);
}


// ==========================================
// 4. NAČTENÍ AKTUÁLNÍHO NASTAVENÍ
// ==========================================

function readParameters() {
    return {
        pAnnual: Number(inputs.annualRisk.value) / 100,
        cycleMonths: Number(inputs.cycleLength.value),
        horizonMonths: Number(inputs.timeHorizon.value),
        cohort: Number(inputs.cohortSize.value)
    };
}


// ==========================================
// 5. VÝPOČET CELÉHO MODELU
// ==========================================

function calculateModel(parameters) {

    const {
        pAnnual,
        cycleMonths,
        horizonMonths,
        cohort
    } = parameters;

    // Roční intenzita rizika
    const hazard = probabilityToHazard(pAnnual);

    // Podmíněná pravděpodobnost během cyklu
    const pCycle = cumulativeProbability(
        hazard,
        cycleMonths
    );

    // Kumulativní pravděpodobnost do horizontu
    const pHorizon = cumulativeProbability(
        hazard,
        horizonMonths
    );

    // Počet cyklů
    const cycles = horizonMonths / cycleMonths;

    // Očekávané nové události v prvním cyklu
    const firstEvents = cohort * pCycle;

    // Očekávané události za celý horizont
    const totalEvents = cohort * pHorizon;


    // DATA PRO PRVNÍ GRAF

    const cumulativeData = [];
    const cyclePoints = [];

    for (
        let month = 0;
        month <= horizonMonths;
        month++
    ) {
        cumulativeData.push({
            x: month,
            y: 100 * cumulativeProbability(
                hazard,
                month
            )
        });
    }

    for (
        let month = 0;
        month <= horizonMonths;
        month += cycleMonths
    ) {
        cyclePoints.push({
            x: month,
            y: 100 * cumulativeProbability(
                hazard,
                month
            )
        });
    }


    // DATA PRO DRUHÝ GRAF

    const cycleLabels = [];
    const eventsPerCycle = [];

    for (let i = 0; i < cycles; i++) {

        const startMonth = i * cycleMonths;
        const endMonth = (i + 1) * cycleMonths;

        const survivalStart =
            survivalProbability(hazard, startMonth);

        const survivalEnd =
            survivalProbability(hazard, endMonth);

        // Podíl původní kohorty s novou událostí
        const eventProportion =
            survivalStart - survivalEnd;

        // Očekávaný počet nových událostí
        const newEvents =
            cohort * eventProportion;

        cycleLabels.push(String(i + 1));

        eventsPerCycle.push(
            Math.max(0, newEvents)
        );
    }


    return {
        pAnnual,
        cycleMonths,
        horizonMonths,
        cohort,
        hazard,
        pCycle,
        pHorizon,
        cycles,
        firstEvents,
        totalEvents,
        cumulativeData,
        cyclePoints,
        cycleLabels,
        eventsPerCycle
    };
}


// ==========================================
// 6. GRAFY – VYTVOŘENÍ
// ==========================================

let probabilityChart = null;
let cohortChart = null;

function createCharts() {

    if (typeof Chart === "undefined") {

        console.warn(
            "Chart.js není dostupná. Číselné výpočty fungují."
        );

        document.querySelectorAll(
            ".chart-container"
        ).forEach(function(container) {

            const warning = document.createElement("p");
            warning.className = "graph-explanation";
            warning.textContent =
                "Graf se nepodařilo načíst. " +
                "Zkontrolujte internetové připojení.";

            container.replaceChildren(warning);
        });

        return;
    }


    // GRAF 1 – KUMULATIVNÍ PRAVDĚPODOBNOST

    const probabilityCanvas =
        document.getElementById("probabilityChart");

    probabilityChart = new Chart(probabilityCanvas, {

        type: "line",

        data: {
            datasets: [
                {
                    label: "Kumulativní pravděpodobnost",

                    data: [],

                    borderColor: "#307A85",
                    backgroundColor: "rgba(48,122,133,0.07)",

                    borderWidth: 3,
                    pointRadius: 0,
                    tension: 0,

                    fill: true
                },
                {
                    label: "Hranice modelových cyklů",

                    data: [],

                    borderColor: "#D0A05B",
                    backgroundColor: "#D0A05B",

                    showLine: false,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: "Nesprávná lineární extrapolace",
                    data: [], borderColor: "#9A6B25", backgroundColor: "transparent",
                    borderDash: [7,5], borderWidth: 1.5, pointRadius: 0, fill: false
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
                    display: false
                },

                tooltip: {
                    callbacks: {

                        title(items) {
                            return "Měsíc " +
                                formatNumber(
                                    items[0].parsed.x, 0
                                );
                        },

                        label(context) {
                            return context.dataset.label +
                                ": " +
                                formatNumber(
                                    context.parsed.y, 2
                                ) +
                                " %";
                        }
                    }
                }
            },

            scales: {
                x: {
                    type: "linear",
                    min: 0,
                    max: 12,

                    title: {
                        display: true,
                        text: "Čas (měsíce)"
                    },

                    ticks: {
                        stepSize: 3,
                        maxTicksLimit: 13,
                        precision: 0
                    },

                    grid: {
                        color: "rgba(23,52,82,0.06)"
                    }
                },

                y: {
                    min: 0,
                    max: 100,

                    title: {
                        display: true,
                        text: "Kumulativní pravděpodobnost (%)"
                    },

                    grid: {
                        color: "rgba(23,52,82,0.08)"
                    }
                }
            }
        }
    });


    // GRAF 2 – NOVÉ UDÁLOSTI V CYKLECH

    const cohortCanvas =
        document.getElementById("cohortChart");

    cohortChart = new Chart(cohortCanvas, {

        type: "bar",

        data: {
            labels: [],

            datasets: [{
                label: "Nové události",
                data: [],

                backgroundColor: "#307A85",
                hoverBackgroundColor: "#D0A05B",

                borderRadius: 2,
                maxBarThickness: 38
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {

                        title(items) {
                            return "Cyklus " + items[0].label;
                        },

                        label(context) {
                            return "Očekávané nové události: " +
                                formatNumber(
                                    context.parsed.y, 2
                                );
                        }
                    }
                }
            },

            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Pořadí cyklu"
                    },

                    ticks: {
                        autoSkip: true,
                        maxTicksLimit: 12
                    },

                    grid: {
                        display: false
                    }
                },

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Očekávaný počet událostí"
                    },

                    grid: {
                        color: "rgba(23,52,82,0.08)"
                    }
                }
            }
        }
    });
}


// ==========================================
// 7. AKTUALIZACE ČÍSELNÝCH VÝSLEDKŮ
// ==========================================

function updateResults(model) {

    outputs.annualRiskValue.textContent =
        formatNumber(model.pAnnual * 100, 0) + " %";

    outputs.cycleProbability.textContent =
        formatPercent(model.pCycle);

    outputs.annualHazardValue.textContent =
        formatNumber(model.hazard, 4) + " / rok";

    outputs.numberOfCycles.textContent =
        formatNumber(model.cycles, 0);

    outputs.firstCycleEvents.textContent =
        formatNumber(model.firstEvents, 2);

    outputs.horizonProbability.textContent =
        formatPercent(model.pHorizon);
}


// ==========================================
// 8. AKTUALIZACE VZORCŮ A TEXTŮ
// ==========================================

function updateExplanations(model) {

    outputs.hazardCalculation.textContent =
        "r = −ln(1 − " +
        formatNumber(model.pAnnual, 2) +
        ") = " +
        formatNumber(model.hazard, 4);

    outputs.cycleCalculation.textContent =
        "p_cyklus = 1 − exp(−" +
        formatNumber(model.hazard, 4) +
        " × " +
        model.cycleMonths +
        "/12) = " +
        formatPercent(model.pCycle);

    outputs.horizonCalculation.textContent =
        "F(" +
        horizonDescription(model.horizonMonths) +
        ") = 1 − exp(−" +
        formatNumber(model.hazard, 4) +
        " × " +
        formatNumber(model.horizonMonths / 12, 0) +
        ") = " +
        formatPercent(model.pHorizon);


    // Interpretace se mění s nastavením

    outputs.dynamicInterpretation.textContent =
        "Při roční pravděpodobnosti " +
        formatNumber(model.pAnnual * 100, 0) +
        " % činí pravděpodobnost události během " +
        monthDescription(model.cycleMonths) +
        " cyklu " +
        formatPercent(model.pCycle) +
        ". Tato hodnota platí pro osobu, " +
        "u které událost na začátku cyklu " +
        "dosud nenastala.";


    // Vysvětlení druhého grafu

    outputs.cohortExplanation.textContent =
        "Z výchozí kohorty " +
        formatNumber(model.cohort, 0) +
        " osob očekáváme za " +
        horizonDescription(model.horizonMonths) +
        " celkem " +
        formatNumber(model.totalEvents, 2) +
        " událostí. " +
        (model.pAnnual > 0 ? "Při stejném riziku v každém stejně dlouhém " +
        "cyklu postupně ubývá osob bez události, " +
        "a proto klesá očekávaný počet " +
        "nových událostí v cyklu." : "Při nulovém riziku žádné události nenastávají.");
}


// ==========================================
// 9. AKTUALIZACE GRAFŮ
// ==========================================

function updateCharts(model) {

    if (probabilityChart !== null) {

        probabilityChart.data.datasets[0].data =
            model.cumulativeData;

        probabilityChart.data.datasets[1].data =
            model.cyclePoints;

        // Nesprávná lineární extrapolace pro názorné srovnání.
        probabilityChart.data.datasets[2].data =
            model.cumulativeData.map(point => ({
                x: point.x,
                y: Math.min(100, model.pAnnual * 100 * point.x / 12)
            }));

        probabilityChart.options.scales.x.max =
            model.horizonMonths;

        // Rozumný počet popisků osy X
        let tickStep = model.cycleMonths;

        while (model.horizonMonths / tickStep > 12) {
            tickStep += model.cycleMonths;
        }

        probabilityChart.options.scales.x.ticks.stepSize =
            tickStep;

        probabilityChart.update();
    }


    if (cohortChart !== null) {

        cohortChart.data.labels =
            model.cycleLabels;

        cohortChart.data.datasets[0].data =
            model.eventsPerCycle;

        cohortChart.update();
    }
}


// ==========================================
// 10. SPOLEČNÁ AKTUALIZACE MODELU
// ==========================================

function updateModel() {

    const parameters = readParameters();

    const model = calculateModel(parameters);

    // Číselné výsledky
    updateResults(model);

    // Vzorce a interpretace
    updateExplanations(model);

    // Grafy
    updateCharts(model);
}


// ==========================================
// 11. POSLUCHAČE ZMĚN
// ==========================================

// Posuvník reaguje během pohybu
inputs.annualRisk.addEventListener(
    "input",
    updateModel
);

// Výběrové seznamy reagují při změně
inputs.cycleLength.addEventListener(
    "change",
    updateModel
);

inputs.timeHorizon.addEventListener(
    "change",
    updateModel
);

inputs.cohortSize.addEventListener(
    "change",
    updateModel
);


// ==========================================
// 12. OBNOVENÍ VÝCHOZÍHO NASTAVENÍ
// ==========================================

resetButton.addEventListener("click", function() {

    inputs.annualRisk.value = "20";
    inputs.cycleLength.value = "3";
    inputs.timeHorizon.value = "12";
    inputs.cohortSize.value = "1000";

    updateModel();
});


// ==========================================
// 13. INICIALIZACE
// ==========================================

// Nejprve připravíme grafy.
createCharts();

// Potom zobrazíme výsledky výchozího nastavení.
updateModel();
