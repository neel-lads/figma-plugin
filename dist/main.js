"use strict";
/// <reference types="@figma/plugin-typings" />
let currentSessionId = null;
let authToken = null;
let sessionStartTime = 0;
figma.showUI(__html__, { width: 400, height: 600 });
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
async function sendEvent(type, element, duration = 0, extra = {}) {
    if (!currentSessionId || !authToken)
        return;
    await fetch("http://localhost:5000/api/session/log", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify({
            sessionId: currentSessionId,
            type,
            element,
            duration,
            extra
        })
    });
}
figma.on("selectionchange", () => {
    if (!currentSessionId)
        return;
    const node = figma.currentPage.selection[0];
    if (node) {
        sendEvent("component_click", node.name);
    }
});
figma.on("currentpagechange", () => {
    if (!currentSessionId)
        return;
    sendEvent("frame_transition", figma.currentPage.name);
});
figma.ui.onmessage = async (msg) => {
    if (msg.type === "login") {
        authToken = msg.token;
    }
    if (msg.type === "start-session") {
        currentSessionId = generateUUID();
        sessionStartTime = Date.now();
        await fetch("http://localhost:5000/api/session", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({
                sessionId: currentSessionId,
                phase: "prototype"
            })
        });
        figma.ui.postMessage({ type: "session-started", sessionId: currentSessionId });
    }
    if (msg.type === "stop-session") {
        const duration = (Date.now() - sessionStartTime) / 1000;
        await sendEvent("session_end", "prototype", duration);
        currentSessionId = null;
        figma.ui.postMessage({ type: "session-stopped" });
    }
    if (msg.type === "fetch-analytics") {
        const res = await fetch("http://localhost:5000/api/analytics/summary", {
            headers: {
                "Authorization": `Bearer ${authToken}`
            }
        });
        const data = await res.json();
        figma.ui.postMessage({ type: "analytics-data", data });
    }
};
