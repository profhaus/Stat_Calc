// NORMAL DISTRIBUTION FUNCTIONS
function normalCDF(z) {
    if (z === 0) return 0.5;
    const absZ = Math.abs(z);
    const b1 = 0.319381530;
    const b2 = -0.356563782;
    const b3 = 1.781477937;
    const b4 = -1.821255978;
    const b5 = 1.330274429;
    const p = 0.2316419;
    const c = 0.39894228;
    const t = 1.0 / (1.0 + p * absZ);
    const numerator = 1.0 - c * Math.exp(-absZ * absZ / 2.0) * t * (b1 + t * (b2 + t * (b3 + t * (b4 + t * b5))));
    if (z >= 0) {
        return numerator;
    } else {
        return 1.0 - numerator;
    }
}

function inverseNormalCDF(p) {
    if (p < 0 || p > 1) {
        throw new Error("Probability must be between 0 and 1");
    }
    if (p === 0.5) return 0;
    if (p === 0) return -10;
    if (p === 1) return 10;
    let low = -10;
    let high = 10;
    for (let i = 0; i < 100; i++) {
        const mid = (low + high) / 2;
        const cdfMid = normalCDF(mid);
        if (Math.abs(cdfMid - p) < 1e-10) {
            break;
        }
        if (cdfMid < p) {
            low = mid;
        } else {
            high = mid;
        }
    }
    return (low + high) / 2;
}

// DRAWING FUNCTIONS
function drawDistributionChart(zStatistic, criticalZ, testType, tailDirection, nullMean, stdError, sampleMean) {
    const chartContainer = document.getElementById("distributionChart");
    chartContainer.innerHTML = "";
    
    const width = 800;
    const height = 420;
    const margin = { top: 40, right: 20, bottom: 120, left: 60 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("style", "background-color: #fafafa; border: 1px solid #ddd; border-radius: 4px;");
    
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", "translate(" + margin.left + "," + margin.top + ")");
    svg.appendChild(g);
    
    const zMin = -4;
    const zMax = 4;
    const zRange = zMax - zMin;
    
    function xScale(z) {
        return ((z - zMin) / zRange) * plotWidth;
    }
    
    function yFromZ(z) {
        const p = normalCDF(z);
        const pdf = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-z * z / 2);
        return plotHeight - (pdf * plotHeight * 2.5);
    }
    
    // Draw normal distribution curve
    let pathData = "M " + xScale(zMin) + " " + yFromZ(zMin);
    for (let z = zMin; z <= zMax; z += 0.05) {
        pathData += " L " + xScale(z) + " " + yFromZ(z);
    }
    
    const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
    curve.setAttribute("d", pathData);
    curve.setAttribute("stroke", "#1976d2");
    curve.setAttribute("stroke-width", "2");
    curve.setAttribute("fill", "none");
    g.appendChild(curve);
    
    // Draw rejection region(s)
    if (testType === "two-tailed") {
        const leftX = xScale(-Math.abs(criticalZ));
        const rightX = xScale(Math.abs(criticalZ));
        
        const leftPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        leftPath.setAttribute("d", "M " + leftX + " " + yFromZ(-Math.abs(criticalZ)) + " L 0 " + yFromZ(-4) + " L " + leftX + " " + yFromZ(-4) + " Z");
        leftPath.setAttribute("fill", "#ffcccc");
        leftPath.setAttribute("opacity", "0.5");
        g.appendChild(leftPath);
        
        const rightPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        rightPath.setAttribute("d", "M " + rightX + " " + yFromZ(Math.abs(criticalZ)) + " L " + plotWidth + " " + yFromZ(4) + " L " + rightX + " " + yFromZ(4) + " Z");
        rightPath.setAttribute("fill", "#ffcccc");
        rightPath.setAttribute("opacity", "0.5");
        g.appendChild(rightPath);
    } else {
        if (tailDirection === "left") {
            const critX = xScale(criticalZ);
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", "M 0 " + yFromZ(zMin) + " L " + critX + " " + yFromZ(criticalZ) + " L " + critX + " " + plotHeight + " L 0 " + plotHeight + " Z");
            path.setAttribute("fill", "#ffcccc");
            path.setAttribute("opacity", "0.5");
            g.appendChild(path);
        } else {
            const critX = xScale(criticalZ);
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", "M " + critX + " " + yFromZ(criticalZ) + " L " + plotWidth + " " + yFromZ(zMax) + " L " + plotWidth + " " + plotHeight + " L " + critX + " " + plotHeight + " Z");
            path.setAttribute("fill", "#ffcccc");
            path.setAttribute("opacity", "0.5");
            g.appendChild(path);
        }
    }
    
    // Draw critical value line(s)
    if (testType === "two-tailed") {
        const leftLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        leftLine.setAttribute("x1", xScale(-Math.abs(criticalZ)));
        leftLine.setAttribute("y1", yFromZ(-Math.abs(criticalZ)));
        leftLine.setAttribute("x2", xScale(-Math.abs(criticalZ)));
        leftLine.setAttribute("y2", plotHeight);
        leftLine.setAttribute("stroke", "#ff0000");
        leftLine.setAttribute("stroke-width", "2");
        leftLine.setAttribute("stroke-dasharray", "5,5");
        g.appendChild(leftLine);
        
        const rightLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        rightLine.setAttribute("x1", xScale(Math.abs(criticalZ)));
        rightLine.setAttribute("y1", yFromZ(Math.abs(criticalZ)));
        rightLine.setAttribute("x2", xScale(Math.abs(criticalZ)));
        rightLine.setAttribute("y2", plotHeight);
        rightLine.setAttribute("stroke", "#ff0000");
        rightLine.setAttribute("stroke-width", "2");
        rightLine.setAttribute("stroke-dasharray", "5,5");
        g.appendChild(rightLine);
    } else {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", xScale(criticalZ));
        line.setAttribute("y1", yFromZ(criticalZ));
        line.setAttribute("x2", xScale(criticalZ));
        line.setAttribute("y2", plotHeight);
        line.setAttribute("stroke", "#ff0000");
        line.setAttribute("stroke-width", "2");
        line.setAttribute("stroke-dasharray", "5,5");
        g.appendChild(line);
    }
    
    // Draw test statistic line (drawn last so it's on top)
    const testStatX = xScale(zStatistic);
    const testStatY1 = yFromZ(zStatistic);
    
    const testStatLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    testStatLine.setAttribute("x1", testStatX);
    testStatLine.setAttribute("y1", 0);
    testStatLine.setAttribute("x2", testStatX);
    testStatLine.setAttribute("y2", plotHeight);
    testStatLine.setAttribute("stroke", "#4caf50");
    testStatLine.setAttribute("stroke-width", "3");
    testStatLine.setAttribute("pointer-events", "none");
    testStatLine.setAttribute("opacity", "0.9");
    g.appendChild(testStatLine);
    
    // All axis labels are now below the chart
    
    // Z-score axis label (Z-Scores)
    const zScoresAxisLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    zScoresAxisLabel.setAttribute("x", plotWidth / 2);
    zScoresAxisLabel.setAttribute("y", plotHeight + 18);
    zScoresAxisLabel.setAttribute("text-anchor", "middle");
    zScoresAxisLabel.setAttribute("font-size", "11");
    zScoresAxisLabel.setAttribute("font-weight", "bold");
    zScoresAxisLabel.setAttribute("fill", "#555");
    zScoresAxisLabel.textContent = "Z-Scores";
    g.appendChild(zScoresAxisLabel);
    
    // Z-score numbers (-4, -2, 0, +2, +4)
    const topAxisY = plotHeight + 32;
    const labels = ["-4", "-2", "0", "+2", "+4"];
    const labelPositions = [zMin, zMin + zRange/2 - 2, 0, 2, zMax];
    
    labels.forEach((label, index) => {
        const x = xScale(labelPositions[index]);
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", x);
        text.setAttribute("y", topAxisY);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "10");
        text.setAttribute("fill", "#666");
        text.textContent = label;
        g.appendChild(text);
    });
    
    // Sample Means axis label
    const sampleMeansLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    sampleMeansLabel.setAttribute("x", plotWidth / 2);
    sampleMeansLabel.setAttribute("y", plotHeight + 55);
    sampleMeansLabel.setAttribute("text-anchor", "middle");
    sampleMeansLabel.setAttribute("font-size", "11");
    sampleMeansLabel.setAttribute("font-weight", "bold");
    sampleMeansLabel.setAttribute("fill", "#555");
    sampleMeansLabel.textContent = "Sample Means";
    g.appendChild(sampleMeansLabel);
    
    // Sample mean values (actual values)
    const bottomAxisY = plotHeight + 68;
    for (let z = -4; z <= 4; z += 2) {
        const x = xScale(z);
        const value = nullMean + (z * stdError);
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", x);
        text.setAttribute("y", bottomAxisY);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "10");
        text.setAttribute("fill", "#666");
        text.textContent = value.toFixed(1);
        g.appendChild(text);
    }
    
    // Draw axes
    const xAxisLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    xAxisLine.setAttribute("x1", "0");
    xAxisLine.setAttribute("y1", plotHeight);
    xAxisLine.setAttribute("x2", plotWidth);
    xAxisLine.setAttribute("y2", plotHeight);
    xAxisLine.setAttribute("stroke", "#333");
    xAxisLine.setAttribute("stroke-width", "1");
    g.appendChild(xAxisLine);
    
    const yAxisLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    yAxisLine.setAttribute("x1", "0");
    yAxisLine.setAttribute("y1", "0");
    yAxisLine.setAttribute("x2", "0");
    yAxisLine.setAttribute("y2", plotHeight);
    yAxisLine.setAttribute("stroke", "#333");
    yAxisLine.setAttribute("stroke-width", "1");
    g.appendChild(yAxisLine);
    
    // Draw vertical gridlines for integer Z-scores
    for (let z = -4; z <= 4; z++) {
        const x = xScale(z);
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x);
        line.setAttribute("y1", 0);
        line.setAttribute("x2", x);
        line.setAttribute("y2", plotHeight);
        line.setAttribute("stroke", "#ddd");
        line.setAttribute("stroke-width", "1.5");
        g.appendChild(line);
    }
    
    // Legend - positioned inside the plot area in upper right
    const legendBaseY = 15;
    const legendBaseX = plotWidth - 240;
    
    const criticalLegendLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    criticalLegendLine.setAttribute("x1", legendBaseX);
    criticalLegendLine.setAttribute("y1", legendBaseY);
    criticalLegendLine.setAttribute("x2", legendBaseX + 20);
    criticalLegendLine.setAttribute("y2", legendBaseY);
    criticalLegendLine.setAttribute("stroke", "#ff0000");
    criticalLegendLine.setAttribute("stroke-width", "2");
    criticalLegendLine.setAttribute("stroke-dasharray", "5,5");
    g.appendChild(criticalLegendLine);
    
    const criticalLegendText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    criticalLegendText.setAttribute("x", legendBaseX + 25);
    criticalLegendText.setAttribute("y", legendBaseY + 4);
    criticalLegendText.setAttribute("font-size", "12");
    criticalLegendText.setAttribute("fill", "#333");
    criticalLegendText.textContent = "Critical Value";
    g.appendChild(criticalLegendText);
    
    const testStatLegendLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    testStatLegendLine.setAttribute("x1", legendBaseX);
    testStatLegendLine.setAttribute("y1", legendBaseY + 20);
    testStatLegendLine.setAttribute("x2", legendBaseX + 20);
    testStatLegendLine.setAttribute("y2", legendBaseY + 20);
    testStatLegendLine.setAttribute("stroke", "#4caf50");
    testStatLegendLine.setAttribute("stroke-width", "3");
    g.appendChild(testStatLegendLine);
    
    const testStatLegendText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    testStatLegendText.setAttribute("x", legendBaseX + 25);
    testStatLegendText.setAttribute("y", legendBaseY + 24);
    testStatLegendText.setAttribute("font-size", "12");
    testStatLegendText.setAttribute("fill", "#333");
    testStatLegendText.textContent = "Your Z-Statistic";
    g.appendChild(testStatLegendText);
    
    chartContainer.appendChild(svg);
}

// Get HTML elements
const sampleMeanInput = document.getElementById("sampleMean");
const sampleSizeInput = document.getElementById("sampleSize");
const popStdDevInput = document.getElementById("popStdDev");
const nullMeanInput = document.getElementById("nullMean");
const alphaInput = document.getElementById("alpha");
const calculateBtn = document.getElementById("calculateBtn");
const clearBtn = document.getElementById("clearBtn");
const errorMessage = document.getElementById("errorMessage");
const resultsDiv = document.getElementById("results");
const tailDirectionGroup = document.getElementById("tailDirectionGroup");

const testTypeRadios = document.querySelectorAll("input[name=\"testType\"]");

const zStatisticDisplay = document.getElementById("zStatistic");
const zInterpretationDisplay = document.getElementById("zInterpretation");
const standardErrorDisplay = document.getElementById("standardError");
const criticalZDisplay = document.getElementById("criticalZ");
const pValueDisplay = document.getElementById("pValue");
const pValueInterpretationDisplay = document.getElementById("pValueInterpretation");
const conclusionDisplay = document.getElementById("conclusion");
const conclusionItem = document.getElementById("conclusionItem");
const checkDecisionBtn = document.getElementById("checkDecisionBtn");
const decisionFeedback = document.getElementById("decisionFeedback");

document.addEventListener("DOMContentLoaded", function() {

function getTestType() {
    return document.querySelector("input[name=\"testType\"]:checked").value;
}

function getTailDirection() {
    return document.querySelector("input[name=\"tailDirection\"]:checked").value;
}

function updateTailDirectionVisibility() {
    if (getTestType() === "one-tailed") {
        tailDirectionGroup.style.display = "block";
    } else {
        tailDirectionGroup.style.display = "none";
    }
}

function getUserDecision() {
    const selectedBtn = document.querySelector(".decision-btn.selected");
    return selectedBtn ? selectedBtn.getAttribute("data-decision") : null;
}

function checkDecision(zStatistic, criticalZ, testType, tailDirection, pValue, alpha, sampleMean, nullMean, rejectNull) {
    const userDecision = getUserDecision();
    
    let correctDecision = "fail";
    if (testType === "two-tailed") {
        if (Math.abs(zStatistic) > criticalZ) {
            correctDecision = "reject";
        }
    } else {
        if (tailDirection === "left") {
            if (zStatistic < criticalZ) {
                correctDecision = "reject";
            }
        } else {
            if (zStatistic > criticalZ) {
                correctDecision = "reject";
            }
        }
    }
    
    const isCorrect = userDecision === correctDecision;
    let feedbackHTML = "";
    
    if (isCorrect) {
        feedbackHTML += "<div style=\"background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px; border-radius: 4px;\">";
        feedbackHTML += "<strong style=\"color: #2e7d32;\">Correct!</strong><br><br>";
    } else {
        feedbackHTML += "<div style=\"background-color: #ffebee; border-left: 4px solid #f44336; padding: 15px; border-radius: 4px;\">";
        feedbackHTML += "<strong style=\"color: #c62828;\">Incorrect</strong><br><br>";
        feedbackHTML += "<strong>The correct answer is:</strong> " + (correctDecision === "reject" ? "Reject the Null Hypothesis" : "Fail to Reject the Null Hypothesis") + "<br><br>";
    }
    
    feedbackHTML += "<strong>Explanation using the Z-statistic:</strong><br>";
    
    if (testType === "two-tailed") {
        feedbackHTML += "Your Z-statistic is " + zStatistic.toFixed(4) + ". The critical value is +" + criticalZ.toFixed(4) + ". ";
        if (Math.abs(zStatistic) > criticalZ) {
            feedbackHTML += "Since " + Math.abs(zStatistic).toFixed(4) + " is greater than " + criticalZ.toFixed(4) + ", your Z-statistic falls in the rejection region, so we reject the null hypothesis.";
        } else {
            feedbackHTML += "Since " + Math.abs(zStatistic).toFixed(4) + " is not greater than " + criticalZ.toFixed(4) + ", your Z-statistic does not fall in the rejection region, so we fail to reject the null hypothesis.";
        }
    } else {
        feedbackHTML += "Your Z-statistic is " + zStatistic.toFixed(4) + ". The critical value is " + criticalZ.toFixed(4) + ". ";
        if (tailDirection === "left") {
            if (zStatistic < criticalZ) {
                feedbackHTML += "Since " + zStatistic.toFixed(4) + " is less than " + criticalZ.toFixed(4) + ", your Z-statistic falls in the left rejection region, so we reject the null hypothesis.";
            } else {
                feedbackHTML += "Since " + zStatistic.toFixed(4) + " is not less than " + criticalZ.toFixed(4) + ", your Z-statistic does not fall in the left rejection region, so we fail to reject the null hypothesis.";
            }
        } else {
            if (zStatistic > criticalZ) {
                feedbackHTML += "Since " + zStatistic.toFixed(4) + " is greater than " + criticalZ.toFixed(4) + ", your Z-statistic falls in the right rejection region, so we reject the null hypothesis.";
            } else {
                feedbackHTML += "Since " + zStatistic.toFixed(4) + " is not greater than " + criticalZ.toFixed(4) + ", your Z-statistic does not fall in the right rejection region, so we fail to reject the null hypothesis.";
            }
        }
    }
    
    feedbackHTML += "<br><br><strong>Explanation using the P-value:</strong><br>";
    feedbackHTML += "Your P-value is " + pValue.toFixed(6) + ". Your significance level is " + alpha + ". ";
    if (pValue < alpha) {
        feedbackHTML += "Since " + pValue.toFixed(6) + " is less than " + alpha + ", the P-value is less than alpha, so we reject the null hypothesis.";
    } else {
        feedbackHTML += "Since " + pValue.toFixed(6) + " is not less than " + alpha + ", the P-value is not less than alpha, so we fail to reject the null hypothesis.";
    }
    
    feedbackHTML += "<br><br><strong>Conclusion:</strong><br>";
    if (rejectNull) {
        feedbackHTML += "<div style=\"background-color: #ffebee; border-left: 4px solid #f44336; padding: 12px; border-radius: 4px; margin-top: 10px;\">At the " + (alpha * 100).toFixed(0) + "% significance level, we have sufficient evidence to conclude that the sample mean (" + sampleMean + ") is significantly different from the hypothesized mean (" + nullMean + ").</div>";
    } else {
        feedbackHTML += "<div style=\"background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 12px; border-radius: 4px; margin-top: 10px;\">At the " + (alpha * 100).toFixed(0) + "% significance level, we do not have sufficient evidence to conclude that the sample mean (" + sampleMean + ") is significantly different from the hypothesized mean (" + nullMean + "). The observed difference could reasonably be due to random sampling variation.</div>";
    }
    
    feedbackHTML += "</div>";
    return feedbackHTML;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add("show");
    resultsDiv.classList.remove("show");
}

function clearError() {
    errorMessage.classList.remove("show");
    errorMessage.textContent = "";
}

function validateInputs() {
    const sampleMean = parseFloat(sampleMeanInput.value);
    const sampleSize = parseFloat(sampleSizeInput.value);
    const popStdDev = parseFloat(popStdDevInput.value);
    const nullMean = parseFloat(nullMeanInput.value);
    const alpha = parseFloat(alphaInput.value);

    if (isNaN(sampleMean)) {
        showError("Please enter a valid Sample Mean");
        return null;
    }
    if (isNaN(sampleSize) || sampleSize <= 0 || !Number.isInteger(sampleSize)) {
        showError("Please enter a valid Sample Size (must be a positive whole number)");
        return null;
    }
    if (isNaN(popStdDev) || popStdDev <= 0) {
        showError("Please enter a valid Population Standard Deviation (must be a positive number)");
        return null;
    }
    if (isNaN(nullMean)) {
        showError("Please enter a valid Null Hypothesis Mean");
        return null;
    }
    if (isNaN(alpha) || alpha <= 0 || alpha >= 1) {
        showError("Please enter a valid Alpha value (must be between 0 and 1, e.g., 0.05)");
        return null;
    }

    return { sampleMean, sampleSize, popStdDev, nullMean, alpha };
}

function calculate() {
    clearError();

    const inputs = validateInputs();
    if (!inputs) return;

    const { sampleMean, sampleSize, popStdDev, nullMean, alpha } = inputs;
    const testType = getTestType();

    const standardError = popStdDev / Math.sqrt(sampleSize);
    const zStatistic = (sampleMean - nullMean) / standardError;

    let criticalZ;
    if (testType === "two-tailed") {
        criticalZ = inverseNormalCDF(1 - alpha / 2);
    } else {
        const tailDirection = getTailDirection();
        const criticalZabs = inverseNormalCDF(1 - alpha);
        criticalZ = tailDirection === "left" ? -criticalZabs : criticalZabs;
    }

    let pValue;
    if (testType === "two-tailed") {
        pValue = 2 * (1 - normalCDF(Math.abs(zStatistic)));
    } else {
        if (zStatistic > 0) {
            pValue = 1 - normalCDF(zStatistic);
        } else {
            pValue = normalCDF(zStatistic);
        }
    }

    let rejectNull = false;
    if (testType === "two-tailed") {
        rejectNull = Math.abs(zStatistic) > criticalZ;
    } else {
        const tailDirection = getTailDirection();
        if (tailDirection === "left") {
            rejectNull = zStatistic < criticalZ;
        } else {
            rejectNull = zStatistic > criticalZ;
        }
    }

    const zInterpretation = "Your calculated Z-value is " + zStatistic.toFixed(4) + ". This tells us how many standard errors your sample mean is away from the hypothesized mean. " + (zStatistic > 0 ? "Your sample mean is higher" : "Your sample mean is lower") + " than the hypothesized value.";

    let pValueInterpretation = "The P-value is " + pValue.toFixed(6) + ". This is the probability of getting a result this extreme (or more extreme) if the null hypothesis is true. ";
    if (pValue < 0.001) {
        pValueInterpretation += "This is extremely unlikely.";
    } else if (pValue < alpha) {
        pValueInterpretation += "This is less than your significance level (alpha = " + alpha + "), suggesting strong evidence against the null hypothesis.";
    } else {
        pValueInterpretation += "This is greater than your significance level (alpha = " + alpha + "), so we don't have strong evidence against the null hypothesis.";
    }

    lastCalculationResults = {
        zStatistic: zStatistic,
        criticalZ: criticalZ,
        testType: testType,
        tailDirection: testType === "one-tailed" ? getTailDirection() : null,
        pValue: pValue,
        alpha: alpha,
        sampleMean: sampleMean,
        nullMean: nullMean,
        rejectNull: rejectNull
    };
    
    standardErrorDisplay.textContent = standardError.toFixed(4);
    zStatisticDisplay.textContent = zStatistic.toFixed(4);
    zInterpretationDisplay.textContent = zInterpretation;
    criticalZDisplay.textContent = testType === "two-tailed" ? "±" + Math.abs(criticalZ).toFixed(4) : criticalZ.toFixed(4);
    pValueDisplay.textContent = pValue.toFixed(6);
    pValueInterpretationDisplay.textContent = pValueInterpretation;
    
    conclusionDisplay.innerHTML = "";
    conclusionDisplay.style.display = "none";
    conclusionItem.style.display = "none";

    const tailDir = testType === "one-tailed" ? getTailDirection() : null;
    drawDistributionChart(zStatistic, criticalZ, testType, tailDir, nullMean, standardError, sampleMean);

    resultsDiv.classList.add("show");
}

function clear() {
    sampleMeanInput.value = "";
    sampleSizeInput.value = "";
    popStdDevInput.value = "";
    nullMeanInput.value = "";
    alphaInput.value = "";
    document.getElementById("twoTailed").checked = true;
    clearError();
    resultsDiv.classList.remove("show");
    decisionFeedback.style.display = "none";
    decisionFeedback.innerHTML = "";
    lastCalculationResults = null;
    
    document.querySelectorAll(".decision-btn").forEach(btn => {
        btn.classList.remove("selected");
    });
}

calculateBtn.addEventListener("click", calculate);
clearBtn.addEventListener("click", clear);

testTypeRadios.forEach(radio => {
    radio.addEventListener("change", updateTailDirectionVisibility);
});

document.querySelectorAll(".decision-btn").forEach(btn => {
    btn.addEventListener("click", function() {
        document.querySelectorAll(".decision-btn").forEach(b => b.classList.remove("selected"));
        this.classList.add("selected");
    });
});

let lastCalculationResults = null;

checkDecisionBtn.addEventListener("click", () => {
    if (lastCalculationResults) {
        const userDecision = getUserDecision();
        if (!userDecision) {
            alert("Please select a decision before checking your answer.");
            return;
        }
        
        const feedback = checkDecision(
            lastCalculationResults.zStatistic,
            lastCalculationResults.criticalZ,
            lastCalculationResults.testType,
            lastCalculationResults.tailDirection,
            lastCalculationResults.pValue,
            lastCalculationResults.alpha,
            lastCalculationResults.sampleMean,
            lastCalculationResults.nullMean,
            lastCalculationResults.rejectNull
        );
        decisionFeedback.innerHTML = feedback;
        decisionFeedback.style.display = "block";
        
        conclusionItem.style.display = "block";
    }
});

});
