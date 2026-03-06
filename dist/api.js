"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchAnalytics = fetchAnalytics;
const BASE = "http://localhost:5000/api";
async function fetchAnalytics(token) {
    const res = await fetch(`${BASE}/analytics/summary`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    return res.json();
}
