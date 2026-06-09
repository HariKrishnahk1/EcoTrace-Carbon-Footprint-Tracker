# 🌍 EcoTrace: Carbon Footprint Tracker & Awareness Platform

EcoTrace is a lightweight, responsive, and feature-rich client-side web application designed as a hackathon or college mini-project template. It enables users to measure, analyze, and offset their carbon footprint through interactive tools, gamification, and personalized insights.

Built entirely using **HTML5, CSS3, and modern JavaScript (ES6+)**, this project runs directly in the browser with no complex backend setup required.

---

## 🚀 Key Features (Built to Score Higher)

### 1. 🌿 Personalized Profile & Onboarding
*   **Onboarding Wizard**: Prompts first-time users to set their name, select a custom emoji avatar, and configure a monthly carbon limit (target) in kg CO₂.
*   **Local Storage Persistence**: Saves profile details, current carbon footprints, eco-points, completed challenges, and historical weekly logs so data is maintained across page refreshes.

### 2. 🧮 Multi-Category Carbon Calculator
Provides highly granular calculations across three key fields using standardized emission factors:
*   **Transportation**: Differentiates between Petrol/Diesel vehicles, Electric Vehicles (EVs), Public Transit, and Short-haul flight counts.
*   **Home Energy**: Input electricity consumption (kWh), natural gas/heating, and specify the share of clean/renewable energy (which dynamically offsets energy footprint).
*   **Diet & Lifestyle**: Select food diet preferences (Vegan to Heavy Meat Eater) and food waste habits. Actively recycling paper/glass/plastic applies a footprint deduction.

### 3. 📊 Visual Dashboard (Chart.js Integration)
*   **Emissions Breakdown (Doughnut Chart)**: Visualizes the percentage of carbon contributed by Transport vs. Energy vs. Diet & Lifestyle.
*   **Footprint History (Line Chart)**: Tracks the user's weekly carbon trend line. Users can dynamically add new weekly logs to simulate changes over time.
*   **Goal Progress Bar**: Compares current monthly emissions directly against the user-defined target, changing to a red alarm warning if they exceed the budget.

### 4. 🌳 Tree Plantation Equivalent Visualizer
*   Calculates the annual equivalent of the user's current footprint.
*   Displays a dynamic forest visualizer growing tree emojis (`🌳`) based on the offset requirement (1 mature tree absorbs ~22kg CO₂ per year).

### 5. 🏆 Gamified Eco-Challenges
*   Includes a library of actionable carbon challenges (e.g. *Cold Wash Laundry*, *Active Commuter*, *Zero Waste Hero*).
*   Users can "Join" and "Complete" challenges to earn **Eco-Points** in real-time.

### 6. 🥇 Global Leaderboard
*   Compare your eco-points ranking with 5 other simulated users.
*   The current user's rank changes dynamically on the dashboard and leaderboard as they earn challenge points!

### 7. 🤖 AI-Based Eco-Coach Simulator
*   Evaluates category-level emissions.
*   Provides structured, personalized advice highlighting the primary carbon emission drivers and estimating exact monthly CO₂ savings for specific changes.

### 8. 🌓 Dark Mode / Theme Toggle
*   Modern, high-contrast dark theme configured using CSS Custom Properties (variables) for smooth light-to-dark transitions.

---

## 🛠️ Technology Stack & CDNs

*   **Structure**: Semantic HTML5
*   **Styling**: Vanilla CSS3 (custom HSL variables, glassmorphic card designs, flexbox/grid layout)
*   **Logic**: Standard JavaScript ES6+
*   **Visualizations**: [Chart.js (v4.x) via CDN](https://cdn.jsdelivr.net/npm/chart.js)
*   **Icons**: [FontAwesome (v6.x) via CDN](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css)
*   **Fonts**: *Outfit* & *Plus Jakarta Sans* from Google Fonts

---

## 💻 How to Run the Application

### Option A: Double-Click (Easiest)
1.  Download or clone this repository to your local system.
2.  Locate `index.html` and double-click to open it in any modern browser (Chrome, Edge, Firefox, Safari).

### Option B: Local Dev Server (Recommended)
1.  Ensure you have [Node.js](https://nodejs.org/) installed.
2.  Open your terminal inside the project directory and run:
    ```bash
    npm start
    ```
3.  Open `http://localhost:3000` in your web browser.

---

## ⚙️ Emission Coefficients Reference Table

The mathematical core of the calculator utilizes these standardized environmental factors:

| Category | Parameter | Coefficient | Unit |
| :--- | :--- | :--- | :--- |
| **Transportation** | Petrol/Diesel Car | `0.21 kg CO₂` | per kilometer |
| **Transportation** | Electric Vehicle | `0.05 kg CO₂` | per kilometer (grid average) |
| **Transportation** | Public Transit | `0.04 kg CO₂` | per kilometer |
| **Transportation** | Short-Haul Flight | `250 kg CO₂` | per domestic flight |
| **Home Energy** | Grid Electricity | `0.85 kg CO₂` | per kWh |
| **Home Energy** | Natural Gas | `1.90 kg CO₂` | per m³ equivalent |
| **Offsetting** | Tree Absorption | `22.0 kg CO₂` | absorbed per tree per year |
