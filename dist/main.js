"use strict";
let sessionId = "";
let recording = false;
figma.showUI(__html__, { width: 400, height: 500 });
const API = "https://behavior-backend-1.onrender.com";
function sendEvent(type, metadata) {
    if (!recording)
        return;
    fetch(`${API}/api/session/event`, {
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
}
figma.ui.onmessage = async (msg) => {
    if (msg.type === "start") {
        sessionId = `session-${Date.now()}`;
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
    }
    if (msg.type === "stop") {
        recording = false;
    }
};
figma.on("selectionchange", () => {
    const node = figma.currentPage.selection[0];
    if (node) {
        sendEvent("click", {
            element: node.name
        });
    }
});
