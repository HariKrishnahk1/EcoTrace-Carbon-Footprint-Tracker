// -------------------------------------------------------------
// EcoTrace Application State & Configuration
// -------------------------------------------------------------

// Active user session data
let userProfile = {
    name: "",
    avatar: "🌿",
    target: 400, // kg CO2/month
    points: 0,
    completedChallenges: [],
    joinedChallenges: [],
    history: [380, 350, 310] // Weekly historical baseline data points
};

// Constant Emission Coefficients (kg CO2 per unit)
const COEFF = {
    car_petrol: 0.21,       // per km
    ev_electricity: 0.05,  // per km (average grid charging)
    public_transit: 0.04,  // per km (bus/train average)
    flight_short: 250,     // per short-haul flight (domestic)
    electricity_kwh: 0.85,  // per kWh
    gas_m3: 1.9,           // per m3 natural gas
    tree_absorption: 22    // kg CO2 absorbed by one mature tree in 1 year
};

// Global Chart references
let breakdownChart = null;
let historyChart = null;

// Mock Leaderboard users
let mockUsers = [
    { name: "Sophia Green", avatar: "🦊", score: 180.5, points: 950 },
    { name: "Liam River", avatar: "🚲", score: 260.0, points: 720 },
    { name: "Emma Forest", avatar: "🐼", score: 320.2, points: 610 },
    { name: "Lucas Solar", avatar: "⚡", score: 450.0, points: 410 },
    { name: "Oliver Cloud", avatar: "🌿", score: 620.8, points: 150 }
];

// Eco Challenges Database
const CHALLENGES = [
    {
        id: "meatless_week",
        title: "Go Meatless for 3 Days",
        desc: "Swap meat for delicious plant-based alternatives for three days this week.",
        difficulty: "medium",
        impact: 25, // kg CO2 saved
        points: 120,
        icon: "fa-solid fa-salad"
    },
    {
        id: "green_commute",
        title: "Active Commuter",
        desc: "Walk, cycle, or use public transport instead of driving for at least 20 km this week.",
        difficulty: "medium",
        impact: 35,
        points: 150,
        icon: "fa-solid fa-bicycle"
    },
    {
        id: "unplug_standby",
        title: "Standby Zero",
        desc: "Turn off all standby electronics and chargers at the wall overnight for a full week.",
        difficulty: "easy",
        impact: 10,
        points: 80,
        icon: "fa-solid fa-plug"
    },
    {
        id: "cold_laundry",
        title: "Cold Wash Only",
        desc: "Wash all laundry loads at 30°C or cold water cycles to conserve water heating energy.",
        difficulty: "easy",
        impact: 8,
        points: 60,
        icon: "fa-solid fa-temperature-empty"
    },
    {
        id: "clean_provider",
        title: "Green Power Pledger",
        desc: "Set your clean energy provider ratio to at least 50% in the calculator settings.",
        difficulty: "hard",
        impact: 85,
        points: 250,
        icon: "fa-solid fa-solar-panel"
    },
    {
        id: "compost_hero",
        title: "Zero Waste Hero",
        desc: "Compost organic waste and recycle perfectly for a week, cutting landfill trash to zero.",
        difficulty: "hard",
        impact: 20,
        points: 180,
        icon: "fa-solid fa-trash-arrow-up"
    }
];

// Smart Tips Rotation
const SMART_TIPS = [
    { title: "Commute Clean", desc: "Switching just one 10km car ride to a bike ride weekly saves about 100 kg CO₂ annually!", icon: "fa-bicycle" },
    { title: "Unplug Devices", desc: "Phantom power loads can account for 10% of your home electricity bill. Unplug chargers!", icon: "fa-plug" },
    { title: "Eco Temperature", desc: "Setting your AC just 1°C higher or heating 1°C lower can reduce your energy usage by up to 10%.", icon: "fa-temperature-half" },
    { title: "Eat Seasonally", desc: "Eating locally produced, seasonal food cuts down emissions from shipping and greenhouse heating.", icon: "fa-apple-whole" },
    { title: "Recycle Smart", desc: "Recycling 1 ton of paper saves 17 trees, 7,000 gallons of water, and 4,100 kilowatt-hours of electricity.", icon: "fa-recycle" }
];

// -------------------------------------------------------------
// Application Initializer
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // 1. Theme Configuration
    initTheme();

    // 2. Load User Profile from localStorage
    loadProfile();

    // 3. Setup Navigation Event Listeners
    setupNavigation();

    // 4. Initialize charts (with zero/default data if not calculated yet)
    initCharts();

    // 5. Render active challenges list
    renderChallenges();

    // 6. Setup slider initial values & indicators
    initSliders();

    // 7. Update date display
    updateDateDisplay();

    // 8. Auto-calculate based on baseline/stored slider values
    performFootprintCalculation(true); // silent initial load

    // 9. Load Leaderboard & display quick tips
    updateLeaderboard();
    rotateSmartTip();
});

// -------------------------------------------------------------
// Profile & Onboarding Handlers
// -------------------------------------------------------------
function loadProfile() {
    const saved = localStorage.getItem("ecotrace_user");
    if (saved) {
        userProfile = JSON.parse(saved);
        document.getElementById("onboarding-modal").classList.add("hidden");
        updateSidebarProfile();
    } else {
        document.getElementById("onboarding-modal").classList.remove("hidden");
    }
}

// Handle Form Submission for Onboarding
document.getElementById("onboarding-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("username").value.trim();
    const avatarInput = document.querySelector('input[name="avatar"]:checked').value;
    const targetInput = parseInt(document.getElementById("monthly-target").value) || 400;

    userProfile.name = nameInput;
    userProfile.avatar = avatarInput;
    userProfile.target = targetInput;
    userProfile.points = 0;
    userProfile.completedChallenges = [];
    userProfile.joinedChallenges = [];
    userProfile.history = [380, 350, 310];

    saveProfile();
    
    // Hide onboarding overlay with animation
    document.getElementById("onboarding-modal").style.opacity = 0;
    setTimeout(() => {
        document.getElementById("onboarding-modal").classList.add("hidden");
        // recalculate to update UI
        performFootprintCalculation();
        updateLeaderboard();
        showToast(`Welcome ${nameInput}! Let's make a difference.`);
    }, 300);
});

function saveProfile() {
    localStorage.setItem("ecotrace_user", JSON.stringify(userProfile));
    updateSidebarProfile();
}

function updateSidebarProfile() {
    document.getElementById("header-avatar").innerText = userProfile.avatar || "🌿";
    document.getElementById("header-name").innerText = userProfile.name || "Eco Explorer";
    document.getElementById("user-points").innerHTML = `<i class="fa-solid fa-star"></i> ${userProfile.points} Points`;
    document.getElementById("dashboard-target-label").innerText = `Target: ${userProfile.target} kg CO₂`;
}

function openEditProfile() {
    document.getElementById("edit-username").value = userProfile.name;
    document.getElementById("edit-monthly-target").value = userProfile.target;
    toggleModal("profile-modal", true);
}

document.getElementById("edit-profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    userProfile.name = document.getElementById("edit-username").value.trim();
    userProfile.target = parseInt(document.getElementById("edit-monthly-target").value) || 400;
    saveProfile();
    performFootprintCalculation();
    updateLeaderboard();
    toggleModal("profile-modal", false);
    showToast("Profile settings updated successfully!");
});

function toggleModal(modalId, isVisible) {
    const modal = document.getElementById(modalId);
    if (isVisible) {
        modal.classList.remove("hidden");
        modal.style.opacity = 1;
    } else {
        modal.style.opacity = 0;
        setTimeout(() => modal.classList.add("hidden"), 300);
    }
}

// -------------------------------------------------------------
// Dark / Light Theme Logic
// -------------------------------------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem("ecotrace_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeToggleButton(savedTheme);

    document.getElementById("theme-toggle").addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const nextTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem("ecotrace_theme", nextTheme);
        updateThemeToggleButton(nextTheme);
        // Refresh charts color styles for dark mode compatibility
        if (breakdownChart && historyChart) {
            updateChartsColors(nextTheme);
        }
    });
}

function updateThemeToggleButton(theme) {
    const btn = document.getElementById("theme-toggle");
    if (theme === "dark") {
        btn.innerHTML = `<i class="fa-solid fa-sun"></i> <span>Light Mode</span>`;
    } else {
        btn.innerHTML = `<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>`;
    }
}

// -------------------------------------------------------------
// Tabs Navigation
// -------------------------------------------------------------
function setupNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const tabName = item.getAttribute("data-tab");
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Update active nav link
    document.querySelectorAll(".nav-item").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("data-tab") === tabName) {
            link.classList.add("active");
        }
    });

    // Update active pane
    document.querySelectorAll(".tab-pane").forEach(pane => {
        pane.classList.add("hidden");
        pane.classList.remove("active");
    });
    const targetPane = document.getElementById(`tab-${tabName}`);
    targetPane.classList.remove("hidden");
    targetPane.classList.add("active");

    // Update Title Banner
    const titles = {
        "dashboard": ["Dashboard Overview", "Track your carbon footprints and green metrics."],
        "calculator": ["Carbon Footprint Calculator", "Input your daily/monthly habits to evaluate your footprint."],
        "challenges": ["Active Carbon Challenges", "Make minor life changes, lower your footprint, and win badges!"],
        "leaderboard": ["Global Eco Leaderboard", "Compare your metrics with other eco warriors globally."],
        "ai-advisor": ["AI Eco-Coach Chat", "Simulate artificial intelligence insights on your current metrics."]
    };
    document.getElementById("page-title").innerText = titles[tabName][0];
    document.getElementById("page-subtitle").innerText = titles[tabName][1];

    // Specific triggers on switching tabs
    if (tabName === "dashboard") {
        // Redraw charts to prevent layout scaling bugs
        if (breakdownChart) breakdownChart.resize();
        if (historyChart) historyChart.resize();
    }
}

// -------------------------------------------------------------
// Calculator Interface Helpers
// -------------------------------------------------------------
function initSliders() {
    updateSliderVal('car', 'km');
    updateSliderVal('ev', 'km');
    updateSliderVal('public', 'km');
    updateSliderVal('electricity', 'kWh');
    updateSliderVal('clean-energy', '%');
    updateSliderVal('gas', 'm³');
}

function updateSliderVal(sliderId, unit) {
    const slider = document.getElementById(`input-${sliderId}`);
    const display = document.getElementById(`val-${sliderId}`);
    if (slider && display) {
        display.innerText = `${slider.value} ${unit}`;
    }
}

function switchCalcStep(stepId) {
    document.querySelectorAll(".calc-step-pane").forEach(pane => {
        pane.classList.add("hidden");
        pane.classList.remove("active");
    });
    document.getElementById(stepId).classList.remove("hidden");
    document.getElementById(stepId).classList.add("active");

    document.querySelectorAll(".calc-tab-btn").forEach(btn => {
        btn.classList.remove("active");
        if (btn.getAttribute("onclick").includes(stepId)) {
            btn.classList.add("active");
        }
    });
}

// -------------------------------------------------------------
// Math Logic & Metrics Computations
// -------------------------------------------------------------
function performFootprintCalculation(isSilent = false) {
    // Inputs extraction
    const car = parseFloat(document.getElementById("input-car").value) || 0;
    const ev = parseFloat(document.getElementById("input-ev").value) || 0;
    const transit = parseFloat(document.getElementById("input-public").value) || 0;
    const flights = parseFloat(document.getElementById("input-flights").value) || 0;
    
    const electricity = parseFloat(document.getElementById("input-electricity").value) || 0;
    const cleanEnergyShare = parseFloat(document.getElementById("input-clean-energy").value) || 0;
    const gas = parseFloat(document.getElementById("input-gas").value) || 0;
    
    const dietVal = parseFloat(document.getElementById("input-diet").value) || 200;
    const wasteVal = parseFloat(document.getElementById("input-waste").value) || 30;
    const recyclingChecked = document.getElementById("input-recycling").checked;

    // Formulas
    // We multiply weekly vehicle travels by 4.33 to obtain monthly approximations
    const transportEmissions = (car * COEFF.car_petrol * 4.33) + 
                                (ev * COEFF.ev_electricity * 4.33) + 
                                (transit * COEFF.public_transit * 4.33) + 
                                ((flights * COEFF.flight_short) / 12);

    const electricityEmissions = electricity * COEFF.electricity_kwh * (1 - cleanEnergyShare / 100);
    const gasEmissions = gas * COEFF.gas_m3;
    const energyEmissions = electricityEmissions + gasEmissions;

    const recyclingReduction = recyclingChecked ? 15 : 0;
    const dietLifestyleEmissions = Math.max(0, dietVal + wasteVal - recyclingReduction);

    const totalEmissions = transportEmissions + energyEmissions + dietLifestyleEmissions;

    // Update state
    userProfile.currentScore = totalEmissions;
    
    // Auto-update UI
    if (!isSilent) {
        document.getElementById("calc-results-card").classList.remove("hidden");
        document.getElementById("results-score-value").innerText = totalEmissions.toFixed(2);
        
        document.getElementById("results-val-transport").innerText = `${transportEmissions.toFixed(0)} kg`;
        document.getElementById("results-val-energy").innerText = `${energyEmissions.toFixed(0)} kg`;
        document.getElementById("results-val-diet").innerText = `${dietLifestyleEmissions.toFixed(0)} kg`;

        // Calculate maximum component for bar widths
        const maxVal = Math.max(transportEmissions, energyEmissions, dietLifestyleEmissions, 1);
        document.getElementById("breakdown-bar-transport").style.width = `${(transportEmissions / maxVal) * 100}%`;
        document.getElementById("breakdown-bar-energy").style.width = `${(energyEmissions / maxVal) * 100}%`;
        document.getElementById("breakdown-bar-diet").style.width = `${(dietLifestyleEmissions / maxVal) * 100}%`;

        // Target comparisons
        const compBadge = document.getElementById("results-comparison");
        const ratio = totalEmissions / userProfile.target;
        if (ratio <= 0.8) {
            compBadge.innerText = `🌱 Excellent! ${(100 - ratio*100).toFixed(0)}% below target limit`;
            compBadge.className = "comparison-badge badge-success";
        } else if (ratio <= 1.0) {
            compBadge.innerText = `👍 Good! Within target bounds`;
            compBadge.className = "comparison-badge badge-success";
        } else {
            compBadge.innerText = `⚠️ Over budget by ${(ratio*100 - 100).toFixed(0)}%`;
            compBadge.className = "comparison-badge badge-warning text-danger";
        }

        // Show scroll results highlight
        document.getElementById("calc-results-card").scrollIntoView({ behavior: 'smooth' });
        showToast("Carbon footprint re-calculated!");
    }

    updateDashboardKPIs(totalEmissions, transportEmissions, energyEmissions, dietLifestyleEmissions);
}

function updateDashboardKPIs(total, transport, energy, diet) {
    // Current total
    document.getElementById("dashboard-score").innerText = `${total.toFixed(2)} kg`;

    // Progress limit bar
    const ratio = Math.min(total / userProfile.target, 1);
    const progressFill = document.getElementById("dashboard-progress-bar");
    const progressPerc = document.getElementById("progress-percentage");
    const progressStatus = document.getElementById("progress-status");

    progressFill.style.width = `${ratio * 100}%`;
    progressPerc.innerText = `${(ratio * 100).toFixed(0)}% of monthly target limit (${userProfile.target} kg) used`;

    if (total <= userProfile.target) {
        progressFill.style.background = "linear-gradient(90deg, var(--color-accent) 0%, var(--color-primary) 100%)";
        progressStatus.innerText = "Excellent! Under budget";
        progressStatus.className = "text-success";
        document.getElementById("emissions-status").innerText = "Under monthly cap Limit";
        document.getElementById("emissions-status").className = "trend trend-success";
    } else {
        progressFill.style.background = "var(--color-danger)";
        progressStatus.innerText = "Exceeded carbon target limit!";
        progressStatus.className = "text-danger";
        document.getElementById("emissions-status").innerText = "Above target budget!";
        document.getElementById("emissions-status").className = "trend trend-danger";
    }

    // Equivalent trees planted calculator
    // Annual emission = monthly * 12. Tree absorbs COEFF.tree_absorption (22) kg per year
    const annualCarbon = total * 12;
    const treesNeeded = Math.ceil(annualCarbon / COEFF.tree_absorption);
    document.getElementById("dashboard-trees").innerText = `${treesNeeded} Trees`;
    document.getElementById("tree-counter-text").innerHTML = `It takes <strong>${treesNeeded}</strong> mature trees growing for a year to absorb your current footprints.`;

    // Render tree visualizer
    renderTreeVisualizer(treesNeeded);

    // AI advisor carbon value
    document.getElementById("offset-annual-co2").innerText = `${annualCarbon.toFixed(2)} kg CO₂`;
    document.getElementById("offset-details-trees").innerText = treesNeeded.toString();
    document.getElementById("offset-details-solar").innerText = Math.round(annualCarbon / 1.2).toString(); // ~1.2kg solar equivalent per day
    document.getElementById("offset-details-trash").innerText = Math.round(annualCarbon / 2.5).toString(); // ~2.5kg recycled garbage equivalent

    // Update charts data
    updateChartsData([transport, energy, diet]);
}

// -------------------------------------------------------------
// Visual Tree Offset Renderer
// -------------------------------------------------------------
function renderTreeVisualizer(numTrees) {
    const forest = document.getElementById("tree-forest");
    forest.innerHTML = "";
    
    // We cap visually represented trees at 24 to not crowd the UI
    const maxVisibleTrees = Math.min(numTrees, 24);
    for (let i = 0; i < maxVisibleTrees; i++) {
        const span = document.createElement("span");
        span.className = "forest-tree";
        span.innerText = "🌳";
        span.style.animationDelay = `${i * 0.05}s`;
        forest.appendChild(span);
    }
    
    if (numTrees > 24) {
        const extraSpan = document.createElement("span");
        extraSpan.className = "badge badge-success";
        extraSpan.style.alignSelf = "center";
        extraSpan.innerText = `+ ${numTrees - 24} more`;
        forest.appendChild(extraSpan);
    }

    if (numTrees === 0) {
        forest.innerHTML = `<span style="font-size:0.9rem; color:var(--text-muted);">Calculate carbon to grow visual trees.</span>`;
    }
}

// -------------------------------------------------------------
// Chart.js Configurations
// -------------------------------------------------------------
function initCharts() {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
    const textPrimary = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
    const borderVal = getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim();

    // 1. Doughnut Breakdown Chart
    const ctxBreakdown = document.getElementById('breakdownChart').getContext('2d');
    breakdownChart = new Chart(ctxBreakdown, {
        type: 'doughnut',
        data: {
            labels: ['Transportation', 'Home Energy', 'Diet & Lifestyle'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [
                    '#ef5350', // Danger / Red
                    '#ffa726', // Warning / Orange
                    '#66bb6a'  // Success / Green
                ],
                borderWidth: currentTheme === 'dark' ? 2 : 1,
                borderColor: currentTheme === 'dark' ? '#17271f' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textPrimary,
                        font: { family: 'Outfit', size: 12 }
                    }
                }
            }
        }
    });

    // 2. Weekly Line Chart
    const ctxHistory = document.getElementById('historyChart').getContext('2d');
    historyChart = new Chart(ctxHistory, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Current'],
            datasets: [{
                label: 'Monthly CO₂ Run-rate (kg)',
                data: [...userProfile.history, 0],
                borderColor: '#4caf50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                tension: 0.3,
                fill: true,
                borderWidth: 3,
                pointBackgroundColor: '#2e7d32',
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { color: borderVal },
                    ticks: { color: textPrimary, font: { family: 'Outfit' } }
                },
                y: {
                    grid: { color: borderVal },
                    ticks: { color: textPrimary, font: { family: 'Outfit' } }
                }
            }
        }
    });
}

function updateChartsData(categoryData) {
    if (breakdownChart) {
        breakdownChart.data.datasets[0].data = categoryData;
        breakdownChart.update();
    }
    
    if (historyChart) {
        const currentData = userProfile.history;
        const currentScore = userProfile.currentScore || 0;
        historyChart.data.datasets[0].data = [...currentData, currentScore];
        historyChart.update();
    }
}

function addMockDataPoint() {
    const lastScore = userProfile.currentScore || 300;
    // create a realistic variations
    const randomized = Math.max(50, lastScore + (Math.random() * 60 - 30));
    userProfile.history.push(Math.round(randomized));
    if (userProfile.history.length > 5) {
        userProfile.history.shift(); // Keep maximum 5 elements
    }
    
    // Update labels count
    const labels = [];
    for (let i = 0; i < userProfile.history.length; i++) {
        labels.push(`Week ${i + 1}`);
    }
    labels.push('Current');
    
    historyChart.data.labels = labels;
    historyChart.data.datasets[0].data = [...userProfile.history, lastScore];
    historyChart.update();
    
    saveProfile();
    showToast("Added new week data to tracking history!");
}

function updateChartsColors(theme) {
    const textPrimary = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
    const borderVal = getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim();

    if (breakdownChart) {
        breakdownChart.options.plugins.legend.labels.color = textPrimary;
        breakdownChart.data.datasets[0].borderColor = theme === 'dark' ? '#17271f' : '#ffffff';
        breakdownChart.data.datasets[0].borderWidth = theme === 'dark' ? 2 : 1;
        breakdownChart.update();
    }

    if (historyChart) {
        historyChart.options.scales.x.grid.color = borderVal;
        historyChart.options.scales.x.ticks.color = textPrimary;
        historyChart.options.scales.y.grid.color = borderVal;
        historyChart.options.scales.y.ticks.color = textPrimary;
        historyChart.update();
    }
}

// -------------------------------------------------------------
// Challenges Logic
// -------------------------------------------------------------
function renderChallenges() {
    const container = document.getElementById("challenges-container");
    container.innerHTML = "";

    CHALLENGES.forEach(ch => {
        const isJoined = userProfile.joinedChallenges.includes(ch.id);
        const isCompleted = userProfile.completedChallenges.includes(ch.id);

        let buttonHTML = "";
        if (isCompleted) {
            buttonHTML = `<button class="btn btn-secondary btn-block" disabled><i class="fa-solid fa-circle-check text-success"></i> Completed</button>`;
        } else if (isJoined) {
            buttonHTML = `
                <div class="challenge-actions">
                    <button class="btn btn-primary btn-block" onclick="completeChallenge('${ch.id}')">Complete Challenge</button>
                    <button class="btn btn-secondary btn-sm" onclick="quitChallenge('${ch.id}')" title="Leave"><i class="fa-solid fa-xmark"></i></button>
                </div>
            `;
        } else {
            buttonHTML = `<button class="btn btn-secondary btn-block" onclick="joinChallenge('${ch.id}')">Join Challenge</button>`;
        }

        const card = document.createElement("div");
        card.className = "card glass challenge-card animated fadeIn";
        card.innerHTML = `
            <div class="challenge-info">
                <span class="challenge-badge ${ch.difficulty}">${ch.difficulty}</span>
                <h3 class="challenge-title"><i class="${ch.icon} text-success"></i> ${ch.title}</h3>
                <p class="challenge-desc">${ch.desc}</p>
            </div>
            <div>
                <div class="challenge-impact">
                    <span>CO₂ Saving:</span>
                    <span class="text-success">-${ch.impact} kg/month</span>
                </div>
                <div class="challenge-impact">
                    <span>Reward:</span>
                    <span class="text-success"><i class="fa-solid fa-star"></i> +${ch.points} pts</span>
                </div>
                ${buttonHTML}
            </div>
        `;
        container.appendChild(card);
    });
}

function joinChallenge(id) {
    if (!userProfile.joinedChallenges.includes(id)) {
        userProfile.joinedChallenges.push(id);
        saveProfile();
        renderChallenges();
        showToast("Joined Challenge! Try to complete it this week.");
    }
}

function quitChallenge(id) {
    userProfile.joinedChallenges = userProfile.joinedChallenges.filter(chId => chId !== id);
    saveProfile();
    renderChallenges();
    showToast("Left challenge.");
}

function completeChallenge(id) {
    const challenge = CHALLENGES.find(ch => ch.id === id);
    if (challenge && !userProfile.completedChallenges.includes(id)) {
        // Award points
        userProfile.points += challenge.points;
        userProfile.completedChallenges.push(id);
        // Remove from joined list
        userProfile.joinedChallenges = userProfile.joinedChallenges.filter(chId => chId !== id);
        
        saveProfile();
        renderChallenges();
        updateLeaderboard();
        
        // Show success animation
        showToast(`🎉 Challenge Completed! +${challenge.points} Eco-Points!`);
    }
}

// -------------------------------------------------------------
// Global Leaderboard Rendering
// -------------------------------------------------------------
function updateLeaderboard() {
    const container = document.getElementById("leaderboard-list-container");
    if (!container) return;
    container.innerHTML = "";

    // Insert current user metrics into leaderboard values
    const currentUser = {
        name: userProfile.name || "Eco Explorer",
        avatar: userProfile.avatar || "🌿",
        score: userProfile.currentScore || 0,
        points: userProfile.points,
        isCurrent: true
    };

    // Filter out previous instances of current user if already there, then push
    let list = [...mockUsers, currentUser];

    // Sort by points descending. If points are tied, sort by carbon footprint ascending
    list.sort((a, b) => {
        if (b.points !== a.points) {
            return b.points - a.points;
        }
        return a.score - b.score;
    });

    list.forEach((user, index) => {
        const rank = index + 1;
        let rankClass = `col-rank rank-${rank}`;
        let rankDisplay = rank.toString();
        
        if (rank === 1) rankDisplay = "🏆";
        else if (rank === 2) rankDisplay = "🥈";
        else if (rank === 3) rankDisplay = "🥉";

        const row = document.createElement("div");
        row.className = `leaderboard-row ${user.isCurrent ? 'my-row' : ''}`;
        row.innerHTML = `
            <div class="${rankClass}">${rankDisplay}</div>
            <div class="col-user">
                <span class="avatar">${user.avatar}</span>
                <span>${user.name} ${user.isCurrent ? '(You)' : ''}</span>
            </div>
            <div class="col-carbon">${user.score.toFixed(1)} kg CO₂</div>
            <div class="col-points"><i class="fa-solid fa-star text-warning"></i> ${user.points}</div>
        `;
        container.appendChild(row);

        // If this is the current user, update their rank metrics on dashboard
        if (user.isCurrent) {
            document.getElementById("dashboard-rank").innerText = `#${rank}`;
            document.getElementById("leaderboard-my-rank").innerText = `Your Rank: #${rank}`;
            
            // Sub-status trends
            const rankLabel = document.getElementById("rank-progress");
            if (rank <= 3) {
                rankLabel.innerText = "Wow! Top-tier Eco Warrior!";
                rankLabel.className = "trend trend-success";
            } else {
                rankLabel.innerText = "Complete challenges to rise";
                rankLabel.className = "trend trend-info";
            }
        }
    });
}

// -------------------------------------------------------------
// AI Coach Custom Insights Engine
// -------------------------------------------------------------
function triggerAIAnalysis() {
    const total = userProfile.currentScore;
    const aiOutput = document.getElementById("ai-chat-output");
    
    // Add user question bubble to chat output
    const userBubble = document.createElement("div");
    userBubble.className = "chat-message user animated fadeIn";
    userBubble.innerHTML = `
        <div class="avatar">${userProfile.avatar}</div>
        <div class="message-bubble">
            <p>Can you analyze my current monthly footprint of ${total ? total.toFixed(1) : 0} kg CO₂ and give me personalized advice?</p>
        </div>
    `;
    aiOutput.appendChild(userBubble);
    aiOutput.scrollTop = aiOutput.scrollHeight;

    // Loading status inside AI button
    const analyzeBtn = document.getElementById("ai-analyze-btn");
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating custom advice...`;

    setTimeout(() => {
        // Calculate breakdown percentages
        const car = parseFloat(document.getElementById("input-car").value) || 0;
        const ev = parseFloat(document.getElementById("input-ev").value) || 0;
        const transit = parseFloat(document.getElementById("input-public").value) || 0;
        const flights = parseFloat(document.getElementById("input-flights").value) || 0;
        const electricity = parseFloat(document.getElementById("input-electricity").value) || 0;
        const cleanEnergyShare = parseFloat(document.getElementById("input-clean-energy").value) || 0;
        const gas = parseFloat(document.getElementById("input-gas").value) || 0;
        const recycling = document.getElementById("input-recycling").checked;

        const tEm = (car * COEFF.car_petrol * 4.33) + (ev * COEFF.ev_electricity * 4.33) + (transit * COEFF.public_transit * 4.33) + ((flights * COEFF.flight_short) / 12);
        const eEm = (electricity * COEFF.electricity_kwh * (1 - cleanEnergyShare / 100)) + (gas * COEFF.gas_m3);
        const dietVal = parseFloat(document.getElementById("input-diet").value) || 200;
        const wasteVal = parseFloat(document.getElementById("input-waste").value) || 30;
        const dEm = Math.max(0, dietVal + wasteVal - (recycling ? 15 : 0));

        let coachMessage = "";
        let actionItems = [];

        // Simple heuristic rule checks
        if (total === 0 || !total) {
            coachMessage = "Hello! I noticed you have not calculated your carbon footprint yet. Please input your transportation, home energy, and diet habits in the **Carbon Calculator** tab first so I can analyze real data!";
        } else {
            // Identify highest categories
            const maxEm = Math.max(tEm, eEm, dEm);
            coachMessage = `Analyzing your metrics... Your carbon emissions run-rate is **${total.toFixed(1)} kg CO₂/month**. `;

            if (total > userProfile.target) {
                coachMessage += `You are currently exceeding your goal limit by **${(total - userProfile.target).toFixed(1)} kg**. Let's target your highest emission source: **${maxEm === tEm ? 'Transportation' : maxEm === eEm ? 'Home Energy' : 'Diet & Lifestyle'}**!`;
            } else {
                coachMessage += `Great job! You are currently **under your target goal limit** of ${userProfile.target} kg. Let's optimize it even further.`;
            }

            // Create customized action cards
            if (car > 150) {
                const travelSavings = (100 * COEFF.car_petrol * 4.33).toFixed(0);
                actionItems.push(`🚲 **Car Travel reduction**: Reducing your fossil car usage by 100 km per week would cut about **${travelSavings} kg CO₂/month** from your footprint.`);
            }
            if (flights > 1) {
                const flightSavings = (COEFF.flight_short / 12).toFixed(0);
                actionItems.push(`✈️ **Flight Offset**: You log ${flights} short flights/year. Avoiding just one flight saves **${flightSavings} kg CO₂/month** average.`);
            }
            if (electricity > 200 && cleanEnergyShare < 40) {
                const solarSavings = (electricity * COEFF.electricity_kwh * 0.5).toFixed(0);
                actionItems.push(`💡 **Clean Electricity**: Increasing your renewable energy ratio to 50% reduces home energy footprint by **${solarSavings} kg CO₂/month**.`);
            }
            if (dietVal >= 500) {
                actionItems.push(`🥗 **Diet swap**: Switching from Meat-Lover/Mixed to Vegetarian values cuts food emissions by **${(dietVal - 200).toFixed(0)} kg CO₂/month**.`);
            }
            if (wasteVal > 10) {
                actionItems.push(`🗑️ **Zero Waste Action**: Implementing strict portion plans and composting can slash food waste emissions by **${(wasteVal - 10).toFixed(0)} kg CO₂/month**.`);
            }
            if (!recycling) {
                actionItems.push(`♻️ **Active Recycling**: Enrolling in local glass/paper recycling programs cuts waste footprint by **15 kg CO₂/month**.`);
            }

            // Base case advice
            if (actionItems.length === 0) {
                actionItems.push("🌱 Excellent metrics across all sectors! Offset remaining carbon by joining green tree-planting campaigns.");
            }
        }

        // Render AI chat response bubble
        const aiBubble = document.createElement("div");
        aiBubble.className = "chat-message ai animated fadeIn";
        
        let actionsListHTML = "";
        if (actionItems.length > 0) {
            actionsListHTML = `<ul class="ai-bullet-list">${actionItems.map(item => `<li>${item}</li>`).join("")}</ul>`;
        }

        aiBubble.innerHTML = `
            <div class="avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="message-bubble">
                <p>${coachMessage}</p>
                ${actionsListHTML}
                <p class="mt-3" style="font-size:0.82rem; color:var(--text-secondary);">Tip: Completing the challenges in the <strong>Eco Challenges</strong> tab will earn you points to climb the leaderboard!</p>
            </div>
        `;
        aiOutput.appendChild(aiBubble);
        aiOutput.scrollTop = aiOutput.scrollHeight;

        // Reset button state
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Perform AI Footprint Analysis`;
        showToast("AI Eco-Analysis completed!");
    }, 1200);
}

// -------------------------------------------------------------
// Toast & Utilities
// -------------------------------------------------------------
function showToast(message) {
    const toast = document.getElementById("toast-notification");
    const msg = document.getElementById("toast-message");
    msg.innerText = message;
    
    toast.classList.remove("hidden");
    
    // Clear existing timeout if trigger repeatedly
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    
    window.toastTimeout = setTimeout(() => {
        toast.classList.add("hidden");
    }, 3500);
}

function updateDateDisplay() {
    const options = { month: 'long', year: 'numeric' };
    const today  = new Date();
    document.getElementById("current-date").innerText = today.toLocaleDateString("en-US", options);
}

function rotateSmartTip() {
    const tipIndex = Math.floor(Math.random() * SMART_TIPS.length);
    const tip = SMART_TIPS[tipIndex];
    document.getElementById("quick-tip-title").innerText = tip.title;
    document.getElementById("quick-tip-desc").innerText = tip.desc;
    
    const tipIconContainer = document.querySelector(".tip-icon");
    tipIconContainer.innerHTML = `<i class="fa-solid ${tip.icon} text-success"></i>`;
}

// Rotate smart tip every 15 seconds
setInterval(rotateSmartTip, 15000);
