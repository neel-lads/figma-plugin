"use strict";
figma.showUI(__html__, { width: 320, height: 260 });
const API = "https://behavior-backend-1.onrender.com";
let token = null;
let sessionId = null;
let recording = false;
/* ---------- RECEIVE UI MESSAGES ---------- */
figma.ui.onmessage = async (msg) => {
    console.log("UI message:", msg);
    if (msg.type === "login") {
        token = msg.token;
        figma.notify("Login successful");
    }
    if (msg.type === "start-session") {
        if (!token) {
            figma.notify("Please login first");
            return;
        }
        sessionId = "session-" + Date.now();
        try {
            await fetch(`${API}/api/session/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    sessionId,
                    phase: "prototype"
                })
            });
            recording = true;
            figma.ui.postMessage({
                type: "session-started",
                sessionId
            });
            figma.notify("Session started");
        }
        catch (err) {
            console.log("Session creation failed", err);
        }
    }
    if (msg.type === "stop-session") {
        recording = false;
        figma.notify("Session stopped");
    }
    if (msg.type === "fetch-analytics") {
        try {
            const res = await fetch(`${API}/api/analytics/analytics`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            const data = await res.json();
            figma.ui.postMessage({
                type: "analytics-data",
                data
            });
        }
        catch (err) {
            console.log("Analytics fetch failed", err);
        }
    }
};
/* ---------- CAPTURE USER INTERACTIONS ---------- */
figma.on("selectionchange", async () => {
    if (!recording || !sessionId)
        return;
    const node = figma.currentPage.selection[0];
    if (!node)
        return;
    try {
        await fetch(`${API}/api/session/event`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                sessionId,
                eventType: "click",
                metadata: {
                    element: node.name
                }
            })
        });
        console.log("Event logged:", node.name);
    }
    catch (err) {
        console.log("Event logging failed", err);
    }
});
