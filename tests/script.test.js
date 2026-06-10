/**
 * @jest-environment jsdom
 */
"use strict";

const fs = require('fs');
const path = require('path');

// Mock Chart.js globally before requiring script.js to avoid reference errors
global.Chart = class {
    constructor(ctx, config) {
        this.ctx = ctx;
        this.config = config;
        this.data = config.data || { datasets: [{ data: [] }] };
    }
    update() {}
    resize() {}
};

// Set up HTML mock DOM before importing script
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
document.documentElement.innerHTML = html;

// Import the script with all exported functions
const script = require('../script.js');

describe('EcoTrace Framework & Business Logic Tests', () => {
    beforeEach(() => {
        localStorage.clear();
        // Trigger DOMContentLoaded to run initializations and caching
        document.dispatchEvent(new Event('DOMContentLoaded'));
    });

    test('calculateEmissions math and factors match README coefficients exactly', () => {
        const inputs = {
            car: 100, // km/week
            ev: 200,  // km/week
            transit: 50, // km/week
            flights: 2, // short flights per year
            electricity: 150, // kWh/month
            cleanEnergyShare: 20, // 20% clean
            gas: 10, // m3/month
            dietVal: 200, // vegetarian
            wasteVal: 30, // average
            recycling: true // recycle
        };
        
        const emissions = script.calculateEmissions(inputs);
        
        // Expected transportation:
        // (100 * 0.21 * 4.33) + (200 * 0.05 * 4.33) + (50 * 0.04 * 4.33) + (2 * 250 / 12)
        const expectedTransport = (100 * script.COEFF.car_petrol * 4.33) + 
                                  (200 * script.COEFF.ev_electricity * 4.33) + 
                                  (50 * script.COEFF.public_transit * 4.33) + 
                                  ((2 * script.COEFF.flight_short) / 12);
        
        // Expected energy:
        // (150 * 0.85 * 0.8) + (10 * 1.9)
        const expectedEnergy = (150 * script.COEFF.electricity_kwh * 0.8) + (10 * script.COEFF.gas_m3);
        
        // Expected diet:
        // dietVal (200) + wasteVal (30) - 15 (recycling)
        const expectedDiet = 200 + 30 - 15;
        
        const expectedTotal = expectedTransport + expectedEnergy + expectedDiet;
        
        expect(emissions.transport).toBeCloseTo(expectedTransport, 4);
        expect(emissions.energy).toBeCloseTo(expectedEnergy, 4);
        expect(emissions.diet).toBeCloseTo(expectedDiet, 4);
        expect(emissions.total).toBeCloseTo(expectedTotal, 4);
    });

    test('escapeHTML prevents XSS injections', () => {
        const badString = '<script>alert("xss")</script>';
        const escaped = script.escapeHTML(badString);
        expect(escaped).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    });

    test('formatAIAdvice turns markdown-like asterisks into bold tags and escapes HTML', () => {
        const text = 'Use **clean energy** or <script>alert(1)</script>';
        const formatted = script.formatAIAdvice(text);
        expect(formatted).toBe('Use <strong>clean energy</strong> or &lt;script&gt;alert(1)&lt;/script&gt;');
    });

    test('Challenges joining, leaving, and completing integration flow', () => {
        // Setup initial user state
        script.userProfile.points = 0;
        script.userProfile.joinedChallenges = [];
        script.userProfile.completedChallenges = [];

        // Join challenge
        script.joinChallenge('meatless_week');
        expect(script.userProfile.joinedChallenges).toContain('meatless_week');

        // Leave/quit challenge
        script.quitChallenge('meatless_week');
        expect(script.userProfile.joinedChallenges).not.toContain('meatless_week');

        // Re-join and complete challenge
        script.joinChallenge('meatless_week');
        script.completeChallenge('meatless_week');
        expect(script.userProfile.completedChallenges).toContain('meatless_week');
        expect(script.userProfile.joinedChallenges).not.toContain('meatless_week');
        expect(script.userProfile.points).toBe(120); // meatless_week reward is 120 points
    });

    test('Leaderboard sort ranking updates correctly based on points and footprint score', () => {
        // Prepare profile state
        script.userProfile.name = 'Test User';
        script.userProfile.avatar = '🐼';
        script.userProfile.currentScore = 200.0;
        script.userProfile.points = 800; // should rank between Sophia (950) and Liam (720)

        script.updateLeaderboard();

        // Get rendered user names in leaderboard order
        const rows = document.querySelectorAll('.leaderboard-row');
        expect(rows.length).toBe(6); // 5 mock users + 1 current user
        
        // Sophia Green has 950 points, Test User has 800, Liam River has 720.
        // So order should be: Sophia Green, Test User (You), Liam River
        const secondRowUser = rows[1].querySelector('.col-user').textContent;
        expect(secondRowUser).toContain('Test User');
        expect(secondRowUser).toContain('(You)');
    });

    test('Profile load and save updates state and updates sidebar', () => {
        const freshProfile = {
            name: 'Eco Warrior A',
            avatar: '🦊',
            target: 350,
            points: 100,
            completedChallenges: [],
            joinedChallenges: [],
            history: [300, 310]
        };

        localStorage.setItem('ecotrace_user', JSON.stringify(freshProfile));
        script.loadProfile();

        expect(script.userProfile.name).toBe('Eco Warrior A');
        expect(script.userProfile.avatar).toBe('🦊');
        expect(script.userProfile.target).toBe(350);

        // Sidebar name element validation
        const headerName = document.getElementById('header-name').textContent;
        expect(headerName).toBe('Eco Warrior A');
    });
});
