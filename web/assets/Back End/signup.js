/* Sign up — posts to the SignUp servlet, with a live password strength meter. */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("signUpForm");
    if (form) form.addEventListener("submit", signUp);

    const pw = document.getElementById("password");
    if (pw) pw.addEventListener("input", () => scorePassword(pw.value));
});

function scorePassword(value) {
    const checks = [
        value.length >= 8,
        /[a-z]/.test(value) && /[A-Z]/.test(value),
        /\d/.test(value),
        /[^A-Za-z0-9]/.test(value),
    ];
    const score = checks.filter(Boolean).length;

    const meter = document.getElementById("pwMeter");
    if (meter) meter.className = "pw-meter l" + score;

    const hint = document.getElementById("pwHint");
    if (hint) {
        const missing = [];
        if (!checks[0]) missing.push("8 characters");
        if (!checks[1]) missing.push("upper and lower case");
        if (!checks[2]) missing.push("a number");
        if (!checks[3]) missing.push("a symbol");
        hint.textContent = missing.length
            ? "Still needs " + missing.join(", ") + "."
            : "Strong enough.";
    }
    return score;
}

async function signUp(e) {
    e.preventDefault();

    const fullName = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!fullName) { showToast("Enter your full name."); return; }
    if (!email) { showToast("Enter your email address."); return; }
    if (scorePassword(password) < 4) {
        showToast("Pick a stronger password — see the hint under the field.");
        return;
    }

    veil(true, "Creating your account");
    try {
        const json = await postJson("SignUp", { fullName, email, password });
        veil(false);
        showToast(json.message || "");
        if (json.status) {
            setTimeout(() => { location.href = json.verified ? "signIn.html" : "verify-account.html"; }, 900);
        }
    } catch (err) {
        veil(false);
        showToast("Could not reach the server. Try again shortly.");
    }
}
