/* Shared helpers for the sign-in, sign-up and verification pages. */

function veil(on, text) {
    const el = document.getElementById("loadingScreen");
    if (!el) return;
    el.classList.toggle("hidden", !on);
    if (text) {
        const t = document.getElementById("veilText");
        if (t) t.textContent = text;
    }
}

function wirePasswordToggles() {
    document.querySelectorAll(".pw-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.toggle);
            if (!input) return;
            const showing = input.type === "text";
            input.type = showing ? "password" : "text";
            btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        });
    });
}

async function postJson(url, payload) {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return res.json();
}

document.addEventListener("DOMContentLoaded", wirePasswordToggles);
