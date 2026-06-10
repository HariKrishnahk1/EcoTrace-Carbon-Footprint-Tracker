// -------------------------------------------------------------
// EcoTrace Application State & Configuration
// -------------------------------------------------------------
"use strict";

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

// Whitelisted avatars for input validation
const ALLOWED_AVATARS = ['🌿', '🦊', '🐼', '🚲', '⚡'];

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
const mockUsers = [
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

// DOM Caching Object
const DOM = {
    onboardingModal: null,
    onboardingForm: null,
    usernameInput: null,
    monthlyTargetInput: null,
    editProfileModal: null,
    editProfileForm: null,
    editUsernameInput: null,
    editMonthlyTargetInput: null,
    headerAvatar: null,
    headerName: null,
    userPointsBadge: null,
    dashboardTargetLabel: null,
    themeToggleBtn: null,
    pageTitle: null,
    pageSubtitle: null,
    dashboardEmissions: null,
    dashboardTrees: null,
    dashboardRank: null,
    dashboardRankProgress: null,
    dashboardProgressBar: null,
    progressPercentage: null,
    progressStatus: null,
    treeForest: null,
    treeCounterText: null,
    quickTipTitle: null,
    quickTipDesc: null,
    quickTipIcon: null,
    calcCarInput: null,
    calcEvInput: null,
    calcPublicInput: null,
    calcFlightsInput: null,
    calcElectricityInput: null,
    calcCleanEnergyInput: null,
    calcGasInput: null,
    calcDietSelect: null,
    calcWasteSelect: null,
    calcRecyclingCheckbox: null,
    calcResultsCard: null,
    resultsScoreValue: null,
    resultsValTransport: null,
    resultsValEnergy: null,
    resultsValDiet: null,
    resultsBarTransport: null,
    resultsBarEnergy: null,
    resultsBarDiet: null,
    resultsComparison: null,
    challengesContainer: null,
    leaderboardMyRank: null,
    leaderboardListContainer: null,
    aiChatOutput: null,
    aiAnalyzeBtn: null,
    offsetAnnualCo2: null,
    offsetDetailsTrees: null,
    offsetDetailsSolar: null,
    offsetDetailsTrash: null,
    toastNotification: null,
    toastMessage: null,
    currentDate: null
};

// Initialize DOM cache lookup
function initDOMCache() {
    DOM.onboardingModal = document.getElementById("onboarding-modal");
    DOM.onboardingForm = document.getElementById("onboarding-form");
    DOM.usernameInput = document.getElementById("username");
    DOM.monthlyTargetInput = document.getElementById("monthly-target");
    DOM.editProfileModal = document.getElementById("profile-modal");
    DOM.editProfileForm = document.getElementById("edit-profile-form");
    DOM.editUsernameInput = document.getElementById("edit-username");
    DOM.editMonthlyTargetInput = document.getElementById("edit-monthly-target");
    DOM.headerAvatar = document.getElementById("header-avatar");
    DOM.headerName = document.getElementById("header-name");
    DOM.userPointsBadge = document.getElementById("user-points");
    DOM.dashboardTargetLabel = document.getElementById("dashboard-target-label");
    DOM.themeToggleBtn = document.getElementById("theme-toggle");
    DOM.pageTitle = document.getElementById("page-title");
    DOM.pageSubtitle = document.getElementById("page-subtitle");
    DOM.dashboardEmissions = document.getElementById("dashboard-score");
    DOM.dashboardTrees = document.getElementById("dashboard-trees");
    DOM.dashboardRank = document.getElementById("dashboard-rank");
    DOM.dashboardRankProgress = document.getElementById("rank-progress");
    DOM.dashboardProgressBar = document.getElementById("dashboard-progress-bar");
    DOM.progressPercentage = document.getElementById("progress-percentage");
    DOM.progressStatus = document.getElementById("progress-status");
    DOM.treeForest = document.getElementById("tree-forest");
    DOM.treeCounterText = document.getElementById("tree-counter-text");
    DOM.quickTipTitle = document.getElementById("quick-tip-title");
    DOM.quickTipDesc = document.getElementById("quick-tip-desc");
    DOM.quickTipIcon = document.querySelector(".tip-icon");
    DOM.calcCarInput = document.getElementById("input-car");
    DOM.calcEvInput = document.getElementById("input-ev");
    DOM.calcPublicInput = document.getElementById("input-public");
    DOM.calcFlightsInput = document.getElementById("input-flights");
    DOM.calcElectricityInput = document.getElementById("input-electricity");
    DOM.calcCleanEnergyInput = document.getElementById("input-clean-energy");
    DOM.calcGasInput = document.getElementById("input-gas");
    DOM.calcDietSelect = document.getElementById("input-diet");
    DOM.calcWasteSelect = document.getElementById("input-waste");
    DOM.calcRecyclingCheckbox = document.getElementById("input-recycling");
    DOM.calcResultsCard = document.getElementById("calc-results-card");
    DOM.resultsScoreValue = document.getElementById("results-score-value");
    DOM.resultsValTransport = document.getElementById("results-val-transport");
    DOM.resultsValEnergy = document.getElementById("results-val-energy");
    DOM.resultsValDiet = document.getElementById("results-val-diet");
    DOM.resultsBarTransport = document.getElementById("breakdown-bar-transport");
    DOM.resultsBarEnergy = document.getElementById("breakdown-bar-energy");
    DOM.resultsBarDiet = document.getElementById("breakdown-bar-diet");
    DOM.resultsComparison = document.getElementById("results-comparison");
    DOM.challengesContainer = document.getElementById("challenges-container");
    DOM.leaderboardMyRank = document.getElementById("leaderboard-my-rank");
    DOM.leaderboardListContainer = document.getElementById("leaderboard-list-container");
    DOM.aiChatOutput = document.getElementById("ai-chat-output");
    DOM.aiAnalyzeBtn = document.getElementById("ai-analyze-btn");
    DOM.offsetAnnualCo2 = document.getElementById("offset-annual-co2");
    DOM.offsetDetailsTrees = document.getElementById("offset-details-trees");
    DOM.offsetDetailsSolar = document.getElementById("offset-details-solar");
    DOM.offsetDetailsTrash = document.getElementById("offset-details-trash");
    DOM.toastNotification = document.getElementById("toast-notification");
    DOM.toastMessage = document.getElementById("toast-message");
    DOM.currentDate = document.getElementById("current-date");
}

// -------------------------------------------------------------
// Application Initializer
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // 0. Initialize DOM elements cache
    initDOMCache();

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
// XSS Safety Escaper
// -------------------------------------------------------------
function escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/[&<>"']/g, (match) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;'
        };
        return map[match];
    });
}

// Format markdown bolding safely in text
function formatAIAdvice(message) {
    const escaped = escapeHTML(message);
    return escaped.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
}

// Format markdown bolding and append elements safely
function appendFormattedAdvice(container, text) {
    if (typeof text !== 'string') return;
    const parts = text.split(/\*\*(.*?)\*\*/g);
    for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 1) {
            const strong = document.createElement("strong");
            strong.textContent = parts[i];
            container.appendChild(strong);
        } else {
            if (parts[i]) {
                container.appendChild(document.createTextNode(parts[i]));
            }
        }
    }
}

// -------------------------------------------------------------
// Profile & Onboarding Handlers
// -------------------------------------------------------------
function loadProfile() {
    const saved = localStorage.getItem("ecotrace_user");
    if (saved) {
        try {
            const defaultProfile = {
                name: "",
                avatar: "🌿",
                target: 400,
                points: 0,
                completedChallenges: [],
                joinedChallenges: [],
                history: [380, 350, 310]
            };
            Object.assign(userProfile, defaultProfile, JSON.parse(saved));
        } catch (e) {
            console.error("Failed to parse user profile. Resetting.", e);
        }
        if (DOM.onboardingModal) DOM.onboardingModal.classList.add("hidden");
        updateSidebarProfile();
    } else {
        if (DOM.onboardingModal) DOM.onboardingModal.classList.remove("hidden");
    }
}

// Handle Form Submission for Onboarding
if (DOM.onboardingForm || document.getElementById("onboarding-form")) {
    const onboardForm = DOM.onboardingForm || document.getElementById("onboarding-form");
    onboardForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = (DOM.usernameInput ? DOM.usernameInput.value : document.getElementById("username").value).trim();
        const avatarChecked = document.querySelector('input[name="avatar"]:checked');
        const avatarCheckedVal = avatarChecked ? avatarChecked.value : "🌿";
        const avatarInput = ALLOWED_AVATARS.includes(avatarCheckedVal) ? avatarCheckedVal : "🌿";
        const targetRaw = parseInt(DOM.monthlyTargetInput ? DOM.monthlyTargetInput.value : document.getElementById("monthly-target").value);
        
        // Validation
        const targetInput = (isNaN(targetRaw) || targetRaw < 50 || targetRaw > 2000) ? 400 : targetRaw;

        userProfile.name = nameInput;
        userProfile.avatar = avatarInput;
        userProfile.target = targetInput;
        userProfile.points = 0;
        userProfile.completedChallenges = [];
        userProfile.joinedChallenges = [];
        userProfile.history = [380, 350, 310];

        saveProfile();
        
        // Hide onboarding overlay with animation
        const onboardModal = DOM.onboardingModal || document.getElementById("onboarding-modal");
        onboardModal.style.opacity = "0";
        setTimeout(() => {
            onboardModal.classList.add("hidden");
            // recalculate to update UI
            performFootprintCalculation();
            updateLeaderboard();
            showToast(`Welcome ${escapeHTML(nameInput)}! Let's make a difference.`);
        }, 300);
    });
}

function saveProfile() {
    localStorage.setItem("ecotrace_user", JSON.stringify(userProfile));
    updateSidebarProfile();
}

function updateSidebarProfile() {
    if (DOM.headerAvatar) DOM.headerAvatar.textContent = userProfile.avatar || "🌿";
    if (DOM.headerName) DOM.headerName.textContent = userProfile.name || "Eco Explorer";
    if (DOM.userPointsBadge) {
        DOM.userPointsBadge.textContent = "";
        const starIcon = document.createElement("i");
        starIcon.className = "fa-solid fa-star";
        starIcon.setAttribute("aria-hidden", "true");
        DOM.userPointsBadge.appendChild(starIcon);
        DOM.userPointsBadge.appendChild(document.createTextNode(` ${userProfile.points} Points`));
    }
    if (DOM.dashboardTargetLabel) DOM.dashboardTargetLabel.textContent = `Target: ${userProfile.target} kg CO₂`;
}

function openEditProfile() {
    if (DOM.editUsernameInput) DOM.editUsernameInput.value = userProfile.name;
    if (DOM.editMonthlyTargetInput) DOM.editMonthlyTargetInput.value = userProfile.target;
    toggleModal("profile-modal", true);
}

if (DOM.editProfileForm || document.getElementById("edit-profile-form")) {
    const editForm = DOM.editProfileForm || document.getElementById("edit-profile-form");
    editForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const editName = DOM.editUsernameInput.value.trim();
        const editTargetRaw = parseInt(DOM.editMonthlyTargetInput.value);

        // Validation
        const editTarget = (isNaN(editTargetRaw) || editTargetRaw < 50 || editTargetRaw > 2000) ? 400 : editTargetRaw;

        userProfile.name = editName;
        userProfile.target = editTarget;
        
        saveProfile();
        performFootprintCalculation();
        updateLeaderboard();
        toggleModal("profile-modal", false);
        showToast("Profile settings updated successfully!");
    });
}

function toggleModal(modalId, isVisible) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    if (isVisible) {
        modal.classList.remove("hidden");
        modal.style.opacity = "1";
    } else {
        modal.style.opacity = "0";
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

    if (DOM.themeToggleBtn) {
        DOM.themeToggleBtn.addEventListener("click", () => {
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
}

function updateThemeToggleButton(theme) {
    if (!DOM.themeToggleBtn) return;
    DOM.themeToggleBtn.textContent = "";
    const themeIcon = document.createElement("i");
    themeIcon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    themeIcon.setAttribute("aria-hidden", "true");
    const themeSpan = document.createElement("span");
    themeSpan.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    DOM.themeToggleBtn.appendChild(themeIcon);
    DOM.themeToggleBtn.appendChild(document.createTextNode(" "));
    DOM.themeToggleBtn.appendChild(themeSpan);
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
    // Update active nav link and ARIA states
    document.querySelectorAll(".nav-item").forEach(link => {
        link.classList.remove("active");
        link.setAttribute("aria-selected", "false");
        if (link.getAttribute("data-tab") === tabName) {
            link.classList.add("active");
            link.setAttribute("aria-selected", "true");
        }
    });

    // Update active pane
    document.querySelectorAll(".tab-pane").forEach(pane => {
        pane.classList.add("hidden");
        pane.classList.remove("active");
    });
    const targetPane = document.getElementById(`tab-${tabName}`);
    if (targetPane) {
        targetPane.classList.remove("hidden");
        targetPane.classList.add("active");
    }

    // Update Title Banner
    const titles = {
        "dashboard": ["Dashboard Overview", "Track your carbon footprints and green metrics."],
        "calculator": ["Carbon Footprint Calculator", "Input your daily/monthly habits to evaluate your footprint."],
        "challenges": ["Active Carbon Challenges", "Make minor life changes, lower your footprint, and win badges!"],
        "leaderboard": ["Global Eco Leaderboard", "Compare your metrics with other eco warriors globally."],
        "ai-advisor": ["AI Eco-Coach Chat", "Simulate artificial intelligence insights on your current metrics."]
    };
    
    if (titles[tabName]) {
        if (DOM.pageTitle) DOM.pageTitle.textContent = titles[tabName][0];
        if (DOM.pageSubtitle) DOM.pageSubtitle.textContent = titles[tabName][1];
    }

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
        display.textContent = `${slider.value} ${unit}`;
    }
}

function switchCalcStep(stepId) {
    document.querySelectorAll(".calc-step-pane").forEach(pane => {
        pane.classList.add("hidden");
        pane.classList.remove("active");
    });
    const pane = document.getElementById(stepId);
    if (pane) {
        pane.classList.remove("hidden");
        pane.classList.add("active");
    }

    document.querySelectorAll(".calc-tab-btn").forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
        if (btn.getAttribute("onclick").includes(stepId)) {
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");
        }
    });
}

// -------------------------------------------------------------
// Math Logic & Metrics Computations
// -------------------------------------------------------------
function getCalculatorInputs() {
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
    
    const carVal = parseFloat(DOM.calcCarInput ? DOM.calcCarInput.value : (document.getElementById("input-car") ? document.getElementById("input-car").value : 0)) || 0;
    const evVal = parseFloat(DOM.calcEvInput ? DOM.calcEvInput.value : (document.getElementById("input-ev") ? document.getElementById("input-ev").value : 0)) || 0;
    const transitVal = parseFloat(DOM.calcPublicInput ? DOM.calcPublicInput.value : (document.getElementById("input-public") ? document.getElementById("input-public").value : 0)) || 0;
    const flightsVal = parseFloat(DOM.calcFlightsInput ? DOM.calcFlightsInput.value : (document.getElementById("input-flights") ? document.getElementById("input-flights").value : 0)) || 0;
    const electricityVal = parseFloat(DOM.calcElectricityInput ? DOM.calcElectricityInput.value : (document.getElementById("input-electricity") ? document.getElementById("input-electricity").value : 0)) || 0;
    const cleanEnergyShareVal = parseFloat(DOM.calcCleanEnergyInput ? DOM.calcCleanEnergyInput.value : (document.getElementById("input-clean-energy") ? document.getElementById("input-clean-energy").value : 0)) || 0;
    const gasVal = parseFloat(DOM.calcGasInput ? DOM.calcGasInput.value : (document.getElementById("input-gas") ? document.getElementById("input-gas").value : 0)) || 0;
    const dietSelectVal = parseFloat(DOM.calcDietSelect ? DOM.calcDietSelect.value : (document.getElementById("input-diet") ? document.getElementById("input-diet").value : 200)) || 200;
    const wasteSelectVal = parseFloat(DOM.calcWasteSelect ? DOM.calcWasteSelect.value : (document.getElementById("input-waste") ? document.getElementById("input-waste").value : 30)) || 30;
    
    return {
        car: clamp(carVal, 0, 1000),
        ev: clamp(evVal, 0, 1000),
        transit: clamp(transitVal, 0, 1000),
        flights: clamp(flightsVal, 0, 50),
        electricity: clamp(electricityVal, 0, 1000),
        cleanEnergyShare: clamp(cleanEnergyShareVal, 0, 100),
        gas: clamp(gasVal, 0, 300),
        dietVal: clamp(dietSelectVal, 120, 750),
        wasteVal: clamp(wasteSelectVal, 10, 60),
        recycling: DOM.calcRecyclingCheckbox ? DOM.calcRecyclingCheckbox.checked : (document.getElementById("input-recycling") ? document.getElementById("input-recycling").checked : true)
    };
}

function calculateEmissions(inputs) {
    // We multiply weekly vehicle travels by 4.33 to obtain monthly approximations
    const transport = (inputs.car * COEFF.car_petrol * 4.33) + 
                      (inputs.ev * COEFF.ev_electricity * 4.33) + 
                      (inputs.transit * COEFF.public_transit * 4.33) + 
                      ((inputs.flights * COEFF.flight_short) / 12);

    const electricityEmissions = inputs.electricity * COEFF.electricity_kwh * (1 - inputs.cleanEnergyShare / 100);
    const gasEmissions = inputs.gas * COEFF.gas_m3;
    const energy = electricityEmissions + gasEmissions;

    const recyclingReduction = inputs.recycling ? 15 : 0;
    const diet = Math.max(0, inputs.dietVal + inputs.wasteVal - recyclingReduction);

    const total = transport + energy + diet;
    return { total, transport, energy, diet };
}

function performFootprintCalculation(isSilent = false) {
    const inputs = getCalculatorInputs();
    const emissions = calculateEmissions(inputs);

    // Update state
    userProfile.currentScore = emissions.total;
    
    // Auto-update UI
    if (!isSilent) {
        if (DOM.calcResultsCard) DOM.calcResultsCard.classList.remove("hidden");
        if (DOM.resultsScoreValue) DOM.resultsScoreValue.textContent = emissions.total.toFixed(2);
        
        if (DOM.resultsValTransport) DOM.resultsValTransport.textContent = `${emissions.transport.toFixed(0)} kg`;
        if (DOM.resultsValEnergy) DOM.resultsValEnergy.textContent = `${emissions.energy.toFixed(0)} kg`;
        if (DOM.resultsValDiet) DOM.resultsValDiet.textContent = `${emissions.diet.toFixed(0)} kg`;

        // Calculate maximum component for bar widths
        const maxVal = Math.max(emissions.transport, emissions.energy, emissions.diet, 1);
        if (DOM.resultsBarTransport) DOM.resultsBarTransport.style.width = `${(emissions.transport / maxVal) * 100}%`;
        if (DOM.resultsBarEnergy) DOM.resultsBarEnergy.style.width = `${(emissions.energy / maxVal) * 100}%`;
        if (DOM.resultsBarDiet) DOM.resultsBarDiet.style.width = `${(emissions.diet / maxVal) * 100}%`;

        // Target comparisons
        if (DOM.resultsComparison) {
            const ratio = emissions.total / userProfile.target;
            if (ratio <= 0.8) {
                DOM.resultsComparison.textContent = `🌱 Excellent! ${(100 - ratio*100).toFixed(0)}% below target limit`;
                DOM.resultsComparison.className = "comparison-badge badge-success";
            } else if (ratio <= 1.0) {
                DOM.resultsComparison.textContent = `👍 Good! Within target bounds`;
                DOM.resultsComparison.className = "comparison-badge badge-success";
            } else {
                DOM.resultsComparison.textContent = `⚠️ Over budget by ${(ratio*100 - 100).toFixed(0)}%`;
                DOM.resultsComparison.className = "comparison-badge badge-warning text-danger";
            }
        }

        // Show scroll results highlight
        if (DOM.calcResultsCard) {
            DOM.calcResultsCard.scrollIntoView({ behavior: 'smooth' });
        }
        showToast("Carbon footprint re-calculated!");
    }

    updateDashboardKPIs(emissions.total, emissions.transport, emissions.energy, emissions.diet);
}

function updateDashboardKPIs(total, transport, energy, diet) {
    // Current total
    if (DOM.dashboardEmissions) DOM.dashboardEmissions.textContent = `${total.toFixed(2)} kg`;

    // Progress limit bar
    const ratio = Math.min(total / userProfile.target, 1);
    
    if (DOM.dashboardProgressBar) DOM.dashboardProgressBar.style.width = `${ratio * 100}%`;
    if (DOM.progressPercentage) {
        DOM.progressPercentage.textContent = `${(ratio * 100).toFixed(0)}% of monthly target limit (${userProfile.target} kg) used`;
    }

    if (total <= userProfile.target) {
        if (DOM.dashboardProgressBar) {
            DOM.dashboardProgressBar.style.background = "linear-gradient(90deg, var(--color-accent) 0%, var(--color-primary) 100%)";
        }
        if (DOM.progressStatus) {
            DOM.progressStatus.textContent = "Excellent! Under budget";
            DOM.progressStatus.className = "text-success";
        }
        if (DOM.dashboardEmissionsStatus) {
            DOM.dashboardEmissionsStatus.textContent = "Under monthly cap Limit";
            DOM.dashboardEmissionsStatus.className = "trend trend-success";
        } else {
            const el = document.getElementById("emissions-status");
            if (el) {
                el.textContent = "Under monthly cap Limit";
                el.className = "trend trend-success";
            }
        }
    } else {
        if (DOM.dashboardProgressBar) {
            DOM.dashboardProgressBar.style.background = "var(--color-danger)";
        }
        if (DOM.progressStatus) {
            DOM.progressStatus.textContent = "Exceeded carbon target limit!";
            DOM.progressStatus.className = "text-danger";
        }
        if (DOM.dashboardEmissionsStatus) {
            DOM.dashboardEmissionsStatus.textContent = "Above target budget!";
            DOM.dashboardEmissionsStatus.className = "trend trend-danger";
        } else {
            const el = document.getElementById("emissions-status");
            if (el) {
                el.textContent = "Above target budget!";
                el.className = "trend trend-danger";
            }
        }
    }

    // Equivalent trees planted calculator
    // Annual emission = monthly * 12. Tree absorbs COEFF.tree_absorption (22) kg per year
    const annualCarbon = total * 12;
    const treesNeeded = Math.ceil(annualCarbon / COEFF.tree_absorption);
    if (DOM.dashboardTrees) DOM.dashboardTrees.textContent = `${treesNeeded} Trees`;
    if (DOM.treeCounterText) {
        DOM.treeCounterText.textContent = "It takes ";
        const strongEl = document.createElement("strong");
        strongEl.textContent = treesNeeded.toString();
        DOM.treeCounterText.appendChild(strongEl);
        DOM.treeCounterText.appendChild(document.createTextNode(" mature trees growing for a year to absorb your current footprints."));
    }

    // Render tree visualizer
    renderTreeVisualizer(treesNeeded);

    // AI advisor carbon value
    if (DOM.offsetAnnualCo2) DOM.offsetAnnualCo2.textContent = `${annualCarbon.toFixed(2)} kg CO₂`;
    if (DOM.offsetDetailsTrees) DOM.offsetDetailsTrees.textContent = treesNeeded.toString();
    if (DOM.offsetDetailsSolar) DOM.offsetDetailsSolar.textContent = Math.round(annualCarbon / 1.2).toString(); // ~1.2kg solar equivalent per day
    if (DOM.offsetDetailsTrash) DOM.offsetDetailsTrash.textContent = Math.round(annualCarbon / 2.5).toString(); // ~2.5kg recycled garbage equivalent

    // Update charts data
    updateChartsData([transport, energy, diet]);
}

// -------------------------------------------------------------
// Visual Tree Offset Renderer
// -------------------------------------------------------------
function renderTreeVisualizer(numTrees) {
    if (!DOM.treeForest) return;
    DOM.treeForest.textContent = "";
    
    const fragment = document.createDocumentFragment();
    // We cap visually represented trees at 24 to not crowd the UI
    const maxVisibleTrees = Math.min(numTrees, 24);
    for (let i = 0; i < maxVisibleTrees; i++) {
        const span = document.createElement("span");
        span.className = "forest-tree";
        span.textContent = "🌳";
        span.style.animationDelay = `${i * 0.05}s`;
        fragment.appendChild(span);
    }
    
    if (numTrees > 24) {
        const extraSpan = document.createElement("span");
        extraSpan.className = "badge badge-success";
        extraSpan.style.alignSelf = "center";
        extraSpan.textContent = `+ ${numTrees - 24} more`;
        fragment.appendChild(extraSpan);
    }
    
    if (numTrees === 0) {
        const emptySpan = document.createElement("span");
        emptySpan.style.fontSize = "0.9rem";
        emptySpan.style.color = "var(--text-muted)";
        emptySpan.textContent = "Calculate carbon to grow visual trees.";
        fragment.appendChild(emptySpan);
    }

    DOM.treeForest.appendChild(fragment);
}

// -------------------------------------------------------------
// Chart.js Configurations
// -------------------------------------------------------------
function initCharts() {
    const chartBreakdownEl = document.getElementById('breakdownChart');
    const chartHistoryEl = document.getElementById('historyChart');
    if (!chartBreakdownEl || !chartHistoryEl) return;

    const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
    const textPrimary = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
    const borderVal = getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim();

    // 1. Doughnut Breakdown Chart
    const ctxBreakdown = chartBreakdownEl.getContext('2d');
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

    // 2. Weekly Line Chart (Dynamic labels fix)
    const ctxHistory = chartHistoryEl.getContext('2d');
    const labels = userProfile.history.map((_, i) => `Week ${i + 1}`);
    labels.push('Current');

    historyChart = new Chart(ctxHistory, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly CO₂ Run-rate (kg)',
                data: [...userProfile.history, userProfile.currentScore || 0],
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
    if (!historyChart) return;
    const lastScore = userProfile.currentScore || 300;
    // create a realistic variations
    const randomized = Math.max(50, lastScore + (Math.random() * 60 - 30));
    userProfile.history.push(Math.round(randomized));
    if (userProfile.history.length > 5) {
        userProfile.history.shift(); // Keep maximum 5 elements
    }
    
    // Update labels count
    const labels = userProfile.history.map((_, i) => `Week ${i + 1}`);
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

    if (breakdownChart && breakdownChart.options && breakdownChart.options.plugins && breakdownChart.options.plugins.legend && breakdownChart.options.plugins.legend.labels) {
        breakdownChart.options.plugins.legend.labels.color = textPrimary;
    }
    if (breakdownChart && breakdownChart.data && breakdownChart.data.datasets && breakdownChart.data.datasets[0]) {
        breakdownChart.data.datasets[0].borderColor = theme === 'dark' ? '#17271f' : '#ffffff';
        breakdownChart.data.datasets[0].borderWidth = theme === 'dark' ? 2 : 1;
        breakdownChart.update();
    }

    if (historyChart && historyChart.options && historyChart.options.scales) {
        if (historyChart.options.scales.x) {
            if (historyChart.options.scales.x.grid) historyChart.options.scales.x.grid.color = borderVal;
            if (historyChart.options.scales.x.ticks) historyChart.options.scales.x.ticks.color = textPrimary;
        }
        if (historyChart.options.scales.y) {
            if (historyChart.options.scales.y.grid) historyChart.options.scales.y.grid.color = borderVal;
            if (historyChart.options.scales.y.ticks) historyChart.options.scales.y.ticks.color = textPrimary;
        }
        historyChart.update();
    }
}

// -------------------------------------------------------------
// Challenges Logic
// -------------------------------------------------------------
function renderChallenges() {
    if (!DOM.challengesContainer) return;
    DOM.challengesContainer.textContent = "";

    const fragment = document.createDocumentFragment();

    CHALLENGES.forEach(ch => {
        const isJoined = userProfile.joinedChallenges.includes(ch.id);
        const isCompleted = userProfile.completedChallenges.includes(ch.id);

        const card = document.createElement("div");
        card.className = "card glass challenge-card animated fadeIn";

        const infoDiv = document.createElement("div");
        infoDiv.className = "challenge-info";

        const badge = document.createElement("span");
        badge.className = `challenge-badge ${ch.difficulty}`;
        badge.textContent = ch.difficulty;
        infoDiv.appendChild(badge);

        const title = document.createElement("h3");
        title.className = "challenge-title";
        const titleIcon = document.createElement("i");
        titleIcon.className = `${ch.icon} text-success`;
        titleIcon.setAttribute("aria-hidden", "true");
        title.appendChild(titleIcon);
        title.appendChild(document.createTextNode(` ${ch.title}`));
        infoDiv.appendChild(title);

        const desc = document.createElement("p");
        desc.className = "challenge-desc";
        desc.textContent = ch.desc;
        infoDiv.appendChild(desc);

        card.appendChild(infoDiv);

        const actionDiv = document.createElement("div");

        const impactDiv1 = document.createElement("div");
        impactDiv1.className = "challenge-impact";
        const spanImpact1 = document.createElement("span");
        spanImpact1.textContent = "CO₂ Saving:";
        const valImpact1 = document.createElement("span");
        valImpact1.className = "text-success";
        valImpact1.textContent = `-${ch.impact} kg/month`;
        impactDiv1.appendChild(spanImpact1);
        impactDiv1.appendChild(document.createTextNode(" "));
        impactDiv1.appendChild(valImpact1);
        actionDiv.appendChild(impactDiv1);

        const impactDiv2 = document.createElement("div");
        impactDiv2.className = "challenge-impact";
        const spanImpact2 = document.createElement("span");
        spanImpact2.textContent = "Reward:";
        const valImpact2 = document.createElement("span");
        valImpact2.className = "text-success";
        const starIcon = document.createElement("i");
        starIcon.className = "fa-solid fa-star";
        starIcon.setAttribute("aria-hidden", "true");
        valImpact2.appendChild(starIcon);
        valImpact2.appendChild(document.createTextNode(` +${ch.points} pts`));
        impactDiv2.appendChild(spanImpact2);
        impactDiv2.appendChild(document.createTextNode(" "));
        impactDiv2.appendChild(valImpact2);
        actionDiv.appendChild(impactDiv2);

        if (isCompleted) {
            const btn = document.createElement("button");
            btn.className = "btn btn-secondary btn-block";
            btn.disabled = true;
            const checkIcon = document.createElement("i");
            checkIcon.className = "fa-solid fa-circle-check text-success";
            checkIcon.setAttribute("aria-hidden", "true");
            btn.appendChild(checkIcon);
            btn.appendChild(document.createTextNode(" Completed"));
            actionDiv.appendChild(btn);
        } else if (isJoined) {
            const actionsWrap = document.createElement("div");
            actionsWrap.className = "challenge-actions";

            const compBtn = document.createElement("button");
            compBtn.className = "btn btn-primary btn-block";
            compBtn.textContent = "Complete Challenge";
            compBtn.addEventListener("click", () => completeChallenge(ch.id));

            const leaveBtn = document.createElement("button");
            leaveBtn.className = "btn btn-secondary btn-sm";
            leaveBtn.title = "Leave";
            leaveBtn.setAttribute("aria-label", "Leave challenge");
            const leaveIcon = document.createElement("i");
            leaveIcon.className = "fa-solid fa-xmark";
            leaveIcon.setAttribute("aria-hidden", "true");
            leaveBtn.appendChild(leaveIcon);
            leaveBtn.addEventListener("click", () => quitChallenge(ch.id));

            actionsWrap.appendChild(compBtn);
            actionsWrap.appendChild(leaveBtn);
            actionDiv.appendChild(actionsWrap);
        } else {
            const joinBtn = document.createElement("button");
            joinBtn.className = "btn btn-secondary btn-block";
            joinBtn.textContent = "Join Challenge";
            joinBtn.addEventListener("click", () => joinChallenge(ch.id));
            actionDiv.appendChild(joinBtn);
        }

        card.appendChild(actionDiv);
        fragment.appendChild(card);
    });

    DOM.challengesContainer.appendChild(fragment);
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
    if (!DOM.leaderboardListContainer) return;
    DOM.leaderboardListContainer.textContent = "";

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

    const fragment = document.createDocumentFragment();

    list.forEach((user, index) => {
        const rank = index + 1;
        let rankClass = `col-rank rank-${rank}`;
        let rankDisplay = rank.toString();
        
        if (rank === 1) rankDisplay = "🏆";
        else if (rank === 2) rankDisplay = "🥈";
        else if (rank === 3) rankDisplay = "🥉";

        const row = document.createElement("div");
        row.className = `leaderboard-row ${user.isCurrent ? 'my-row' : ''}`;

        const rankDiv = document.createElement("div");
        rankDiv.className = rankClass;
        rankDiv.textContent = rankDisplay;
        row.appendChild(rankDiv);

        const colUser = document.createElement("div");
        colUser.className = "col-user";
        
        const avatarSpan = document.createElement("span");
        avatarSpan.className = "avatar";
        avatarSpan.textContent = user.avatar;
        
        const nameSpan = document.createElement("span");
        nameSpan.textContent = `${user.name}${user.isCurrent ? ' (You)' : ''}`;
        
        colUser.appendChild(avatarSpan);
        colUser.appendChild(document.createTextNode(" "));
        colUser.appendChild(nameSpan);
        row.appendChild(colUser);

        const carbonDiv = document.createElement("div");
        carbonDiv.className = "col-carbon";
        carbonDiv.textContent = `${user.score.toFixed(1)} kg CO₂`;
        row.appendChild(carbonDiv);

        const pointsDiv = document.createElement("div");
        pointsDiv.className = "col-points";
        const starIcon = document.createElement("i");
        starIcon.className = "fa-solid fa-star text-warning";
        starIcon.setAttribute("aria-hidden", "true");
        pointsDiv.appendChild(starIcon);
        pointsDiv.appendChild(document.createTextNode(` ${user.points}`));
        row.appendChild(pointsDiv);

        fragment.appendChild(row);

        // If this is the current user, update their rank metrics on dashboard
        if (user.isCurrent) {
            if (DOM.dashboardRank) DOM.dashboardRank.textContent = `#${rank}`;
            if (DOM.leaderboardMyRank) DOM.leaderboardMyRank.textContent = `Your Rank: #${rank}`;
            
            // Sub-status trends
            const rankLabel = DOM.dashboardRankProgress;
            if (rankLabel) {
                if (rank <= 3) {
                    rankLabel.textContent = "Wow! Top-tier Eco Warrior!";
                    rankLabel.className = "trend trend-success";
                } else {
                    rankLabel.textContent = "Complete challenges to rise";
                    rankLabel.className = "trend trend-info";
                }
            }
        }
    });

    DOM.leaderboardListContainer.appendChild(fragment);
}

// -------------------------------------------------------------
// AI Coach Custom Insights Engine
// -------------------------------------------------------------
function triggerAIAnalysis() {
    const inputs = getCalculatorInputs();
    const emissions = calculateEmissions(inputs);
    const total = emissions.total;
    
    if (!DOM.aiChatOutput) return;

    // Add user question bubble to chat output
    const userBubble = document.createElement("div");
    userBubble.className = "chat-message user animated fadeIn";
    
    const avatarDiv = document.createElement("div");
    avatarDiv.className = "avatar";
    avatarDiv.textContent = userProfile.avatar || "🌿";
    userBubble.appendChild(avatarDiv);

    const messageBubble = document.createElement("div");
    messageBubble.className = "message-bubble";
    
    const pEl = document.createElement("p");
    pEl.textContent = `Can you analyze my current monthly footprint of ${total ? total.toFixed(1) : 0} kg CO₂ and give me personalized advice?`;
    messageBubble.appendChild(pEl);
    userBubble.appendChild(messageBubble);

    DOM.aiChatOutput.appendChild(userBubble);
    DOM.aiChatOutput.scrollTop = DOM.aiChatOutput.scrollHeight;

    // Loading status inside AI button
    if (DOM.aiAnalyzeBtn) {
        DOM.aiAnalyzeBtn.disabled = true;
        DOM.aiAnalyzeBtn.textContent = "";
        const spinnerIcon = document.createElement("i");
        spinnerIcon.className = "fa-solid fa-spinner fa-spin";
        spinnerIcon.setAttribute("aria-hidden", "true");
        DOM.aiAnalyzeBtn.appendChild(spinnerIcon);
        DOM.aiAnalyzeBtn.appendChild(document.createTextNode(" Generating custom advice..."));
    }

    setTimeout(() => {
        let coachMessage = "";
        let actionItems = [];

        // Simple heuristic rule checks
        if (total === 0 || !total) {
            coachMessage = "Hello! I noticed you have not calculated your carbon footprint yet. Please input your transportation, home energy, and diet habits in the **Carbon Calculator** tab first so I can analyze real data!";
        } else {
            // Identify highest categories
            const maxEm = Math.max(emissions.transport, emissions.energy, emissions.diet);
            coachMessage = `Analyzing your metrics... Your carbon emissions run-rate is **${total.toFixed(1)} kg CO₂/month**. `;

            if (total > userProfile.target) {
                const highestCategory = maxEm === emissions.transport ? 'Transportation' : maxEm === emissions.energy ? 'Home Energy' : 'Diet & Lifestyle';
                coachMessage += `You are currently exceeding your goal limit by **${(total - userProfile.target).toFixed(1)} kg**. Let's target your highest emission source: **${highestCategory}**!`;
            } else {
                coachMessage += `Great job! You are currently **under your target goal limit** of ${userProfile.target} kg. Let's optimize it even further.`;
            }

            // Create customized action cards
            if (inputs.car > 150) {
                const travelSavings = (100 * COEFF.car_petrol * 4.33).toFixed(0);
                actionItems.push(`🚲 **Car Travel reduction**: Reducing your fossil car usage by 100 km per week would cut about **${travelSavings} kg CO₂/month** from your footprint.`);
            }
            if (inputs.flights > 1) {
                const flightSavings = (COEFF.flight_short / 12).toFixed(0);
                actionItems.push(`✈️ **Flight Offset**: You log ${inputs.flights} short flights/year. Avoiding just one flight saves **${flightSavings} kg CO₂/month** average.`);
            }
            if (inputs.electricity > 200 && inputs.cleanEnergyShare < 40) {
                const solarSavings = (inputs.electricity * COEFF.electricity_kwh * 0.5).toFixed(0);
                actionItems.push(`💡 **Clean Electricity**: Increasing your renewable energy ratio to 50% reduces home energy footprint by **${solarSavings} kg CO₂/month**.`);
            }
            if (inputs.dietVal >= 500) {
                actionItems.push(`🥗 **Diet swap**: Switching from Meat-Lover/Mixed to Vegetarian values cuts food emissions by **${(inputs.dietVal - 200).toFixed(0)} kg CO₂/month**.`);
            }
            if (inputs.wasteVal > 10) {
                actionItems.push(`🗑️ **Zero Waste Action**: Implementing strict portion plans and composting can slash food waste emissions by **${(inputs.wasteVal - 10).toFixed(0)} kg CO₂/month**.`);
            }
            if (!inputs.recycling) {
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
        
        const robotAvatar = document.createElement("div");
        robotAvatar.className = "avatar";
        const robotIcon = document.createElement("i");
        robotIcon.className = "fa-solid fa-robot";
        robotIcon.setAttribute("aria-hidden", "true");
        robotAvatar.appendChild(robotIcon);
        aiBubble.appendChild(robotAvatar);

        const aiMessageBubble = document.createElement("div");
        aiMessageBubble.className = "message-bubble";

        const coachP = document.createElement("p");
        appendFormattedAdvice(coachP, coachMessage);
        aiMessageBubble.appendChild(coachP);

        if (actionItems.length > 0) {
            const ul = document.createElement("ul");
            ul.className = "ai-bullet-list";
            actionItems.forEach(item => {
                const li = document.createElement("li");
                appendFormattedAdvice(li, item);
                ul.appendChild(li);
            });
            aiMessageBubble.appendChild(ul);
        }

        const tipP = document.createElement("p");
        tipP.className = "mt-3";
        tipP.style.fontSize = "0.82rem";
        tipP.style.color = "var(--text-secondary)";
        tipP.textContent = "Tip: Completing the challenges in the ";
        const strongTip = document.createElement("strong");
        strongTip.textContent = "Eco Challenges";
        tipP.appendChild(strongTip);
        tipP.appendChild(document.createTextNode(" tab will earn you points to climb the leaderboard!"));
        aiMessageBubble.appendChild(tipP);

        aiBubble.appendChild(aiMessageBubble);
        DOM.aiChatOutput.appendChild(aiBubble);
        DOM.aiChatOutput.scrollTop = DOM.aiChatOutput.scrollHeight;

        // Reset button state
        if (DOM.aiAnalyzeBtn) {
            DOM.aiAnalyzeBtn.disabled = false;
            DOM.aiAnalyzeBtn.textContent = "";
            const magicIcon = document.createElement("i");
            magicIcon.className = "fa-solid fa-wand-magic-sparkles";
            magicIcon.setAttribute("aria-hidden", "true");
            DOM.aiAnalyzeBtn.appendChild(magicIcon);
            DOM.aiAnalyzeBtn.appendChild(document.createTextNode(" Perform AI Footprint Analysis"));
        }
        showToast("AI Eco-Analysis completed!");
    }, 1200);
}

// -------------------------------------------------------------
// Toast & Utilities
// -------------------------------------------------------------
function showToast(message) {
    if (!DOM.toastNotification || !DOM.toastMessage) return;
    DOM.toastMessage.textContent = message;
    DOM.toastNotification.classList.remove("hidden");
    
    // Clear existing timeout if trigger repeatedly
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    
    window.toastTimeout = setTimeout(() => {
        if (DOM.toastNotification) DOM.toastNotification.classList.add("hidden");
    }, 3500);
}

function updateDateDisplay() {
    const options = { month: 'long', year: 'numeric' };
    const today = new Date();
    if (DOM.currentDate) DOM.currentDate.textContent = today.toLocaleDateString("en-US", options);
}

function rotateSmartTip() {
    const tipIndex = Math.floor(Math.random() * SMART_TIPS.length);
    const tip = SMART_TIPS[tipIndex];
    if (DOM.quickTipTitle) DOM.quickTipTitle.textContent = tip.title;
    if (DOM.quickTipDesc) DOM.quickTipDesc.textContent = tip.desc;
    
    if (DOM.quickTipIcon) {
        DOM.quickTipIcon.textContent = "";
        const tipIcon = document.createElement("i");
        tipIcon.className = `fa-solid ${tip.icon} text-success`;
        tipIcon.setAttribute("aria-hidden", "true");
        DOM.quickTipIcon.appendChild(tipIcon);
    }
}

// Rotate smart tip every 15 seconds
if (typeof process === 'undefined' || process.env.NODE_ENV !== 'test') {
    setInterval(rotateSmartTip, 15000);
}

// Conditional Node.js exports for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        userProfile,
        COEFF,
        CHALLENGES,
        SMART_TIPS,
        mockUsers,
        calculateEmissions,
        escapeHTML,
        formatAIAdvice,
        appendFormattedAdvice,
        getCalculatorInputs,
        joinChallenge,
        quitChallenge,
        completeChallenge,
        updateLeaderboard,
        performFootprintCalculation,
        openEditProfile,
        addMockDataPoint,
        switchTab,
        switchCalcStep,
        initTheme,
        loadProfile,
        saveProfile
    };
}

