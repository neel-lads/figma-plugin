"use strict";
figma.showUI(__html__, { width: 300, height: 250 });
let sessionId = null;
let recording = false;
const API = "https://behavior-backend-1.onrender.com";
/* ---------- CREATE SESSION ---------- */
async function createSession() {
    sessionId = "session-" + Date.now();
    try {
        await fetch(`${API}/api/session/create`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId,
                phase: "prototype"
            })
        });
        console.log("Session created:", sessionId);
    }
    catch (err) {
        console.log("Session creation failed", err);
    }
}
/* ---------- SEND EVENT ---------- */
async function logEvent(type, metadata) {
    if (!recording || !sessionId)
        return;
    try {
        await fetch(`${API}/api/session/event`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId,
                eventType: type,
                metadata
            })
        });
        console.log("Event logged:", type);
    }
    catch (err) {
        console.log("Event logging failed", err);
    }
}
/* ---------- UI MESSAGE HANDLER ---------- */
figma.ui.onmessage = async (msg) => {
    console.log("UI message:", msg);
    if (msg.type === "start") {
        recording = true;
        await createSession();
        figma.notify("Session started");
    }
    if (msg.type === "stop") {
        recording = false;
        figma.notify("Session stopped");
    }
    if (msg.type === "analytics") {
        try {
            const res = await fetch(`${API}/api/analytics/analytics`);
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
/* ---------- FIGMA INTERACTION EVENTS ---------- */
figma.on("selectionchange", () => {
    const node = figma.currentPage.selection[0];
    if (!node)
        return;
    logEvent("click", {
        element: node.name
    });
});
