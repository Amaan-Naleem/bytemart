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

/* On the public demo, offer the shared account under the sign-in form. */
async function wireDemoAccount(formId, emailKey, label, note) {
    const form = document.getElementById(formId);
    if (!form) return;
    try {
        const info = await (await fetch("DemoInfo")).json();
        if (!info.demo) return;
        form.insertAdjacentHTML("beforeend",
            `<button class="btn btn--ghost btn--block" type="button" id="demoBtn" style="margin-top:12px">${label}</button>
             <p class="xs muted" style="margin-top:10px">${note}</p>`);
        document.getElementById("demoBtn").addEventListener("click", () => {
            document.getElementById("email").value = info[emailKey];
            document.getElementById("password").value = info.password;
            form.requestSubmit();
        });
    } catch (e) { /* no demo button, the normal form still works */ }
}

document.addEventListener("DOMContentLoaded", () => {
    wirePasswordToggles();
    wireDemoAccount("signInForm", "customerEmail", "Use the demo account",
        "A shared account for trying the cart and checkout. No real payments are taken.");
    wireDemoAccount("adminForm", "staffEmail", "View the staff panel as a demo user",
        "Read-only: you can look at everything, but nothing is saved.");
});
