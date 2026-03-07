"use strict";
figma.showUI(__html__, { width: 320, height: 400 });
let sessionId = "";
let recording = false;
let token = "";
const API = "https://behavior-backend-1.onrender.com";
async function sendEvent(type, metadata) {
    if (!recording)
        return;
    await fetch(`${API}/api/session/event`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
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
        token = msg.token;
        sessionId = "session-" + Date.now();
        recording = true;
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
        figma.notify("Session Started");
    }
    if (msg.type === "stop") {
        recording = false;
        figma.notify("Session Stopped");
    }
};
figma.on("selectionchange", () => {
    const node = figma.currentPage.selection[0];
    if (!node)
        return;
    sendEvent("click", { element: node.name });
});
figma.on("currentpagechange", () => {
    sendEvent("frame_transition", { page: figma.currentPage.name });
});
