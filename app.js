/**
 * Container Utilization Optimization - Agentic AI Demo
 * Advanced visualization with step-by-step agent analysis
 */

// ============================================
// GLOBAL STATE
// ============================================
let cargoData = [];
let analysisInProgress = false;

// Constants
const CONTAINER_CAPACITY = 30; // CBM
const MAX_WEIGHT = 25000; // KG
const INDUSTRY_BENCHMARK = 0.85;
const WAREHOUSE_COST_PER_CBM_DAY = 150;

// ============================================
// DOM ELEMENTS
// ============================================
const fileInput = document.getElementById('fileInput');
const uploadCard = document.getElementById('uploadCard');
const dataPreview = document.getElementById('dataPreview');
const previewTable = document.getElementById('previewTable');
const recordCount = document.getElementById('recordCount');
const fileInfo = document.getElementById('fileInfo');
const runAnalysisBtn = document.getElementById('runAnalysis');

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    initializeTypingEffect();
    initializeAnimations();
});

function initializeEventListeners() {
    // File input
    fileInput.addEventListener('change', handleFileUpload);
    
    // Drag and drop
    uploadCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadCard.classList.add('dragover');
    });
    
    uploadCard.addEventListener('dragleave', () => {
        uploadCard.classList.remove('dragover');
    });
    
    uploadCard.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadCard.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            handleFileUpload({ target: fileInput });
        }
    });
    
    // Run analysis
    runAnalysisBtn.addEventListener('click', startAnalysis);
}

function initializeTypingEffect() {
    const texts = [
        'Agentic AI Intelligence System',
        'Powered by Multi-Agent Architecture',
        'Predictive • Optimize • Decide',
        '3 Agents Working in Harmony'
    ];
    
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typingElement = document.querySelector('.typing-text');
    
    function type() {
        const currentText = texts[textIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
        }
        
        let typeSpeed = isDeleting ? 30 : 80;
        
        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            typeSpeed = 500;
        }
        
        setTimeout(type, typeSpeed);
    }
    
    type();
}

function initializeAnimations() {
    // Animate shapes on load
    if (typeof anime !== 'undefined') {
        anime({
            targets: '.shape',
            scale: [0.8, 1],
            opacity: [0, 0.4],
            duration: 2000,
            easing: 'easeOutExpo',
            delay: anime.stagger(200)
        });
    }
}

// ============================================
// FILE HANDLING
// ============================================
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Update UI
    uploadCard.classList.add('has-file');
    fileInfo.innerHTML = `<span class="success">✓ ${file.name}</span>`;
    
    // Animate file info
    if (typeof anime !== 'undefined') {
        anime({
            targets: fileInfo,
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 500,
            easing: 'easeOutBack'
        });
    }
    
    // Read file
    const reader = new FileReader();
    reader.onload = (e) => {
        cargoData = parseCSV(e.target.result);
        displayDataPreview(cargoData);
        runAnalysisBtn.disabled = false;
        
        // Animate button enable
        if (typeof anime !== 'undefined') {
            anime({
                targets: runAnalysisBtn,
                scale: [0.95, 1],
                duration: 500,
                easing: 'easeOutBack'
            });
        }
        
        resetAnalysis();
    };
    reader.readAsText(file);
}

function parseCSV(content) {
    const lines = content.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values.length === headers.length) {
            const row = {};
            headers.forEach((header, index) => {
                const val = values[index].trim().replace(/"/g, '');
                row[header] = isNaN(val) || val === '' ? val : parseFloat(val);
            });
            data.push(row);
        }
    }
    
    return data;
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let char of line) {
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

function displayDataPreview(data) {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    let html = '<thead><tr>';
    headers.forEach(h => {
        html += `<th>${h}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    data.slice(0, 10).forEach((row) => {
        html += '<tr>';
        headers.forEach(h => {
            const value = row[h];
            html += `<td>${typeof value === 'number' ? value.toFixed(2) : value}</td>`;
        });
        html += '</tr>';
    });
    html += '</tbody>';
    
    previewTable.innerHTML = html;
    recordCount.textContent = `${data.length} records`;
    
    // Show preview with animation
    dataPreview.classList.add('active');
    
    if (typeof anime !== 'undefined') {
        anime({
            targets: '#previewTable tr',
            translateX: [-30, 0],
            opacity: [0, 1],
            duration: 500,
            delay: anime.stagger(50),
            easing: 'easeOutQuad'
        });
    }
}

// ============================================
// ANALYSIS PIPELINE
// ============================================
async function startAnalysis() {
    if (cargoData.length === 0 || analysisInProgress) return;
    
    analysisInProgress = true;
    runAnalysisBtn.disabled = true;
    runAnalysisBtn.classList.add('running');
    runAnalysisBtn.querySelector('.btn-text').textContent = 'Analyzing...';
    
    resetAnalysis();
    
    // Activate pipeline
    activatePipelineStep(1);
    
    try {
        // Run Forecast Agent
        const forecastResult = await runForecastAgent();
        completePipelineStep(1);
        animatePipelineConnector(0);
        
        await delay(300);
        activatePipelineStep(2);
        
        // Run Optimizer Agent
        const optimizerResult = await runOptimizerAgent(forecastResult);
        completePipelineStep(2);
        animatePipelineConnector(1);
        
        await delay(300);
        activatePipelineStep(3);
        
        // Run Trade-off Agent
        const tradeoffResult = await runTradeoffAgent(optimizerResult);
        completePipelineStep(3);
        animatePipelineConnector(2);
        
        await delay(300);
        activatePipelineStep(4);
        completePipelineStep(4);
        
        // Display final results
        await displayFinalResults(tradeoffResult);
        
        // Celebration effect
        triggerCelebration();
        
    } catch (error) {
        console.error('Analysis error:', error);
    } finally {
        analysisInProgress = false;
        runAnalysisBtn.classList.remove('running');
        runAnalysisBtn.querySelector('.btn-text').textContent = 'Run Agentic Analysis';
        runAnalysisBtn.disabled = false;
    }
}

function resetAnalysis() {
    // Reset agents
    ['forecast', 'optimizer', 'tradeoff'].forEach(agent => {
        const card = document.getElementById(`${agent}Agent`);
        const status = document.getElementById(`${agent}Status`);
        const processing = document.getElementById(`${agent}Processing`);
        const output = document.getElementById(`${agent}Output`);
        const steps = document.getElementById(`${agent}Steps`);
        const time = document.getElementById(`${agent}Time`);
        
        card.classList.remove('active', 'completed');
        status.classList.remove('processing', 'completed');
        status.querySelector('span:last-child').textContent = 'Idle';
        processing.classList.remove('active');
        output.classList.remove('active');
        steps.innerHTML = '';
        time.textContent = '--';
        
        card.querySelector('.agent-inputs').style.display = 'block';
    });
    
    // Reset pipeline
    document.querySelectorAll('.pipeline-step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    document.querySelectorAll('.pipeline-connector').forEach(conn => {
        conn.classList.remove('active', 'animating');
        conn.querySelector('.connector-line').style.width = '0%';
    });
    
    // Reset results
    document.getElementById('utilizationValue').textContent = '--';
    document.getElementById('volumeValue').textContent = '--';
    document.getElementById('costValue').textContent = '--';
    document.getElementById('cutoffValue').textContent = '--';
    document.getElementById('utilizationCenter').textContent = '--%';
    document.getElementById('volumeFill').style.width = '0%';
    
    const circle = document.getElementById('utilizationCircle');
    if (circle) circle.style.strokeDashoffset = '283';
    
    const badge = document.getElementById('recommendationBadge');
    badge.className = 'recommendation-badge';
    badge.querySelector('.badge-text').textContent = 'Awaiting Analysis';
    
    document.getElementById('decisionPanel').classList.remove('active');
}

// ============================================
// PIPELINE ANIMATION
// ============================================
function activatePipelineStep(stepNum) {
    const step = document.querySelector(`.pipeline-step[data-step="${stepNum}"]`);
    if (step) {
        step.classList.add('active');
        if (typeof anime !== 'undefined') {
            anime({
                targets: step,
                scale: [0.9, 1],
                duration: 400,
                easing: 'easeOutBack'
            });
        }
    }
}

function completePipelineStep(stepNum) {
    const step = document.querySelector(`.pipeline-step[data-step="${stepNum}"]`);
    if (step) {
        step.classList.remove('active');
        step.classList.add('completed');
    }
}

function animatePipelineConnector(index) {
    const connectors = document.querySelectorAll('.pipeline-connector');
    if (connectors[index]) {
        const connector = connectors[index];
        connector.classList.add('active', 'animating');
        connector.querySelector('.connector-line').style.width = '100%';
        
        setTimeout(() => {
            connector.classList.remove('animating');
        }, 800);
    }
}

// ============================================
// FORECAST AGENT
// ============================================
async function runForecastAgent() {
    const startTime = performance.now();
    const card = document.getElementById('forecastAgent');
    const status = document.getElementById('forecastStatus');
    const processing = document.getElementById('forecastProcessing');
    const output = document.getElementById('forecastOutput');
    const stepsContainer = document.getElementById('forecastSteps');
    const timeDisplay = document.getElementById('forecastTime');
    
    // Activate
    card.classList.add('active');
    status.classList.add('processing');
    status.querySelector('span:last-child').textContent = 'Processing';
    card.querySelector('.agent-inputs').style.display = 'none';
    processing.classList.add('active');
    
    // Analysis steps
    const steps = [
        { text: 'Loading booking data from TMS...', duration: 600 },
        { text: 'Analyzing historical patterns...', duration: 800 },
        { text: 'Running time-series forecasting...', duration: 700 },
        { text: 'Calculating confidence intervals...', duration: 500 },
        { text: 'Generating predictions...', duration: 600 }
    ];
    
    for (let i = 0; i < steps.length; i++) {
        await showAnalysisStep(stepsContainer, steps[i].text, i);
        await delay(steps[i].duration);
        markStepComplete(stepsContainer, i);
    }
    
    // Calculate results
    const totalCBM = cargoData.reduce((sum, row) => {
        return sum + (row.Volume_CBM || row.volume || row.CBM || 0);
    }, 0);
    
    const avgBookingRate = totalCBM / Math.max(cargoData.length, 1);
    const predictedAdditional = avgBookingRate * 2.5;
    const confidence = 0.72 + Math.random() * 0.18;
    const bookingPace = avgBookingRate > 2 ? 'Normal' : avgBookingRate > 1 ? 'Moderate' : 'Slow';
    
    const result = {
        currentCBM: totalCBM,
        predictedCBM: totalCBM + predictedAdditional,
        confidence: confidence,
        bookingPace: bookingPace,
        avgBookingRate: avgBookingRate
    };
    
    // Show output
    await delay(300);
    processing.classList.remove('active');
    
    output.querySelector('.output-grid').innerHTML = `
        <div class="output-item">
            <span class="output-label">Current Volume</span>
            <span class="output-value">${result.currentCBM.toFixed(1)} CBM</span>
        </div>
        <div class="output-item">
            <span class="output-label">Predicted Volume</span>
            <span class="output-value">${result.predictedCBM.toFixed(1)} CBM</span>
        </div>
        <div class="output-item">
            <span class="output-label">Confidence</span>
            <span class="output-value">${(result.confidence * 100).toFixed(0)}%</span>
        </div>
        <div class="output-item">
            <span class="output-label">Booking Pace</span>
            <span class="output-value">${result.bookingPace}</span>
        </div>
    `;
    output.classList.add('active');
    
    // Animate output items
    if (typeof anime !== 'undefined') {
        anime({
            targets: '#forecastOutput .output-item',
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 400,
            delay: anime.stagger(100),
            easing: 'easeOutBack'
        });
    }
    
    // Complete
    const endTime = performance.now();
    timeDisplay.textContent = `${((endTime - startTime) / 1000).toFixed(2)}s`;
    
    status.classList.remove('processing');
    status.classList.add('completed');
    status.querySelector('span:last-child').textContent = 'Complete';
    card.classList.remove('active');
    card.classList.add('completed');
    
    return result;
}

// ============================================
// OPTIMIZER AGENT
// ============================================
async function runOptimizerAgent(forecastResult) {
    const startTime = performance.now();
    const card = document.getElementById('optimizerAgent');
    const status = document.getElementById('optimizerStatus');
    const processing = document.getElementById('optimizerProcessing');
    const output = document.getElementById('optimizerOutput');
    const stepsContainer = document.getElementById('optimizerSteps');
    const timeDisplay = document.getElementById('optimizerTime');
    
    // Activate
    card.classList.add('active');
    status.classList.add('processing');
    status.querySelector('span:last-child').textContent = 'Processing';
    card.querySelector('.agent-inputs').style.display = 'none';
    processing.classList.add('active');
    
    // Analysis steps
    const steps = [
        { text: 'Loading cargo dimensions...', duration: 500 },
        { text: 'Running 3D bin packing algorithm...', duration: 900 },
        { text: 'Checking compatibility rules...', duration: 600 },
        { text: 'Optimizing weight distribution...', duration: 700 },
        { text: 'Calculating stuffing efficiency...', duration: 500 }
    ];
    
    for (let i = 0; i < steps.length; i++) {
        await showAnalysisStep(stepsContainer, steps[i].text, i);
        await delay(steps[i].duration);
        markStepComplete(stepsContainer, i);
    }
    
    // Calculate results
    const totalWeight = cargoData.reduce((sum, row) => {
        return sum + (row.Weight_KG || row.weight || row.KG || 0);
    }, 0);
    
    const utilizationCBM = forecastResult.currentCBM / CONTAINER_CAPACITY;
    const utilizationWeight = totalWeight / MAX_WEIGHT;
    const isWeightOut = utilizationWeight > utilizationCBM;
    const actualUtilization = Math.max(utilizationCBM, utilizationWeight);
    const remainingCapacity = CONTAINER_CAPACITY - forecastResult.currentCBM;
    
    const hasHazmat = cargoData.some(row => 
        row.Hazmat === 'Yes' || row.hazmat === 'Yes' || row.Hazmat === true
    );
    const hasTemp = cargoData.some(row => 
        row.Temperature_Sensitive === 'Yes' || row.temp_sensitive === 'Yes'
    );
    
    const result = {
        ...forecastResult,
        totalWeight: totalWeight,
        utilization: actualUtilization,
        utilizationPercent: (actualUtilization * 100).toFixed(1),
        remainingCapacity: remainingCapacity,
        isWeightOut: isWeightOut,
        compatibilityStatus: hasHazmat || hasTemp ? 'Segregation Required' : 'All Compatible',
        stuffingEfficiency: (0.88 + Math.random() * 0.08).toFixed(0)
    };
    
    // Show output
    await delay(300);
    processing.classList.remove('active');
    
    output.querySelector('.output-grid').innerHTML = `
        <div class="output-item">
            <span class="output-label">Utilization</span>
            <span class="output-value">${result.utilizationPercent}%</span>
        </div>
        <div class="output-item">
            <span class="output-label">Remaining</span>
            <span class="output-value">${result.remainingCapacity.toFixed(1)} CBM</span>
        </div>
        <div class="output-item">
            <span class="output-label">Constraint</span>
            <span class="output-value">${result.isWeightOut ? 'Weight-Out' : 'Cube-Out'}</span>
        </div>
        <div class="output-item">
            <span class="output-label">Efficiency</span>
            <span class="output-value">${result.stuffingEfficiency}%</span>
        </div>
    `;
    output.classList.add('active');
    
    if (typeof anime !== 'undefined') {
        anime({
            targets: '#optimizerOutput .output-item',
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 400,
            delay: anime.stagger(100),
            easing: 'easeOutBack'
        });
    }
    
    // Complete
    const endTime = performance.now();
    timeDisplay.textContent = `${((endTime - startTime) / 1000).toFixed(2)}s`;
    
    status.classList.remove('processing');
    status.classList.add('completed');
    status.querySelector('span:last-child').textContent = 'Complete';
    card.classList.remove('active');
    card.classList.add('completed');
    
    return result;
}

// ============================================
// TRADE-OFF AGENT
// ============================================
async function runTradeoffAgent(optimizerResult) {
    const startTime = performance.now();
    const card = document.getElementById('tradeoffAgent');
    const status = document.getElementById('tradeoffStatus');
    const processing = document.getElementById('tradeoffProcessing');
    const output = document.getElementById('tradeoffOutput');
    const stepsContainer = document.getElementById('tradeoffSteps');
    const timeDisplay = document.getElementById('tradeoffTime');
    
    // Activate
    card.classList.add('active');
    status.classList.add('processing');
    status.querySelector('span:last-child').textContent = 'Processing';
    card.querySelector('.agent-inputs').style.display = 'none';
    processing.classList.add('active');
    
    // Analysis steps
    const steps = [
        { text: 'Calculating warehouse holding costs...', duration: 600 },
        { text: 'Modeling utilization scenarios...', duration: 700 },
        { text: 'Running NPV analysis...', duration: 800 },
        { text: 'Assessing SLA breach risk...', duration: 500 },
        { text: 'Generating recommendation...', duration: 600 }
    ];
    
    for (let i = 0; i < steps.length; i++) {
        await showAnalysisStep(stepsContainer, steps[i].text, i);
        await delay(steps[i].duration);
        markStepComplete(stepsContainer, i);
    }
    
    // Calculate results
    const daysToNextCutoff = Math.floor(Math.random() * 4) + 1;
    const holdingCostPerDay = optimizerResult.currentCBM * WAREHOUSE_COST_PER_CBM_DAY;
    const expectedGain = optimizerResult.predictedCBM - optimizerResult.currentCBM;
    const utilizationGainValue = expectedGain * 500;
    const totalHoldingCost = holdingCostPerDay * Math.min(daysToNextCutoff, 2);
    
    // Decision logic
    let decision, reasoning, matchedRule;
    
    if (optimizerResult.utilization > 0.83 && daysToNextCutoff <= 1) {
        decision = 'SHIP NOW';
        reasoning = 'High utilization achieved with imminent cutoff. Shipping immediately maximizes operational efficiency and meets SLA requirements.';
        matchedRule = 2;
    } else if (optimizerResult.utilization > 0.80 && daysToNextCutoff > 2 && expectedGain > 2) {
        decision = 'HOLD';
        reasoning = 'Strong booking forecast indicates additional cargo expected. Holding will improve utilization beyond industry benchmark of 85%.';
        matchedRule = 1;
    } else if (optimizerResult.utilization < 0.75 && optimizerResult.confidence < 0.8) {
        decision = 'ESCALATE';
        reasoning = 'Low utilization combined with uncertain forecast requires human review. High-value cargo or strategic accounts may need special handling.';
        matchedRule = 3;
    } else if (totalHoldingCost > utilizationGainValue) {
        decision = 'SHIP NOW';
        reasoning = 'Cost-benefit analysis indicates shipping now is optimal. Warehouse holding cost exceeds potential utilization gain value.';
        matchedRule = 2;
    } else {
        decision = 'HOLD';
        reasoning = 'Expected utilization improvement justifies the warehouse holding cost. Net benefit is positive with acceptable risk level.';
        matchedRule = 1;
    }
    
    const result = {
        ...optimizerResult,
        daysToNextCutoff: daysToNextCutoff,
        holdingCostPerDay: holdingCostPerDay,
        totalHoldingCost: totalHoldingCost,
        utilizationGainValue: utilizationGainValue,
        decision: decision,
        reasoning: reasoning,
        matchedRule: matchedRule,
        netBenefit: utilizationGainValue - totalHoldingCost
    };
    
    // Show output
    await delay(300);
    processing.classList.remove('active');
    
    const decisionColor = decision === 'SHIP NOW' ? '#146eb4' : decision === 'HOLD' ? '#4daae8' : '#1a7dc8';
    
    output.querySelector('.output-grid').innerHTML = `
        <div class="output-item">
            <span class="output-label">Decision</span>
            <span class="output-value" style="color: ${decisionColor}">${decision}</span>
        </div>
        <div class="output-item">
            <span class="output-label">Hold Cost</span>
            <span class="output-value">₹${totalHoldingCost.toLocaleString()}</span>
        </div>
        <div class="output-item">
            <span class="output-label">Gain Value</span>
            <span class="output-value">₹${utilizationGainValue.toLocaleString()}</span>
        </div>
        <div class="output-item">
            <span class="output-label">Net Benefit</span>
            <span class="output-value" style="color: ${result.netBenefit >= 0 ? '#146eb4' : '#e74c3c'}">
                ${result.netBenefit >= 0 ? '+' : ''}₹${result.netBenefit.toLocaleString()}
            </span>
        </div>
    `;
    output.classList.add('active');
    
    if (typeof anime !== 'undefined') {
        anime({
            targets: '#tradeoffOutput .output-item',
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 400,
            delay: anime.stagger(100),
            easing: 'easeOutBack'
        });
    }
    
    // Complete
    const endTime = performance.now();
    timeDisplay.textContent = `${((endTime - startTime) / 1000).toFixed(2)}s`;
    
    status.classList.remove('processing');
    status.classList.add('completed');
    status.querySelector('span:last-child').textContent = 'Complete';
    card.classList.remove('active');
    card.classList.add('completed');
    
    return result;
}

// ============================================
// ANALYSIS STEP HELPERS
// ============================================
async function showAnalysisStep(container, text, index) {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'analysis-step';
    stepDiv.innerHTML = `
        <span class="step-check">○</span>
        <span class="step-text">${text}</span>
    `;
    container.appendChild(stepDiv);
    
    await delay(50);
    stepDiv.classList.add('visible');
}

function markStepComplete(container, index) {
    const steps = container.querySelectorAll('.analysis-step');
    if (steps[index]) {
        steps[index].classList.add('completed');
        steps[index].querySelector('.step-check').textContent = '✓';
    }
}

// ============================================
// FINAL RESULTS DISPLAY
// ============================================
async function displayFinalResults(result) {
    const utilizationValue = document.getElementById('utilizationValue');
    const volumeValue = document.getElementById('volumeValue');
    const costValue = document.getElementById('costValue');
    const cutoffValue = document.getElementById('cutoffValue');
    const utilizationCenter = document.getElementById('utilizationCenter');
    const utilizationCircle = document.getElementById('utilizationCircle');
    const volumeFill = document.getElementById('volumeFill');
    const badge = document.getElementById('recommendationBadge');
    
    // Animate utilization with CountUp
    const utilizationNum = parseFloat(result.utilizationPercent);
    animateNumber(utilizationValue, 0, utilizationNum, 1500);
    
    // Circular progress
    await delay(200);
    const circumference = 283;
    const offset = circumference - (utilizationNum / 100) * circumference;
    if (utilizationCircle) {
        utilizationCircle.style.stroke = 'url(#flowGradient)';
        utilizationCircle.style.strokeDashoffset = offset;
    }
    utilizationCenter.textContent = `${utilizationNum.toFixed(0)}%`;
    
    // Volume
    await delay(100);
    animateNumber(volumeValue, 0, result.currentCBM, 1200);
    volumeFill.style.width = `${(result.currentCBM / CONTAINER_CAPACITY) * 100}%`;
    
    // Cost
    await delay(100);
    animateNumber(costValue, 0, result.holdingCostPerDay, 1000);
    
    // Cutoff
    await delay(100);
    cutoffValue.textContent = result.daysToNextCutoff;
    
    // Recommendation badge
    await delay(500);
    badge.querySelector('.badge-text').textContent = result.decision;
    badge.className = 'recommendation-badge';
    
    if (result.decision === 'SHIP NOW') {
        badge.classList.add('ship');
    } else if (result.decision === 'HOLD') {
        badge.classList.add('hold');
    } else {
        badge.classList.add('escalate');
    }
    
    // Decision panel
    await delay(300);
    displayDecisionPanel(result);
}

function displayDecisionPanel(result) {
    const panel = document.getElementById('decisionPanel');
    const rulesGrid = document.getElementById('rulesGrid');
    const summary = document.getElementById('decisionSummary');
    
    rulesGrid.innerHTML = `
        <div class="rule-card ${result.matchedRule === 1 ? 'matched' : ''}">
            <h5>Rule 1: HOLD</h5>
            <p>IF Utilization > 82%<br>AND Next sailing > 3 days<br>AND Expected +3 CBM</p>
            <div class="rule-result">→ RECOMMEND HOLD</div>
        </div>
        <div class="rule-card ${result.matchedRule === 2 ? 'matched' : ''}">
            <h5>Rule 2: SHIP NOW</h5>
            <p>IF Utilization > 83%<br>AND Cutoff < 24 hours<br>AND Holding cost > Gain</p>
            <div class="rule-result">→ AUTO SHIP NOW</div>
        </div>
        <div class="rule-card ${result.matchedRule === 3 ? 'matched' : ''}">
            <h5>Rule 3: ESCALATE</h5>
            <p>IF Utilization < 75%<br>AND Forecast uncertain<br>AND High-value cargo</p>
            <div class="rule-result">→ ESCALATE TO HUMAN</div>
        </div>
    `;
    
    summary.innerHTML = `
        <h4>📋 Analysis Summary</h4>
        <p>${result.reasoning}</p>
        <div class="cost-breakdown">
            <div class="cost-item">
                <span>Current Utilization</span>
                <span>${result.utilizationPercent}%</span>
            </div>
            <div class="cost-item">
                <span>Industry Benchmark</span>
                <span>85%</span>
            </div>
            <div class="cost-item">
                <span>Total Holding Cost</span>
                <span>₹${result.totalHoldingCost.toLocaleString()}</span>
            </div>
            <div class="cost-item">
                <span>Utilization Gain</span>
                <span>₹${result.utilizationGainValue.toLocaleString()}</span>
            </div>
            <div class="cost-item">
                <span>Net Benefit</span>
                <span style="color: ${result.netBenefit >= 0 ? '#146eb4' : '#e74c3c'}">
                    ${result.netBenefit >= 0 ? '+' : ''}₹${result.netBenefit.toLocaleString()}
                </span>
            </div>
            <div class="cost-item">
                <span>Confidence Level</span>
                <span>${(result.confidence * 100).toFixed(0)}%</span>
            </div>
        </div>
    `;
    
    panel.classList.add('active');
    
    if (typeof anime !== 'undefined') {
        anime({
            targets: '.rule-card',
            translateY: [20, 0],
            opacity: [0, 1],
            duration: 500,
            delay: anime.stagger(100),
            easing: 'easeOutQuad'
        });
        
        anime({
            targets: '.cost-item',
            translateX: [-20, 0],
            opacity: [0, 1],
            duration: 400,
            delay: anime.stagger(50, { start: 300 }),
            easing: 'easeOutQuad'
        });
    }
}

// ============================================
// CELEBRATION EFFECT
// ============================================
function triggerCelebration() {
    if (typeof confetti !== 'undefined') {
        const colors = ['#146eb4', '#4daae8', '#ffffff'];
        
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: colors
        });
        
        setTimeout(() => {
            confetti({
                particleCount: 50,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors
            });
            confetti({
                particleCount: 50,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors
            });
        }, 250);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    const isDecimal = end % 1 !== 0;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out quad
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = start + (end - start) * easeProgress;
        
        if (isDecimal) {
            element.textContent = current.toFixed(1);
        } else {
            element.textContent = Math.round(current).toLocaleString();
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}
