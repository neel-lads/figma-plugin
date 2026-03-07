"use strict";
figma.showUI(__html__, { width: 300, height: 200 });
let sessionId = "";
let recording = false;
const API = "https://behavior-backend-1.onrender.com";
async function sendEvent(eventType, metadata) {
    if (!recording)
        return;
    try {
        await fetch(`${API}/api/session/event`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sessionId,
                eventType,
                metadata
            })
        });
    }
    catch (e) {
        console.log("Event send failed", e);
    }
}
figma.ui.onmessage = async (msg) => {
    console.log("Message received:", msg);
    if (msg.type === "start") {
        sessionId = "session-" + Date.now();
        recording = true;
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
        figma.notify("Session started");
    }
    if (msg.type === "stop") {
        recording = false;
        figma.notify("Session stopped");
    }
    if (msg.type === "analytics") {
        const res = await fetch(`${API}/api/analytics/analytics`);
        const data = await res.json();
        figma.ui.postMessage({
            type: "analytics-data",
            data
        });
    }
};
figma.on("selectionchange", () => {
    const node = figma.currentPage.selection[0];
    if (!node)
        return;
    sendEvent("click", { element: node.name });
});
